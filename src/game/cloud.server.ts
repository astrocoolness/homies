import { coerceStoredProfile } from "./sheet";
import { applyLinks, type LinkRow } from "./friends.server";
import { decodeDataUrl, erase, load, rest, rows, rpc, run, sha256, signed, store, type CloudNo } from "./shelf.server";
import type { CustomProfile, FriendTie } from "./types";

const HOMIE_RE = /^c[a-z0-9]{4,16}$/;
const ANY_HOMIE_RE = /^[a-z][a-z0-9]{3,16}$/;
const REEL_RE = /^r[a-z0-9]{4,24}$/;
const KEEPER_RE = /^k[a-f0-9]{32}$/;
const MAX_STATE = 380_000;
const DOWN: CloudNo = { ok: false, reason: "down" };

export type CloudHomie = { id: string; profile: CustomProfile; friend: FriendTie | null };
export type CloudReel = { id: string; homieId: string; caption: string; mime: string; url: string; at: number };
/** `state` is JSON text: the browser checks it before using it. */
export type CloudSave = { state: string; rev: number; touchedAt: number };

type HomieRow = { id: string; profile: object; portrait_path: string };

export function pullKeeper(shelf: string) {
  if (!KEEPER_RE.test(shelf)) return Promise.resolve(DOWN);
  const keeper = sha256(shelf);
  return run(async (c) => {
    const [saves, homieRows, reelRows, links] = await Promise.all([
      rows<{ state: unknown; rev: number; touched_at: number }>(c, `homie_saves?keeper_id=eq.${keeper}&select=state,rev,touched_at`),
      rows<HomieRow>(c, `custom_homies?keeper_id=eq.${keeper}&select=id,profile,portrait_path`),
      rows<{ id: string; homie_id: string; caption: string; mime: string; storage_path: string; created_at: string }>(
        c,
        `homie_reels?keeper_id=eq.${keeper}&select=id,homie_id,caption,mime,storage_path,created_at`,
      ),
      rows<LinkRow>(c, `homie_links?keeper_id=eq.${keeper}&select=*`),
    ]);
    const byHomie = new Map(links.map((link) => [link.homie_id, link]));
    const removed = links.filter((link) => link.status === "removed").map((link) => link.homie_id);
    const homies = await Promise.all(
      homieRows
        .filter((row) => !removed.includes(row.id))
        .map(async (row): Promise<CloudHomie | null> => {
          const link = byHomie.get(row.id);
          const portrait = await load(c, link?.portrait_path ?? row.portrait_path);
          const profile = coerceStoredProfile({ ...row.profile, portrait });
          if (!profile) return null;
          return { id: row.id, ...applyLinks(profile, link) };
        }),
    );
    const reels = await Promise.all(
      reelRows.map(async (row): Promise<CloudReel | null> => {
        const url = await signed(c, row.storage_path);
        return url
          ? { id: row.id, homieId: row.homie_id, caption: row.caption, mime: row.mime, url, at: Date.parse(row.created_at) || Date.now() }
          : null;
      }),
    );
    const save: CloudSave | null = saves[0]
      ? { state: JSON.stringify(saves[0].state), rev: saves[0].rev, touchedAt: Number(saves[0].touched_at) }
      : null;
    return {
      save,
      homies: homies.filter((row): row is CloudHomie => !!row),
      reels: reels.filter((row): row is CloudReel => !!row),
      removed,
    };
  });
}

export function pushSave(shelf: string, input: { state: unknown; touchedAt: number; rev: number }) {
  if (!KEEPER_RE.test(shelf)) return Promise.resolve(DOWN);
  if (!input.state || typeof input.state !== "object" || JSON.stringify(input.state).length > MAX_STATE) return Promise.resolve(DOWN);
  return run(async (c) => {
    const [row] = await rpc<{ saved: boolean; rev: number; touched_at: number; state: unknown }[]>(c, "homie_save_put", {
      p_keeper: sha256(shelf),
      p_state: input.state,
      p_touched: Math.floor(input.touchedAt),
      p_rev: input.rev,
    });
    if (!row) throw new Error("shelf");
    return { saved: row.saved, rev: row.rev, touchedAt: Number(row.touched_at), state: row.saved ? null : JSON.stringify(row.state) };
  });
}

export function pushHomie(shelf: string, id: string, raw: unknown) {
  if (!KEEPER_RE.test(shelf) || !HOMIE_RE.test(id)) return Promise.resolve(DOWN);
  const profile = coerceStoredProfile(raw);
  const file = profile ? decodeDataUrl(profile.portrait) : null;
  if (!profile || !file?.mime.startsWith("image/")) return Promise.resolve(DOWN);
  const keeper = sha256(shelf);
  return run(async (c) => {
    await rest(c, "homie_keepers?on_conflict=id", {
      method: "POST",
      body: { id: keeper },
      prefer: "resolution=ignore-duplicates,return=minimal",
    });
    const mine = await rows<{ id: string; portrait_path: string }>(c, `custom_homies?keeper_id=eq.${keeper}&select=id,portrait_path`);
    const current = mine.find((row) => row.id === id);
    if (!current && mine.length >= 4) throw new Error("full");
    const path = await store(c, file);
    await rest(c, "custom_homies?on_conflict=keeper_id,id", {
      method: "POST",
      body: { keeper_id: keeper, id, profile: { ...profile, portrait: "" }, portrait_path: path, updated_at: new Date().toISOString() },
      prefer: "resolution=merge-duplicates,return=minimal",
    });
    await erase(c, [current?.portrait_path]);
    return {};
  });
}

async function filesOf(c: Parameters<typeof rows>[0], keeper: string, homieId?: string) {
  const one = (column: string) => (homieId ? `&${column}=eq.${homieId}` : "");
  const [homies, reels, links] = await Promise.all([
    rows<{ portrait_path: string }>(c, `custom_homies?keeper_id=eq.${keeper}${one("id")}&select=portrait_path`),
    rows<{ storage_path: string }>(c, `homie_reels?keeper_id=eq.${keeper}${one("homie_id")}&select=storage_path`),
    rows<{ portrait_path: string | null }>(c, `homie_links?keeper_id=eq.${keeper}${one("homie_id")}&select=portrait_path`),
  ]);
  return [...homies.map((r) => r.portrait_path), ...reels.map((r) => r.storage_path), ...links.map((r) => r.portrait_path)];
}

export function dropHomie(shelf: string, id: string) {
  if (!KEEPER_RE.test(shelf) || !ANY_HOMIE_RE.test(id)) return Promise.resolve(DOWN);
  const keeper = sha256(shelf);
  return run(async (c) => {
    const files = await filesOf(c, keeper, id);
    await rest(c, `homie_reels?keeper_id=eq.${keeper}&homie_id=eq.${id}`, { method: "DELETE" });
    await rest(c, `custom_homies?keeper_id=eq.${keeper}&id=eq.${id}`, { method: "DELETE" });
    await erase(c, files);
    return {};
  });
}

export function dropKeeper(shelf: string) {
  if (!KEEPER_RE.test(shelf)) return Promise.resolve(DOWN);
  const keeper = sha256(shelf);
  return run(async (c) => {
    const files = await filesOf(c, keeper);
    await rest(c, `homie_keepers?id=eq.${keeper}`, { method: "DELETE" });
    await erase(c, files);
    return {};
  });
}

export function pushReel(shelf: string, input: { homieId: string; id: string; caption: string; media: string }) {
  if (!KEEPER_RE.test(shelf) || !ANY_HOMIE_RE.test(input.homieId) || !REEL_RE.test(input.id)) return Promise.resolve(DOWN);
  const file = decodeDataUrl(input.media);
  if (!file) return Promise.resolve(DOWN);
  const keeper = sha256(shelf);
  return run(async (c) => {
    await rest(c, "homie_keepers?on_conflict=id", {
      method: "POST",
      body: { id: keeper },
      prefer: "resolution=ignore-duplicates,return=minimal",
    });
    const have = await rows<{ id: string }>(c, `homie_reels?keeper_id=eq.${keeper}&homie_id=eq.${input.homieId}&select=id`);
    if (have.some((row) => row.id === input.id)) return {};
    if (have.length >= 3) throw new Error("full");
    const path = await store(c, file);
    await rest(c, "homie_reels", {
      method: "POST",
      body: { keeper_id: keeper, id: input.id, homie_id: input.homieId, caption: input.caption.slice(0, 80) || "Home", mime: file.mime, storage_path: path },
      prefer: "return=minimal",
    });
    return {};
  });
}

export function dropReel(shelf: string, id: string) {
  if (!KEEPER_RE.test(shelf) || !REEL_RE.test(id)) return Promise.resolve(DOWN);
  const keeper = sha256(shelf);
  return run(async (c) => {
    const found = await rows<{ storage_path: string }>(c, `homie_reels?keeper_id=eq.${keeper}&id=eq.${id}&select=storage_path`);
    await rest(c, `homie_reels?keeper_id=eq.${keeper}&id=eq.${id}`, { method: "DELETE" });
    await erase(c, found.map((row) => row.storage_path));
    return {};
  });
}
