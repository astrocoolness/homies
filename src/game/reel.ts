import { createServerFn } from "@tanstack/react-start";
import { hasImageProvider } from "./image-keys";
import { isTransientReelFailure, pollReelVideo, requestReelScene, requestReelVideo } from "./reel-provider";
import { LOOP_NOTE, PORTRAIT_LOOP_NOTE, animateStillLoop } from "./reel-loop";

const MAX_IMAGE = 1_600_000;
const MAX_HTTPS = 400;
// Base64 JSON must stay under Vercel's 4.5 MB response cap.
const KEEP_BYTES = 3_100_000;

export type StartReelResult =
  | { ok: true; requestId: string; still: string }
  | { ok: true; status: "done"; media: string; mime: string; note?: string; bytes?: number }
  | { ok: false; error: string };

export type PullReelResult =
  | { ok: true; status: "pending" }
  | { ok: true; status: "done"; media: string; mime: string; note?: string; bytes?: number }
  | { ok: false; error: string };

function clip(value: unknown, max: number) {
  if (typeof value !== "string") return "";
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

function logStage(stage: string, reason: string, status = 0) {
  console.error("[homies/reel]", { stage, status, reason });
}

function usablePortrait(value: string) {
  if (value.startsWith("data:image/") && value.length <= MAX_IMAGE) return true;
  return value.startsWith("https://") && value.length <= MAX_HTTPS;
}

async function materializePortrait(portrait: string): Promise<string | null> {
  if (portrait.startsWith("data:image/")) return portrait;
  if (!portrait.startsWith("https://")) return null;
  try {
    const res = await fetch(portrait, { signal: AbortSignal.timeout(15_000) });
    if (!res.ok) return null;
    const mime = (res.headers.get("content-type") ?? "image/jpeg").split(";")[0].trim() || "image/jpeg";
    if (!mime.startsWith("image/")) return null;
    const bytes = Buffer.from(await res.arrayBuffer());
    if (bytes.length < 32 || bytes.length > 1_200_000) return null;
    return `data:${mime};base64,${bytes.toString("base64")}`;
  } catch {
    return null;
  }
}

async function finishVideo(bytes: Buffer, still: string, portrait: string): Promise<PullReelResult> {
  console.error("[homies/reel]", { stage: "download", status: 200, reason: "ok", bytes: bytes.length });
  if (bytes.length <= KEEP_BYTES) {
    return {
      ok: true,
      status: "done",
      mime: "video/mp4",
      media: `data:video/mp4;base64,${bytes.toString("base64")}`,
      bytes: bytes.length,
    };
  }
  logStage("convert", "too_heavy", bytes.length);
  return fallbackLoop(still, portrait, LOOP_NOTE);
}

async function fallbackLoop(scene: string | null, portrait: string, note: string): Promise<Extract<StartReelResult, { status: "done" }> | { ok: false; error: string }> {
  const sources = [scene, portrait].filter((value, index, all): value is string => Boolean(value) && all.indexOf(value) === index);
  for (const [index, source] of sources.entries()) {
    try {
      const loop = await animateStillLoop(source);
      if (!loop) {
        logStage("fallback", "encode");
        continue;
      }
      if (loop.bytes.length > KEEP_BYTES) {
        logStage("fallback", "too_heavy", loop.bytes.length);
        continue;
      }
      const usedNote = index === 0 && scene ? note : PORTRAIT_LOOP_NOTE;
      console.error("[homies/reel]", { stage: "fallback", status: 200, reason: "still_loop", durationMs: loop.durationMs, bytes: loop.bytes.length });
      return {
        ok: true,
        status: "done",
        mime: loop.mime,
        media: `data:${loop.mime};base64,${loop.bytes.toString("base64")}`,
        note: usedNote,
        bytes: loop.bytes.length,
      };
    } catch (err) {
      logStage("fallback", err instanceof Error ? err.message : "failed");
    }
  }
  return { ok: false, error: "The camera couldn't make a loop from this picture. Try once more." };
}

export const startReel = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const row = (input ?? {}) as { portrait?: unknown; name?: unknown; setting?: unknown };
    const portrait = typeof row.portrait === "string" ? row.portrait : "";
    if (!usablePortrait(portrait)) {
      throw new Error("The portrait is too big to film.");
    }
    return {
      portrait,
      name: clip(row.name, 24),
      setting: clip(row.setting, 240),
    };
  })
  .handler(async ({ data }): Promise<StartReelResult> => {
    if (data.setting.length < 2) return { ok: false, error: "They need a home before a scene." };
    const { allowImageRequest, IMAGE_BUSY } = await import("./image-guard.server");
    if (!(await allowImageRequest())) return { ok: false, error: IMAGE_BUSY };
    const startedAt = Date.now();
    try {
      const portrait = (await materializePortrait(data.portrait)) ?? data.portrait;
      if (!portrait.startsWith("data:image/")) {
        logStage("start", "portrait");
        return fallbackLoop(null, data.portrait, PORTRAIT_LOOP_NOTE);
      }
      if (!hasImageProvider()) {
        logStage("film", "no_provider");
        return fallbackLoop(null, portrait, PORTRAIT_LOOP_NOTE);
      }
      const scene = await requestReelScene("", portrait, data.setting);
      const still = scene.ok ? scene.url : portrait;
      if (!scene.ok) logStage("room", scene.reason, scene.status);

      const video = await requestReelVideo("", still, data.name);
      console.error("[homies/reel]", { stage: "start", status: 200, reason: video.ok ? "video" : video.reason, ms: Date.now() - startedAt });
      if (video.ok) return { ok: true, requestId: video.requestId, still };

      logStage("film", video.reason, video.status);
      return fallbackLoop(scene.ok ? scene.url : null, portrait, scene.ok ? LOOP_NOTE : PORTRAIT_LOOP_NOTE);
    } catch (err) {
      logStage("start", err instanceof Error ? err.message : "failed");
      return { ok: false, error: "That didn't work. Try once more." };
    }
  });

export const pullReel = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const row = (input ?? {}) as { requestId?: unknown; still?: unknown; portrait?: unknown; fallback?: unknown };
    const requestId = typeof row.requestId === "string" ? row.requestId : "";
    if (!/^[A-Za-z0-9_-]{8,120}$/.test(requestId)) throw new Error("Missing take.");
    const still = typeof row.still === "string" ? row.still : "";
    const portrait = typeof row.portrait === "string" ? row.portrait : "";
    return {
      requestId,
      still:
        (still.startsWith("data:image/") && still.length <= 2_500_000) || (still.startsWith("https://") && still.length <= MAX_HTTPS)
          ? still
          : "",
      portrait: usablePortrait(portrait) ? portrait : "",
      fallback: row.fallback === true,
    };
  })
  .handler(async ({ data }): Promise<PullReelResult> => {
    try {
      const { assertSameSiteRequest } = await import("@/lib/auth/isolation.server");
      assertSameSiteRequest();
    } catch {
      logStage("poll", "cross_site", 403);
      return { ok: false, error: "Filming isn't available right now." };
    }
    const portrait = data.portrait ? ((await materializePortrait(data.portrait)) ?? data.portrait) : "";
    const still = data.still || portrait;
    try {
      if (data.fallback) {
        logStage("poll", "window");
        return fallbackLoop(still, portrait || still, LOOP_NOTE);
      }
      const polled = await pollReelVideo(data.requestId);
      if (!polled.ok) {
        if (isTransientReelFailure(polled.reason)) return { ok: true, status: "pending" };
        logStage("poll", polled.reason, polled.status);
        return fallbackLoop(still, portrait || still, LOOP_NOTE);
      }
      if (polled.status === "pending") return { ok: true, status: "pending" };
      return finishVideo(polled.bytes, still, portrait || still);
    } catch (err) {
      logStage("poll", err instanceof Error ? err.message : "failed");
      return fallbackLoop(still, portrait || still, LOOP_NOTE);
    }
  });
