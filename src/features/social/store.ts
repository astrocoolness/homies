import { create } from "zustand";
import { readKeeperId } from "@/game/keeper";
import type { Stage } from "@/game/types";
import {
  buildClaim,
  isShelfCode,
  loadSocialSnapshot,
  normalizeHandle,
  saveSocialSnapshot,
} from "./storage";
import type {
  FriendConnection,
  ProfileLink,
  ProfileThemeId,
  SocialMessage,
  SocialProfile,
  SocialSnapshot,
  SocialTab,
  SocialThread,
} from "./types";

type SocialStore = {
  hydratedKeeper: string;
  tab: SocialTab;
  activeThreadId: string;
  viewingFriendId: string | null;
  snapshot: SocialSnapshot;
  hydrate: (keeperId?: string) => void;
  setTab: (tab: SocialTab) => void;
  openThread: (threadId: string) => void;
  openDmWithFriend: (friendId: string) => void;
  viewFriendProfile: (friendId: string | null) => void;
  updateProfile: (patch: Partial<Pick<SocialProfile, "displayName" | "handle" | "statusText" | "bio" | "songVibe" | "theme">>) => void;
  addProfileLink: (platform: ProfileLink["platform"], label: string, url: string) => void;
  removeProfileLink: (linkId: string) => void;
  toggleTopFriend: (friendId: string) => void;
  addFriend: (input: { nameOrHandle: string; shelfCode?: string }) => { ok: true; friend: FriendConnection } | { ok: false; error: string };
  acceptFriend: (friendId: string) => void;
  removeFriend: (friendId: string) => void;
  sendVisitWave: (friendId: string) => void;
  sendMessage: (
    threadId: string,
    body: string,
    homieCard?: SocialMessage["homieCard"],
  ) => void;
  postWallComment: (body: string, authorOverride?: { name: string; handle: string }) => void;
  claimHomie: (input: { homieId: string; homieName: string; stage: Stage; portrait: string }) => void;
  clearClaim: () => void;
  consumePetReaction: () => string | null;
};

function persist(next: SocialSnapshot): SocialSnapshot {
  saveSocialSnapshot(next);
  return next;
}

const initialKeeper = typeof localStorage !== "undefined" ? readKeeperId() : "";
const initialSnapshot = loadSocialSnapshot(initialKeeper);

export const useSocial = create<SocialStore>((set, get) => ({
  hydratedKeeper: initialKeeper,
  tab: "friends",
  activeThreadId: initialSnapshot.threads[0]?.id ?? "th-block",
  viewingFriendId: null,
  snapshot: initialSnapshot,

  hydrate(keeperId) {
    const target = keeperId ?? readKeeperId();
    if (!target || target === get().hydratedKeeper) return;
    const loaded = loadSocialSnapshot(target);
    set({
      hydratedKeeper: target,
      snapshot: loaded,
      activeThreadId: loaded.threads[0]?.id ?? "th-block",
      viewingFriendId: null,
    });
  },

  setTab(tab) {
    set({ tab, viewingFriendId: tab === "myspace" ? get().viewingFriendId : null });
  },

  openThread(threadId) {
    const snap = get().snapshot;
    const threads = snap.threads.map((t) => (t.id === threadId ? { ...t, unread: 0 } : t));
    set({
      tab: "messages",
      activeThreadId: threadId,
      snapshot: persist({ ...snap, threads }),
    });
  },

  openDmWithFriend(friendId) {
    const snap = get().snapshot;
    const friend = snap.friends.find((f) => f.id === friendId);
    if (!friend) return;
    const existing = snap.threads.find((t) => t.kind === "dm" && t.participantIds.includes(friendId));
    if (existing) {
      get().openThread(existing.id);
      return;
    }
    const newThread: SocialThread = {
      id: `th-${friendId}`,
      kind: "dm",
      title: friend.displayName,
      participantIds: ["me", friendId],
      unread: 0,
      updatedAt: Date.now(),
    };
    const next: SocialSnapshot = persist({
      ...snap,
      threads: [newThread, ...snap.threads],
      messages: { ...snap.messages, [newThread.id]: [] },
    });
    set({ tab: "messages", activeThreadId: newThread.id, snapshot: next });
  },

  viewFriendProfile(friendId) {
    set({
      tab: "myspace",
      viewingFriendId: friendId,
    });
  },

  updateProfile(patch) {
    const snap = get().snapshot;
    const nextProfile: SocialProfile = {
      ...snap.profile,
      ...patch,
      handle: patch.handle !== undefined ? normalizeHandle(patch.handle) : snap.profile.handle,
    };
    set({ snapshot: persist({ ...snap, profile: nextProfile }) });
  },

  addProfileLink(platform, label, url) {
    const cleanUrl = url.trim();
    if (!cleanUrl) return;
    const normalizedUrl = /^https?:\/\//i.test(cleanUrl) ? cleanUrl : `https://${cleanUrl}`;
    const snap = get().snapshot;
    const link: ProfileLink = {
      id: `lnk-${Date.now().toString(36)}`,
      platform,
      label: label.trim() || platform,
      url: normalizedUrl,
    };
    set({
      snapshot: persist({
        ...snap,
        profile: { ...snap.profile, links: [...snap.profile.links.slice(0, 7), link] },
      }),
    });
  },

  removeProfileLink(linkId) {
    const snap = get().snapshot;
    set({
      snapshot: persist({
        ...snap,
        profile: {
          ...snap.profile,
          links: snap.profile.links.filter((l) => l.id !== linkId),
        },
      }),
    });
  },

  toggleTopFriend(friendId) {
    const snap = get().snapshot;
    const current = snap.profile.topFriendIds;
    const nextIds = current.includes(friendId)
      ? current.filter((id) => id !== friendId)
      : [...current, friendId].slice(0, 8);
    set({
      snapshot: persist({
        ...snap,
        profile: { ...snap.profile, topFriendIds: nextIds },
      }),
    });
  },

  addFriend(input) {
    const rawName = input.nameOrHandle.trim();
    const rawShelf = (input.shelfCode ?? "").trim().toLowerCase();
    if (!rawName && !rawShelf) {
      return { ok: false, error: "Enter a @handle, name, or k+32hex shelf code." };
    }
    if (rawShelf && !isShelfCode(rawShelf)) {
      return { ok: false, error: "Shelf codes start with k followed by 32 hex characters." };
    }
    const snap = get().snapshot;
    if (rawShelf && rawShelf === snap.keeperId) {
      return { ok: false, error: "That's your own shelf code." };
    }
    const handle = normalizeHandle(rawName || `shelf_${rawShelf.slice(1, 6)}`);
    if (snap.friends.some((f) => f.handle === handle || (rawShelf && f.shelfCode === rawShelf))) {
      return { ok: false, error: "Already in your Homies crew." };
    }
    const displayName = rawName.replace(/^@+/, "") || `Keeper ${rawShelf.slice(1, 5)}`;
    const themes: ProfileThemeId[] = ["cream", "vinyl", "carytown", "mint"];
    const avatars = [
      { src: "/homies/tony-adult.png", name: "Tony" },
      { src: "/homies/betty-adult.png", name: "Betty" },
      { src: "/homies/nori-adult.png", name: "Nori" },
    ];
    const pick = avatars[snap.friends.length % avatars.length];
    const friend: FriendConnection = {
      id: `fr-${Date.now().toString(36)}`,
      displayName,
      handle,
      shelfCode: rawShelf || `k${"0".repeat(32 - Math.min(32, handle.length))}`,
      statusText: rawShelf ? "Linked by shelf code" : "New on the block",
      bio: "Connected via Homies Social.",
      avatarSrc: pick.src,
      avatarName: pick.name,
      theme: themes[snap.friends.length % themes.length],
      status: "accepted",
      online: true,
      addedAt: Date.now(),
    };
    const next = persist({
      ...snap,
      friends: [friend, ...snap.friends],
      pendingPetReaction: `${friend.displayName} joined your crew!`,
    });
    set({ snapshot: next });
    return { ok: true, friend };
  },

  acceptFriend(friendId) {
    const snap = get().snapshot;
    const target = snap.friends.find((f) => f.id === friendId);
    const friends = snap.friends.map((f) => (f.id === friendId ? { ...f, status: "accepted" as const, online: true } : f));
    set({
      snapshot: persist({
        ...snap,
        friends,
        pendingPetReaction: target ? `${target.displayName} is now a Homie!` : snap.pendingPetReaction,
      }),
    });
  },

  removeFriend(friendId) {
    const snap = get().snapshot;
    set({
      snapshot: persist({
        ...snap,
        friends: snap.friends.filter((f) => f.id !== friendId),
        profile: {
          ...snap.profile,
          topFriendIds: snap.profile.topFriendIds.filter((id) => id !== friendId),
        },
      }),
    });
  },

  sendVisitWave(friendId) {
    const snap = get().snapshot;
    const friend = snap.friends.find((f) => f.id === friendId);
    if (!friend) return;
    set({
      snapshot: persist({
        ...snap,
        pendingPetReaction: `Waved at ${friend.displayName} — your Homie is hyped!`,
      }),
    });
  },

  sendMessage(threadId, body, homieCard) {
    const trimmed = body.trim();
    if (!trimmed && !homieCard) return;
    const snap = get().snapshot;
    const msg: SocialMessage = {
      id: `msg-${Date.now().toString(36)}`,
      threadId,
      senderId: "me",
      senderName: snap.profile.claim?.homieName || snap.profile.displayName,
      body: trimmed || `Shared ${homieCard?.name ?? "a Homie"}`,
      homieCard,
      createdAt: Date.now(),
    };
    const prev = snap.messages[threadId] ?? [];
    const threads = snap.threads.map((t) =>
      t.id === threadId ? { ...t, updatedAt: msg.createdAt, unread: 0 } : t,
    );
    set({
      snapshot: persist({
        ...snap,
        threads,
        messages: { ...snap.messages, [threadId]: [...prev, msg] },
        pendingPetReaction: homieCard ? `Shared ${homieCard.name} to chat!` : snap.pendingPetReaction,
      }),
    });
  },

  postWallComment(body, authorOverride) {
    const trimmed = body.trim();
    if (!trimmed) return;
    const snap = get().snapshot;
    const comment = {
      id: `wall-${Date.now().toString(36)}`,
      profileKeeperId: snap.keeperId,
      authorName: authorOverride?.name ?? snap.profile.displayName,
      authorHandle: authorOverride?.handle ?? snap.profile.handle,
      body: trimmed,
      createdAt: Date.now(),
    };
    set({
      snapshot: persist({
        ...snap,
        wall: [comment, ...snap.wall].slice(0, 40),
        pendingPetReaction: "New note on your MySpace wall!",
      }),
    });
  },

  claimHomie(input) {
    const snap = get().snapshot;
    const claim = buildClaim({ ...input, keeperId: snap.keeperId });
    set({
      snapshot: persist({
        ...snap,
        profile: { ...snap.profile, claim },
        pendingPetReaction: `${input.homieName} is now your claimed Homie!`,
      }),
    });
  },

  clearClaim() {
    const snap = get().snapshot;
    set({
      snapshot: persist({
        ...snap,
        profile: { ...snap.profile, claim: null },
      }),
    });
  },

  consumePetReaction() {
    const current = get().snapshot.pendingPetReaction;
    if (!current) return null;
    const snap = get().snapshot;
    set({ snapshot: persist({ ...snap, pendingPetReaction: null }) });
    return current;
  },
}));
