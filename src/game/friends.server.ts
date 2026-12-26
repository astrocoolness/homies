/**
 * Homies of real people. The maker sends a link; the person claims it and from
 * then on only they can change how they're described. They can also take the
 * Homie down, which removes it from the maker's house.
 */
import { randomBytes } from "node:crypto";
import { DESCRIPTORS, cleanName, clip, coerceStoredProfile } from "./sheet";
import { decodeDataUrl, erase, load, rest, rows, run, sha256, store, type CloudNo } from "./shelf.server";
import { personaFrom, type PersonaId } from "./personas";
import type { CustomProfile, FriendTie } from "./types";

const TOKEN_RE = /^[A-Za-z0-9_-]{32}$/;
const HANDLE_RE = /^[A-Za-z0-9_.-]{2,40}$/;
const DOWN: CloudNo = { ok: false, reason: "down" };

export type FriendPatch = { name?: string; bio?: string; job?: string; home?: string; descriptors?: string[]; persona?: PersonaId };
export type LinkRow = {
  token_hash: string;
  keeper_id: string;
  homie_id: string;
  status: "open" | "claimed" | "removed";
  owner_hash: string | null;
  patch: FriendPatch;
  portrait_path: string | null;
  flyspace: string | null;
  flyspace_code: string;
  flyspace_verified_at: string | null;
  expires_at: string;
};

export type FriendCard = {
  name: string;
  bio: string;
  job: string;
  home: string;
  descriptors: string[];
  persona: PersonaId | "";
  portrait: string;
  claimed: boolean;
  mine: boolean;
  flyspace: string;
  flyspaceVerified: boolean;
  flyspaceCode: string;
};

export function cleanPatch(raw: unknown): FriendPatch {
  const row = (raw ?? {}) as Record<string, unknown>;
  const allowed = new Set<string>(DESCRIPTORS);
  const patch: FriendPatch = {};
  const name = cleanName(row.name);
  if (name.length >= 2) patch.name = name;
  const bio = clip(row.bio, 140);
  if (bio) patch.bio = bio;
  const job = clip(row.job, 80);
  if (job) patch.job = job;
  const home = clip(row.home, 42);
  if (home) patch.home = home;
  if (Array.isArray(row.descriptors)) {
    const picked = [...new Set(row.descriptors.filter((d): d is string => typeof d === "string" && allowed.has(d)))].slice(0, 5);
    if (picked.length >= 2) patch.descriptors = picked;
  }
  const persona = personaFrom(row.persona);
  if (persona) patch.persona = persona;
  return patch;
}

/** Lines on the sheet were written with the old name, so rename them too. */
export function patchProfile(profile: CustomProfile, patch: FriendPatch): CustomProfile {
  let next = profile;
  if (patch.name && patch.name !== profile.name) {
    const from = new RegExp(`\\b${profile.name.replace(/[^A-Za-z0-9' -]/g, "").replace(/[-]/g, "\\-")}\\b`, "g");
    const to = patch.name;
    const { portrait, ...text } = profile;
    const renamed = JSON.parse(JSON.stringify(text), (key, value) =>
      typeof value === "string" && !["id", "kind", "icon", "pace"].includes(key) ? value.replace(from, () => to) : value,
    ) as Omit<CustomProfile, "portrait">;
    next = { ...renamed, portrait };
  }
  return {
    ...next,
    bio: patch.bio ?? next.bio,
    job: patch.job ?? next.job,
    homeTitle: patch.home ?? next.homeTitle,
    descriptors: patch.descriptors ?? next.descriptors,
    persona: patch.persona ?? next.persona,
  };
}

export function applyLinks(profile: CustomProfile, link: LinkRow | undefined): { profile: CustomProfile; friend: FriendTie | null } {
  if (!link) return { profile, friend: null };
  return {
    profile: patchProfile(profile, cleanPatch(link.patch)),
    friend: {
      status: link.status === "claimed" ? "claimed" : "open",
      flyspace: link.flyspace ?? "",
      verified: !!link.flyspace_verified_at,
    },
  };
}

function owns(link: LinkRow, secret: string) {
  return link.status === "claimed" && !!link.owner_hash && TOKEN_RE.test(secret) && link.owner_hash === sha256(secret);
}

async function find(c: Parameters<typeof rows>[0], token: string) {
  if (!TOKEN_RE.test(token)) return null;
  const [link] = await rows<LinkRow>(c, `homie_links?token_hash=eq.${sha256(token)}&select=*`);
  if (!link || link.status === "removed") return null;
  if (link.status === "open" && Date.parse(link.expires_at) < Date.now()) return null;
  return link;
}

async function cardOf(c: Parameters<typeof rows>[0], link: LinkRow, secret: string): Promise<FriendCard | null> {
  const [row] = await rows<{ profile: object; portrait_path: string }>(
    c,
    `custom_homies?keeper_id=eq.${link.keeper_id}&id=eq.${link.homie_id}&select=profile,portrait_path`,
  );
  if (!row) return null;
  const mine = owns(link, secret);
  // Once claimed, the link alone shows nothing: only the person who claimed it gets in.
  if (link.status === "claimed" && !mine) return null;
  const portrait = await load(c, link.portrait_path ?? row.portrait_path);
  const stored = coerceStoredProfile({ ...row.profile, portrait });
  if (!stored) return null;
  const { profile } = applyLinks(stored, link);
  return {
    name: profile.name,
    bio: profile.bio,
    job: profile.job,
    home: profile.homeTitle,
    descriptors: profile.descriptors,
    persona: profile.persona ?? "",
    portrait: profile.portrait,
    claimed: link.status === "claimed",
    mine,
    flyspace: link.flyspace ?? "",
    flyspaceVerified: !!link.flyspace_verified_at,
    flyspaceCode: mine ? link.flyspace_code : "",
  };
}

/** Making a new link cancels the last one, unless the person already claimed it. */
export function createLink(shelf: string, homieId: string) {
  if (!/^k[a-f0-9]{32}$/.test(shelf) || !/^c[a-z0-9]{4,16}$/.test(homieId)) return Promise.resolve(DOWN);
  const keeper = sha256(shelf);
  return run(async (c) => {
    const [old] = await rows<LinkRow>(c, `homie_links?keeper_id=eq.${keeper}&homie_id=eq.${homieId}&select=*`);
    if (old && old.status !== "open") return { token: "", claimed: true };
    const token = randomBytes(24).toString("base64url");
    await rest(c, "homie_links?on_conflict=keeper_id,homie_id", {
      method: "POST",
      body: {
        token_hash: sha256(token),
        keeper_id: keeper,
        homie_id: homieId,
        status: "open",
        flyspace_code: `homie-${randomBytes(4).toString("hex")}`,
        expires_at: new Date(Date.now() + 30 * 86_400_000).toISOString(),
      },
      prefer: "resolution=merge-duplicates,return=minimal",
    });
    return { token, claimed: false };
  });
}

export function openLink(token: string, secret: string) {
  return run(async (c) => {
    const link = await find(c, token);
    return { card: link ? await cardOf(c, link, secret) : null };
  });
}

export function claimLink(token: string) {
  return run(async (c) => {
    const link = await find(c, token);
    if (!link || link.status !== "open") return { secret: "", card: null };
    const secret = randomBytes(24).toString("base64url");
    // status=eq.open makes this first-come: two people can't both claim.
    const res = await rest(c, `homie_links?token_hash=eq.${link.token_hash}&status=eq.open`, {
      method: "PATCH",
      body: { status: "claimed", owner_hash: sha256(secret), updated_at: new Date().toISOString() },
      prefer: "return=representation",
    });
    const [claimed] = (await res.json()) as LinkRow[];
    if (!claimed) return { secret: "", card: null };
    return { secret, card: await cardOf(c, claimed, secret) };
  });
}

export function updateLink(token: string, secret: string, input: { patch: unknown; portrait: string; flyspace: string }) {
  return run(async (c) => {
    const link = await find(c, token);
    if (!link || !owns(link, secret)) return { card: null };
    const next: Partial<LinkRow> & { updated_at: string } = {
      patch: { ...cleanPatch(link.patch), ...cleanPatch(input.patch) },
      updated_at: new Date().toISOString(),
    };
    const handle = input.flyspace.trim().replace(/^@/, "");
    if (handle !== (link.flyspace ?? "")) {
      if (handle && !HANDLE_RE.test(handle)) throw new Error("handle");
      next.flyspace = handle || null;
      next.flyspace_verified_at = null;
    }
    const file = input.portrait ? decodeDataUrl(input.portrait, 800_000) : null;
    if (file?.mime.startsWith("image/")) next.portrait_path = await store(c, file);
    await rest(c, `homie_links?token_hash=eq.${link.token_hash}`, { method: "PATCH", body: next, prefer: "return=minimal" });
    if (next.portrait_path) await erase(c, [link.portrait_path]);
    return { card: await cardOf(c, { ...link, ...next }, secret) };
  });
}

/**
 * Proof that the FlySpace page is theirs, without sharing a login: they put a
 * short code in About Me, and we read their public profile for it.
 */
export function verifyFlyspace(token: string, secret: string) {
  return run(async (c) => {
    const base = process.env.FLYSPACE_SUPABASE_URL?.trim().replace(/\/$/, "");
    const key = process.env.FLYSPACE_PUBLISHABLE_KEY?.trim();
    const link = await find(c, token);
    if (!link || !owns(link, secret) || !link.flyspace) return { result: "missing" as const };
    if (!base?.startsWith("https://") || !key) return { result: "off" as const };
    const query = `profiles?username=eq.${encodeURIComponent(link.flyspace)}&select=about_me,headline`;
    const [page] = await rows<{ about_me: string; headline: string }>({ url: base, key }, query);
    if (!page) return { result: "no-page" as const };
    if (!`${page.about_me} ${page.headline}`.includes(link.flyspace_code)) return { result: "no-code" as const };
    await rest(c, `homie_links?token_hash=eq.${link.token_hash}`, {
      method: "PATCH",
      body: { flyspace_verified_at: new Date().toISOString() },
      prefer: "return=minimal",
    });
    return { result: "verified" as const };
  });
}

/** Works before claiming too: nobody should have to sign up to say no. */
export function removeLink(token: string, secret: string) {
  return run(async (c) => {
    const link = await find(c, token);
    if (!link || (link.status === "claimed" && !owns(link, secret))) return { removed: false };
    const mine = `keeper_id=eq.${link.keeper_id}`;
    const [homies, reels] = await Promise.all([
      rows<{ portrait_path: string }>(c, `custom_homies?${mine}&id=eq.${link.homie_id}&select=portrait_path`),
      rows<{ storage_path: string }>(c, `homie_reels?${mine}&homie_id=eq.${link.homie_id}&select=storage_path`),
    ]);
    await rest(c, `homie_links?token_hash=eq.${link.token_hash}`, {
      method: "PATCH",
      body: { status: "removed", owner_hash: null, patch: {}, flyspace: null, portrait_path: null, updated_at: new Date().toISOString() },
      prefer: "return=minimal",
    });
    await rest(c, `custom_homies?${mine}&id=eq.${link.homie_id}`, { method: "PATCH", body: { profile: {} }, prefer: "return=minimal" });
    await rest(c, `homie_reels?${mine}&homie_id=eq.${link.homie_id}`, { method: "DELETE" });
    await erase(c, [link.portrait_path, ...homies.map((r) => r.portrait_path), ...reels.map((r) => r.storage_path)]);
    return { removed: true };
  });
}
