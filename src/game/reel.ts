import { createServerFn } from "@tanstack/react-start";
import { hasImageProvider } from "./image-keys";
import { pollReelVideo, requestReelScene, requestReelVideo } from "./reel-provider";
import { LOOP_NOTE, PORTRAIT_LOOP_NOTE, animateStillLoop } from "./reel-loop";

const MAX_IMAGE = 900_000;
const KEEP_BYTES = 2_200_000;

export type StartReelResult =
  | { ok: true; requestId: string }
  | { ok: true; status: "done"; media: string; mime: string; note?: string }
  | { ok: false; error: string };

export type PullReelResult =
  | { ok: true; status: "pending" }
  | { ok: true; status: "done"; media: string; mime: string; note?: string }
  | { ok: false; error: string };

function clip(value: unknown, max: number) {
  if (typeof value !== "string") return "";
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

function logStage(stage: string, reason: string, status = 0) {
  console.error("[homies/reel]", { stage, status, reason });
}

async function finishVideo(bytes: Buffer): Promise<PullReelResult> {
  if (bytes.length > KEEP_BYTES) {
    logStage("convert", "too_heavy", bytes.length);
    return { ok: false, error: "That take was too heavy to keep." };
  }
  return { ok: true, status: "done", mime: "video/mp4", media: `data:video/mp4;base64,${bytes.toString("base64")}` };
}

async function fallbackLoop(scene: string | null, portrait: string, note: string): Promise<StartReelResult> {
  const source = scene || portrait;
  try {
    const loop = await animateStillLoop(source);
    if (!loop) {
      logStage("fallback", "encode");
      return { ok: false, error: "The camera couldn't make a loop from this picture. Try once more." };
    }
    if (loop.bytes.length > KEEP_BYTES) {
      logStage("fallback", "too_heavy", loop.bytes.length);
      return { ok: false, error: "That take was too heavy to keep." };
    }
    console.error("[homies/reel]", { stage: "fallback", status: 200, reason: "still_loop", durationMs: loop.durationMs });
    return {
      ok: true,
      status: "done",
      mime: loop.mime,
      media: `data:${loop.mime};base64,${loop.bytes.toString("base64")}`,
      note,
    };
  } catch (err) {
    logStage("fallback", err instanceof Error ? err.message : "failed");
    return { ok: false, error: "The camera couldn't make a loop from this picture. Try once more." };
  }
}

export const startReel = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const row = (input ?? {}) as { portrait?: unknown; name?: unknown; setting?: unknown };
    const portrait = typeof row.portrait === "string" ? row.portrait : "";
    if (!portrait.startsWith("data:image/") || portrait.length > MAX_IMAGE) {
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
    try {
      if (!hasImageProvider()) {
        logStage("film", "no_provider");
        return fallbackLoop(null, data.portrait, PORTRAIT_LOOP_NOTE);
      }
      const scene = await requestReelScene("", data.portrait, data.setting);
      const still = scene.ok ? scene.url : data.portrait;
      if (!scene.ok) logStage("room", scene.reason, scene.status);

      const video = await requestReelVideo("", still, data.name);
      if (video.ok) return { ok: true, requestId: video.requestId };

      logStage("film", video.reason, video.status);
      return fallbackLoop(scene.ok ? scene.url : null, data.portrait, scene.ok ? LOOP_NOTE : PORTRAIT_LOOP_NOTE);
    } catch (err) {
      logStage("start", err instanceof Error ? err.message : "failed");
      return { ok: false, error: "That didn't work. Try once more." };
    }
  });

export const pullReel = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const requestId = typeof (input as { requestId?: unknown })?.requestId === "string" ? (input as { requestId: string }).requestId : "";
    if (!/^[A-Za-z0-9_-]{8,120}$/.test(requestId)) throw new Error("Missing take.");
    return { requestId };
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
      const polled = await pollReelVideo(data.requestId);
      if (!polled.ok) return { ok: false, error: polled.error };
      if (polled.status === "pending") return { ok: true, status: "pending" };
      return finishVideo(polled.bytes);
    } catch (err) {
      logStage("poll", err instanceof Error ? err.message : "failed");
      return { ok: false, error: "That didn't work. Try once more." };
    }
  });
