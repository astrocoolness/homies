/**
 * Supabase access for HOMIES. Server only: it holds the service role key.
 * Everything is scoped by the hash of the player's shelf code.
 */
import { createHash, randomUUID } from "node:crypto";

export type Creds = { url: string; key: string };
export type Media = { mime: string; bytes: Buffer };

const BUCKET = "homie-files";
const EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "video/mp4": "mp4",
};

export function creds(): Creds | null {
  const url = process.env.SUPABASE_URL?.trim().replace(/\/$/, "");
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key || !url.startsWith("https://")) return null;
  return { url, key };
}

export function sha256(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

function headers(key: string, extra?: Record<string, string>) {
  return { apikey: key, Authorization: `Bearer ${key}`, ...extra };
}

export async function rest(c: Creds, path: string, init?: { method?: string; body?: unknown; prefer?: string }) {
  const res = await fetch(`${c.url}/rest/v1/${path}`, {
    method: init?.method ?? "GET",
    headers: headers(c.key, {
      ...(init?.body === undefined ? {} : { "Content-Type": "application/json" }),
      ...(init?.prefer ? { Prefer: init.prefer } : {}),
    }),
    body: init?.body === undefined ? undefined : JSON.stringify(init.body),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) {
    console.error("[homies/shelf]", init?.method ?? "GET", path.split("?")[0], res.status);
    throw new Error("shelf");
  }
  return res;
}

export async function rows<T>(c: Creds, path: string): Promise<T[]> {
  return (await (await rest(c, path)).json()) as T[];
}

export async function rpc<T>(c: Creds, name: string, body: unknown): Promise<T> {
  return (await (await rest(c, `rpc/${name}`, { method: "POST", body })).json()) as T;
}

/** The declared type must match the bytes: a renamed file doesn't get stored. */
export function sniff(bytes: Uint8Array): string | null {
  const at = (offset: number, text: string) => [...text].every((ch, i) => bytes[offset + i] === ch.charCodeAt(0));
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (bytes[0] === 0x89 && at(1, "PNG")) return "image/png";
  if (at(0, "RIFF") && at(8, "WEBP")) return "image/webp";
  if (at(0, "GIF8")) return "image/gif";
  if (at(4, "ftyp")) return "video/mp4";
  return null;
}

export function decodeDataUrl(dataUrl: string, max = 2_200_000): Media | null {
  const comma = dataUrl.indexOf(",");
  if (comma < 0 || !/^data:[a-z]+\/[a-z0-9.+-]+;base64$/.test(dataUrl.slice(0, comma))) return null;
  const bytes = Buffer.from(dataUrl.slice(comma + 1), "base64");
  if (bytes.length < 32 || bytes.length > max) return null;
  const mime = sniff(bytes);
  return mime ? { mime, bytes } : null;
}

export function toDataUrl(media: Media) {
  return `data:${media.mime};base64,${media.bytes.toString("base64")}`;
}

/** Random path: a file name never says whose it is. */
export async function store(c: Creds, media: Media): Promise<string> {
  const path = `${randomUUID()}.${EXT[media.mime] ?? "bin"}`;
  const res = await fetch(`${c.url}/storage/v1/object/${BUCKET}/${path}`, {
    method: "POST",
    headers: headers(c.key, { "Content-Type": media.mime }),
    body: new Uint8Array(media.bytes),
    signal: AbortSignal.timeout(12_000),
  });
  if (!res.ok) {
    console.error("[homies/shelf] upload", res.status);
    throw new Error("shelf");
  }
  return path;
}

export async function load(c: Creds, path: string): Promise<string | null> {
  try {
    const res = await fetch(`${c.url}/storage/v1/object/${BUCKET}/${path}`, {
      headers: headers(c.key),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    const bytes = Buffer.from(await res.arrayBuffer());
    const mime = sniff(bytes);
    return mime ? toDataUrl({ mime, bytes }) : null;
  } catch {
    return null;
  }
}

export async function signed(c: Creds, path: string, seconds = 3600): Promise<string | null> {
  try {
    const res = await fetch(`${c.url}/storage/v1/object/sign/${BUCKET}/${path}`, {
      method: "POST",
      headers: headers(c.key, { "Content-Type": "application/json" }),
      body: JSON.stringify({ expiresIn: seconds }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    const body = (await res.json()) as { signedURL?: string };
    return body.signedURL ? `${c.url}/storage/v1${body.signedURL}` : null;
  } catch {
    return null;
  }
}

export async function erase(c: Creds, paths: (string | null | undefined)[]) {
  const prefixes = paths.filter((p): p is string => !!p);
  if (prefixes.length === 0) return;
  await fetch(`${c.url}/storage/v1/object/${BUCKET}`, {
    method: "DELETE",
    headers: headers(c.key, { "Content-Type": "application/json" }),
    body: JSON.stringify({ prefixes }),
    signal: AbortSignal.timeout(8000),
  }).catch(() => undefined);
}

export type CloudNo = { ok: false; reason: "off" | "down" };

export async function run<T extends object>(work: (c: Creds) => Promise<T>): Promise<({ ok: true } & T) | CloudNo> {
  const c = creds();
  if (!c) return { ok: false, reason: "off" };
  try {
    return { ok: true, ...(await work(c)) };
  } catch {
    return { ok: false, reason: "down" };
  }
}
