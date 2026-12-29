/**
 * In-memory abuse guard for paid image endpoints. Serverless instances do not
 * share this map, so the cap is per instance, but anonymous callers still
 * cannot freely drain the stored keys from one process.
 */
import { getRequest } from "@tanstack/react-start/server";

const WINDOW_MS = 10 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
const VISITOR_WINDOW = 6;
const VISITOR_DAY = 24;
const APP_WINDOW = 40;
const APP_DAY = 160;

type Stamp = { window: number[]; day: number[] };

const visitors = new Map<string, Stamp>();
const app: Stamp = { window: [], day: [] };

export const IMAGE_BUSY = "That's enough drawing for a bit. Wait a few minutes and try again.";

function prune(times: number[], now: number, span: number) {
  return times.filter((at) => now - at < span);
}

function visitorId(): string {
  const headers = getRequest()?.headers;
  const forwarded = headers?.get("x-vercel-forwarded-for") ?? headers?.get("x-forwarded-for") ?? "";
  const ip = forwarded.split(",")[0]?.trim() || headers?.get("x-real-ip")?.trim() || "local";
  return ip.slice(0, 80);
}

function allowed(stamp: Stamp, now: number, windowLimit: number, dayLimit: number): boolean {
  stamp.window = prune(stamp.window, now, WINDOW_MS);
  stamp.day = prune(stamp.day, now, DAY_MS);
  return stamp.window.length < windowLimit && stamp.day.length < dayLimit;
}

function record(stamp: Stamp, now: number) {
  stamp.window.push(now);
  stamp.day.push(now);
}

export function takeImageQuota(id = visitorId(), now = Date.now()): boolean {
  if (visitors.size > 4000) visitors.clear();
  const stamp = visitors.get(id) ?? { window: [], day: [] };
  if (!allowed(stamp, now, VISITOR_WINDOW, VISITOR_DAY)) return false;
  if (!allowed(app, now, APP_WINDOW, APP_DAY)) return false;
  record(stamp, now);
  record(app, now);
  visitors.set(id, stamp);
  return true;
}

export function resetImageQuota() {
  visitors.clear();
  app.window = [];
  app.day = [];
}

export async function allowImageRequest(): Promise<boolean> {
  try {
    const { assertSameSiteRequest } = await import("@/lib/auth/isolation.server");
    assertSameSiteRequest();
  } catch {
    return false;
  }
  return takeImageQuota();
}

const FALLBACK_WINDOW = 4;
const FALLBACK_DAY = 12;
const fallbackVisitors = new Map<string, Stamp>();
const fallbackApp: Stamp = { window: [], day: [] };

export function takeFallbackQuota(id = visitorId(), now = Date.now()): boolean {
  if (fallbackVisitors.size > 4000) fallbackVisitors.clear();
  const stamp = fallbackVisitors.get(id) ?? { window: [], day: [] };
  if (!allowed(stamp, now, FALLBACK_WINDOW, FALLBACK_DAY)) return false;
  if (!allowed(fallbackApp, now, APP_WINDOW, APP_DAY)) return false;
  record(stamp, now);
  record(fallbackApp, now);
  fallbackVisitors.set(id, stamp);
  return true;
}

export function resetFallbackQuota() {
  fallbackVisitors.clear();
  fallbackApp.window = [];
  fallbackApp.day = [];
}

export async function allowReelFallback(): Promise<boolean> {
  try {
    const { assertSameSiteRequest } = await import("@/lib/auth/isolation.server");
    assertSameSiteRequest();
  } catch {
    return false;
  }
  return takeFallbackQuota();
}
