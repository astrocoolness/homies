import type { HomieId, Stage } from "@/game/types";

export type SocialTab = "friends" | "messages" | "myspace" | "claim";

export type ProfileThemeId = "cream" | "vinyl" | "carytown" | "mint";

export type ProfileLink = {
  id: string;
  platform: "instagram" | "tiktok" | "discord" | "spotify" | "web";
  label: string;
  url: string;
};

export type HomieClaim = {
  homieId: HomieId;
  homieName: string;
  stage: Stage;
  portrait: string;
  keeperId: string;
  claimCode: string;
  claimedAt: number;
};

export type SocialProfile = {
  keeperId: string;
  displayName: string;
  handle: string;
  statusText: string;
  bio: string;
  songVibe: string;
  theme: ProfileThemeId;
  topFriendIds: string[];
  links: ProfileLink[];
  claim: HomieClaim | null;
};

export type ConnectionStatus = "accepted" | "pending_in" | "pending_out";

export type FriendConnection = {
  id: string;
  displayName: string;
  handle: string;
  shelfCode: string;
  statusText: string;
  bio: string;
  avatarSrc: string;
  avatarName: string;
  theme: ProfileThemeId;
  status: ConnectionStatus;
  online: boolean;
  addedAt: number;
};

export type SocialMessage = {
  id: string;
  threadId: string;
  senderId: string;
  senderName: string;
  body: string;
  homieCard?: {
    homieId: string;
    name: string;
    stage: string;
    portrait: string;
    moodLine: string;
  };
  createdAt: number;
};

export type SocialThread = {
  id: string;
  kind: "group" | "dm";
  title: string;
  participantIds: string[];
  unread: number;
  updatedAt: number;
};

export type WallComment = {
  id: string;
  profileKeeperId: string;
  authorName: string;
  authorHandle: string;
  body: string;
  createdAt: number;
};

export type SocialSnapshot = {
  version: 1;
  keeperId: string;
  profile: SocialProfile;
  friends: FriendConnection[];
  threads: SocialThread[];
  messages: Record<string, SocialMessage[]>;
  wall: WallComment[];
  pendingPetReaction: string | null;
  syncMode: "local" | "supabase";
};
