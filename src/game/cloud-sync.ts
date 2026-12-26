import {
  dropCloudHomie,
  dropCloudReel,
  dropCloudShelf,
  pullCloud,
  pushCloudHomie,
  pushCloudReel,
  pushCloudSave,
} from "./cloud";
import { queueFlyspaceSync } from "../lib/integrations/flyspace-sync-publisher";
import type { HomieProfile } from "../lib/integrations/flyspace-profile";
import { readKeeperId, forgetKeeperId } from "./keeper";
import { NewerSave, anyHatched, forCloud, mergeCloud } from "./logic";
import { listReels, putReel, type SavedReel } from "./reels";
import type { HomieState, Save } from "./types";

type Read = () => Save;
type Write = (save: Save) => void;
export type SyncNews = { arrived: string[]; left: string[] };

/** The revision this device last saw. Unknown until a pull works, and nothing is pushed before then. */
let rev: number | null = null;
let timer = 0;
let chain: Promise<unknown> = Promise.resolve();

/** One at a time, so a push never races the pull that decides what to push. */
function inTurn<T>(work: () => Promise<T>): Promise<T> {
  const next = chain.then(work, work);
  chain = next.catch(() => undefined);
  return next;
}

function blobToDataUrl(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

/**
 * Map a published game Homie onto the shared Flyspace profile contract. The
 * moment they moved in never changes, so it is a stable version for the
 * idempotency key. Portraits are private files, so no avatar is sent.
 */
function toHomieProfile(id: string, homie: HomieState): HomieProfile | null {
  const profile = homie.profile;
  if (!profile || homie.hatchedAt == null || !homie.bornMs) return null;
  return {
    id,
    displayName: profile.name,
    biography: profile.bio,
    personality: { traits: profile.descriptors, interests: [], goals: [] },
    appearance: { avatarUrl: undefined, referenceUrls: [] },
    media: [],
    animations: [],
    updatedAt: new Date(homie.bornMs).toISOString(),
  };
}

export async function publishHomie(id: string, homie: HomieState): Promise<boolean> {
  const keeperId = readKeeperId();
  if (!keeperId || !homie.profile?.portrait.startsWith("data:image/")) return false;
  const sent = await pushCloudHomie({ data: { keeperId, id, profile: JSON.stringify(homie.profile) } }).catch(() => null);
  try {
    // A friend's page is theirs to publish, never the maker's.
    const character = homie.friend ? null : toHomieProfile(id, homie);
    if (character) queueFlyspaceSync(character);
  } catch {
    /* the cloud copy is already kept */
  }
  return !!sent?.ok;
}

export async function forgetCloudHomie(id: string) {
  const keeperId = readKeeperId();
  if (keeperId) await dropCloudHomie({ data: { keeperId, id } }).catch(() => undefined);
}

/** Start over: the old shelf is erased, and this device gets a new code. */
export async function forgetCloudShelf() {
  const keeperId = readKeeperId();
  window.clearTimeout(timer);
  forgetKeeperId();
  rev = null;
  if (keeperId) await dropCloudShelf({ data: { keeperId } }).catch(() => undefined);
}

export async function publishReel(reel: SavedReel) {
  const keeperId = readKeeperId();
  if (!keeperId) return;
  try {
    const media = await blobToDataUrl(reel.blob);
    await pushCloudReel({ data: { keeperId, homieId: reel.homieId, id: reel.id, caption: reel.caption, media } });
  } catch {
    /* the phone copy is already kept */
  }
}

export async function forgetCloudReel(id: string) {
  const keeperId = readKeeperId();
  if (keeperId) await dropCloudReel({ data: { keeperId, id } }).catch(() => undefined);
}

async function pullReels(save: Save, reels: { id: string; homieId: string; caption: string; mime: string; url: string; at: number }[]) {
  for (const id of Object.keys(save.homies)) {
    const local = await listReels(id).catch(() => null);
    if (!local) continue;
    const have = new Set(local.map((reel) => reel.id));
    const remote = reels.filter((reel) => reel.homieId === id);
    for (const reel of remote) {
      if (have.has(reel.id) || have.size >= 3) continue;
      try {
        const res = await fetch(reel.url);
        if (!res.ok) continue;
        await putReel({ id: reel.id, homieId: id, caption: reel.caption, at: reel.at, mime: reel.mime, blob: await res.blob() });
        have.add(reel.id);
      } catch {
        /* it's still in the cloud for next time */
      }
    }
    const known = new Set(remote.map((reel) => reel.id));
    for (const reel of local) if (!known.has(reel.id)) await publishReel(reel);
  }
}

async function push(read: Read, write: Write, again = true): Promise<void> {
  const keeperId = readKeeperId();
  if (!keeperId || rev == null || !anyHatched(read())) return;
  const save = read();
  const result = await pushCloudSave({
    data: { keeperId, state: JSON.stringify(forCloud(save)), touchedAt: save.touchedAt, rev },
  }).catch(() => null);
  if (!result?.ok) return;
  rev = result.rev;
  if (result.saved || !again || !result.state) return;
  // Another device got there first. Take in what it did, then try once more.
  try {
    const merged = mergeCloud(read(), { save: { state: JSON.parse(result.state), touchedAt: result.touchedAt }, homies: [], removed: [] }, Date.now());
    write(merged.save);
    await push(read, write, false);
  } catch (err) {
    if (err instanceof NewerSave) rev = null;
  }
}

async function pull(read: Read, write: Write, prefer: "newest" | "cloud"): Promise<SyncNews | null> {
  const keeperId = readKeeperId();
  if (!keeperId) return { arrived: [], left: [] };
  const remote = await pullCloud({ data: { keeperId } }).catch(() => null);
  if (!remote) return null;
  if (!remote.ok) return remote.reason === "off" && prefer === "newest" ? { arrived: [], left: [] } : null;
  let merged: ReturnType<typeof mergeCloud>;
  try {
    merged = mergeCloud(
      read(),
      {
        save: remote.save ? { state: JSON.parse(remote.save.state), touchedAt: remote.save.touchedAt } : null,
        homies: remote.homies,
        removed: remote.removed,
      },
      Date.now(),
      prefer,
    );
  } catch {
    // Saved by a newer version of the app: leave it exactly as it is.
    return null;
  }
  rev = remote.save?.rev ?? 0;
  write(merged.save);
  const stored = new Set(remote.homies.map((row) => row.id));
  for (const [id, homie] of Object.entries(read().homies)) {
    if (id.startsWith("c") && !stored.has(id)) await publishHomie(id, homie);
  }
  for (const id of stored) if (read().released.includes(id)) await forgetCloudHomie(id);
  await push(read, write);
  void pullReels(read(), remote.reels);
  return { arrived: merged.arrived, left: merged.left };
}

export function syncKeeper(read: Read, write: Write, prefer: "newest" | "cloud" = "newest") {
  return inTurn(() => pull(read, write, prefer));
}

/** Call after anything the player does. */
export function queuePush(read: Read, write: Write, delay = 3000) {
  if (typeof window === "undefined") return;
  window.clearTimeout(timer);
  timer = window.setTimeout(() => {
    void inTurn(async () => {
      if (rev == null) await pull(read, write, "newest");
      else await push(read, write);
    });
  }, delay);
}
