import { createServerFn } from "@tanstack/react-start";
import { hasImageProvider } from "./image-keys";
import { isTransientReelFailure, pollReelVideo, requestReelScene, requestReelVideo } from "./reel-provider";
import { LOOP_NOTE, PORTRAIT_LOOP_NOTE, animateStillLoop } from "./reel-loop";

const MAX_IMAGE = 1_600_000;
// One still on a fallback request must stay under Vercel's 4.5 MB body cap.
const MAX_STILL = 2_500_000;
// Base64 JSON must stay under Vercel's 4.5 MB response cap.
const KEEP_BYTES = 3_100_000;

export type StartReelResult =
  | { ok: true; requestId: string; still: string }
  | { ok: true; status: "done"; media: string; mime: string; note?: string; bytes?: number }
  | { ok: false; error: string };

export type PullReelResult =
  | { ok: true; status: "pending" }
  | { ok: true; status: "needs_fallback" }
  | { ok: true; status: "done"; media: string; mime: string; note?: string; bytes?: number }
  | { ok: false; error: string };

function clip(value: unknown, max: number) {
  if (typeof value !== "string") return "";
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

function logStage(stage: string, reason: string, status = 0) {
  console.error("[homies/reel]", { stage, status, reason });
}

function dataImage(value: string, max: number) {
  return value.startsWith("data:image/") && value.length <= max ? value : "";
}

async function materializeProviderStill(image: string): Promise<string | null> {
  if (image.startsWith("data:image/")) return image;
  if (!image.startsWith("https://")) return null;
  try {
    const res = await fetch(image, { signal: AbortSignal.timeout(15_000) });
    if (!res.ok) return null;
    const mime = (res.headers.get("content-type") ?? "image/jpeg").split(";")[0].trim() || "image/jpeg";
    if (!mime.startsWith("image/")) return null;
    const bytes = Buffer.from(await res.arrayBuffer());
    if (bytes.length < 32 || bytes.length > 1_800_000) return null;
    return `data:${mime};base64,${bytes.toString("base64")}`;
  } catch {
    return null;
  }
}

async function finishVideo(bytes: Buffer): Promise<PullReelResult> {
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
  return { ok: true, status: "needs_fallback" };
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
    if (!dataImage(portrait, MAX_IMAGE)) {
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
      if (!hasImageProvider()) {
        logStage("film", "no_provider");
        return fallbackLoop(null, data.portrait, PORTRAIT_LOOP_NOTE);
      }
      const scene = await requestReelScene("", data.portrait, data.setting);
      const still = scene.ok ? ((await materializeProviderStill(scene.url)) ?? scene.url) : data.portrait;
      if (!scene.ok) logStage("room", scene.reason, scene.status);

      const video = await requestReelVideo("", still, data.name);
      console.error("[homies/reel]", { stage: "start", status: 200, reason: video.ok ? "video" : video.reason, ms: Date.now() - startedAt });
      if (video.ok) return { ok: true, requestId: video.requestId, still: dataImage(still, MAX_STILL) || data.portrait };

      logStage("film", video.reason, video.status);
      return fallbackLoop(scene.ok ? still : null, data.portrait, scene.ok ? LOOP_NOTE : PORTRAIT_LOOP_NOTE);
    } catch (err) {
      logStage("start", err instanceof Error ? err.message : "failed");
      return { ok: false, error: "That didn't work. Try once more." };
    }
  });

export const pullReel = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const row = (input ?? {}) as { requestId?: unknown; still?: unknown; fallback?: unknown };
    const requestId = typeof row.requestId === "string" ? row.requestId : "";
    if (!/^[A-Za-z0-9_-]{8,120}$/.test(requestId)) throw new Error("Missing take.");
    const still = typeof row.still === "string" ? row.still : "";
    return {
      requestId,
      still: dataImage(still, MAX_STILL),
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
    try {
      if (data.fallback) {
        if (!data.still) return { ok: false, error: "The camera couldn't make a loop from this picture. Try once more." };
        const { allowReelFallback, IMAGE_BUSY } = await import("./image-guard.server");
        if (!(await allowReelFallback())) return { ok: false, error: IMAGE_BUSY };
        logStage("poll", "window");
        return fallbackLoop(data.still, data.still, LOOP_NOTE);
      }
      const polled = await pollReelVideo(data.requestId);
      if (!polled.ok) {
        if (isTransientReelFailure(polled.reason)) return { ok: true, status: "pending" };
        logStage("poll", polled.reason, polled.status);
        return { ok: true, status: "needs_fallback" };
      }
      if (polled.status === "pending") return { ok: true, status: "pending" };
      return finishVideo(polled.bytes);
    } catch (err) {
      logStage("poll", err instanceof Error ? err.message : "failed");
      return { ok: true, status: "needs_fallback" };
    }
  });
