const SHELF_CODE_RE = /^k[a-f0-9]{32}$/;
import type { HomieClaim, SocialProfile, SocialSnapshot } from "./types";

const STORAGE_PREFIX = "homies.social.v1.";

export function isShelfCode(value: string): boolean {
  return SHELF_CODE_RE.test(value.trim().toLowerCase());
}

export function normalizeHandle(raw: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/^@+/, "")
    .replace(/[^a-z0-9_.-]/g, "")
    .slice(0, 24);
  return cleaned ? `@${cleaned}` : "@homie";
}

export function makeClaimCode(keeperId: string, homieId: string): string {
  const input = `${keeperId.toLowerCase()}:${homieId.toLowerCase()}`;
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const hex = (hash >>> 0).toString(16).padStart(8, "0").toUpperCase();
  return `CLAIM-${hex}`;
}

export function shortShelf(keeperId: string): string {
  if (!keeperId) return "local-shelf";
  return `${keeperId.slice(0, 6)}…${keeperId.slice(-4)}`;
}

export function hasSupabaseSocialConfig(): boolean {
  const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
  return Boolean(env?.VITE_SUPABASE_URL && env?.VITE_SUPABASE_ANON_KEY);
}

export function seedSocialState(keeperId: string): SocialSnapshot {
  const now = Date.now();
  const safeKeeper = keeperId || "k00000000000000000000000000000000";
  const tag = safeKeeper.slice(1, 5);

  const profile: SocialProfile = {
    keeperId: safeKeeper,
    displayName: "RVA Keeper",
    handle: `@keeper_${tag}`,
    statusText: "Hanging out on the shelf",
    bio: "Raising Homies in Richmond. Drop your shelf code to link up.",
    songVibe: "WRIR 97.3 FM — Late Night Tape",
    theme: "cream",
    topFriendIds: ["fr-tony", "fr-betty", "fr-nori"],
    links: [
      { id: "lnk-1", platform: "web", label: "rva.guru", url: "https://rva.guru" },
    ],
    claim: null,
  };

  return {
    version: 1,
    keeperId: safeKeeper,
    profile,
    friends: [
      {
        id: "fr-tony",
        displayName: "Tony",
        handle: "@tony_fan",
        shelfCode: "k11111111111111111111111111111111",
        statusText: "Boiling pasta at midnight",
        bio: "Carytown stoop regular. Always down to trade shelf codes.",
        avatarSrc: "/homies/tony-adult.png",
        avatarName: "Tony",
        theme: "vinyl",
        status: "accepted",
        online: true,
        addedAt: now - 86400000 * 3,
      },
      {
        id: "fr-betty",
        displayName: "Betty",
        handle: "@betty_rva",
        shelfCode: "k22222222222222222222222222222222",
        statusText: "Sorting vinyl crates",
        bio: "Collecting custom photo Homies & spinning funk.",
        avatarSrc: "/homies/betty-adult.png",
        avatarName: "Betty",
        theme: "carytown",
        status: "accepted",
        online: true,
        addedAt: now - 86400000 * 2,
      },
      {
        id: "fr-nori",
        displayName: "Nori",
        handle: "@nori_mint",
        shelfCode: "k33333333333333333333333333333333",
        statusText: "Hatching a new egg",
        bio: "Quiet porch nights, tea, and pixel reels.",
        avatarSrc: "/homies/nori-adult.png",
        avatarName: "Nori",
        theme: "mint",
        status: "pending_in",
        online: false,
        addedAt: now - 3600000 * 4,
      },
    ],
    threads: [
      {
        id: "th-block",
        kind: "group",
        title: "The Block",
        participantIds: ["me", "fr-tony", "fr-betty"],
        unread: 1,
        updatedAt: now - 60000 * 12,
      },
      {
        id: "th-tony",
        kind: "dm",
        title: "Tony",
        participantIds: ["me", "fr-tony"],
        unread: 0,
        updatedAt: now - 60000 * 45,
      },
    ],
    messages: {
      "th-block": [
        {
          id: "msg-1",
          threadId: "th-block",
          senderId: "fr-tony",
          senderName: "Tony",
          body: "Welcome to The Block! Drop your Homie mood card when you hatch a new one.",
          createdAt: now - 60000 * 25,
        },
        {
          id: "msg-2",
          threadId: "th-block",
          senderId: "fr-betty",
          senderName: "Betty",
          body: "Just updated my MySpace shelf theme — come sign my wall.",
          createdAt: now - 60000 * 12,
        },
      ],
      "th-tony": [
        {
          id: "msg-3",
          threadId: "th-tony",
          senderId: "fr-tony",
          senderName: "Tony",
          body: "Yo! Paste your k+32hex shelf code anytime if you switch phones.",
          createdAt: now - 60000 * 45,
        },
      ],
    },
    wall: [
      {
        id: "wall-1",
        profileKeeperId: safeKeeper,
        authorName: "Betty",
        authorHandle: "@betty_rva",
        body: "Thanks for the Top Friends spot! Your Homies look cozy.",
        createdAt: now - 3600000 * 6,
      },
    ],
    pendingPetReaction: null,
    syncMode: hasSupabaseSocialConfig() ? "supabase" : "local",
  };
}

export function loadSocialSnapshot(keeperId: string): SocialSnapshot {
  const fallback = seedSocialState(keeperId);
  if (typeof localStorage === "undefined" || !keeperId) return fallback;
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${keeperId}`);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<SocialSnapshot>;
    if (parsed.version !== 1 || !parsed.profile || !Array.isArray(parsed.friends)) {
      return fallback;
    }
    return {
      ...fallback,
      ...parsed,
      keeperId,
      profile: { ...fallback.profile, ...parsed.profile, keeperId },
      syncMode: hasSupabaseSocialConfig() ? "supabase" : "local",
    };
  } catch {
    return fallback;
  }
}

export function saveSocialSnapshot(snapshot: SocialSnapshot): void {
  if (typeof localStorage === "undefined" || !snapshot.keeperId) return;
  try {
    localStorage.setItem(`${STORAGE_PREFIX}${snapshot.keeperId}`, JSON.stringify(snapshot));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function buildClaim(input: {
  keeperId: string;
  homieId: string;
  homieName: string;
  stage: HomieClaim["stage"];
  portrait: string;
}): HomieClaim {
  return {
    homieId: input.homieId,
    homieName: input.homieName,
    stage: input.stage,
    portrait: input.portrait,
    keeperId: input.keeperId,
    claimCode: makeClaimCode(input.keeperId, input.homieId),
    claimedAt: Date.now(),
  };
}
