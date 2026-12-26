/**
 * Every call that costs AI quota goes through here first. Limits are per
 * visitor and for the whole app, counted in Supabase. Without Supabase the
 * count lives in this server's memory, which is weaker but never unlimited.
 */
import { getRequest } from "@tanstack/react-start/server";
import { creds, rpc, sha256 } from "./shelf.server";

export type Quota = "image" | "text" | "link";

const LIMITS: Record<Quota, { visitor: number; app: number }> = {
  image: { visitor: 12, app: 80 },
  text: { visitor: 40, app: 400 },
  link: { visitor: 60, app: 3000 },
};

const memory = new Map<string, number>();

function visitor() {
  const headers = getRequest()?.headers;
  const ip = headers?.get("x-vercel-forwarded-for") ?? headers?.get("x-forwarded-for")?.split(",")[0] ?? "local";
  const day = new Date().toISOString().slice(0, 10);
  return { day, who: sha256(`${day}:${ip.trim()}`).slice(0, 24) };
}

export async function allow(kind: Quota): Promise<boolean> {
  const { assertSameSiteRequest } = await import("@/lib/auth/isolation.server");
  assertSameSiteRequest();
  const { day, who } = visitor();
  const limit = LIMITS[kind];
  const buckets = [`${kind}:${who}`, `${kind}:app`];
  const limits = [limit.visitor, limit.app];
  const c = creds();
  if (c) {
    try {
      return await rpc<boolean>(c, "homie_take", { p_buckets: buckets, p_limits: limits });
    } catch {
      /* count here instead */
    }
  }
  const keys = buckets.map((bucket) => `${day}:${bucket}`);
  if (keys.some((key, i) => (memory.get(key) ?? 0) >= limits[i]!)) return false;
  if (memory.size > 5000) memory.clear();
  for (const key of keys) memory.set(key, (memory.get(key) ?? 0) + 1);
  return true;
}

export const TIRED = "That's enough drawing for today. It starts again tomorrow.";
