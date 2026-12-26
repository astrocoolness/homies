import { createServerFn } from "@tanstack/react-start";
import { momentPrompt } from "./characters";
import { MOOD_SHOT, moodFrom } from "./mood";
import { requestReelScene, requestReelVideo } from "./reel-provider";

const MAX_IMAGE = 900_000;

export type StartReelResult =
  | { ok: true; requestId: string }
  | { ok: true; media: string; mime: string }
  | { ok: false; error: string };

export type PullReelResult =
  | { ok: true; status: "pending" }
  | { ok: true; status: "done"; media: string; mime: string }
  | { ok: false; error: string };

function clip(value: unknown, max: number) {
  if (typeof value !== "string") return "";
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

async function toGif(mp4: Uint8Array): Promise<{ mime: string; bytes: Buffer } | null> {
  const fs = await import("node:fs/promises");
  const os = await import("node:os");
  const path = await import("node:path");
  const { execFile } = await import("node:child_process");
  const id = Math.random().toString(36).slice(2);
  const input = path.join(os.tmpdir(), `homie-${id}.mp4`);
  const output = path.join(os.tmpdir(), `homie-${id}.gif`);
  try {
    await fs.writeFile(input, mp4);
    await new Promise<void>((resolve, reject) => {
      execFile(
        "ffmpeg",
        [
          "-y",
          "-i",
          input,
          "-t",
          "6",
          "-vf",
          "fps=8,scale=320:-1:flags=lanczos,format=rgb24,split[s0][s1];[s0]palettegen=max_colors=48[p];[s1][p]paletteuse=dither=bayer",
          output,
        ],
        { timeout: 25_000 },
        (err) => (err ? reject(err) : resolve()),
      );
    });
    const bytes = await fs.readFile(output);
    if (bytes.length < 40 || bytes.length > 1_800_000) return null;
    return { mime: "image/gif", bytes };
  } catch {
    return null;
  } finally {
    await fs.unlink(input).catch(() => undefined);
    await fs.unlink(output).catch(() => undefined);
  }
}

export const startReel = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const row = (input ?? {}) as { portrait?: unknown; name?: unknown; setting?: unknown; scene?: unknown; mood?: unknown };
    const portrait = typeof row.portrait === "string" ? row.portrait : "";
    if (!portrait.startsWith("data:image/") || portrait.length > MAX_IMAGE) {
      throw new Error("The portrait is too big to film.");
    }
    return {
      portrait,
      name: clip(row.name, 24),
      setting: clip(row.setting, 240),
      scene: clip(row.scene, 200),
      mood: moodFrom(row.mood),
    };
  })
  .handler(async ({ data}): Promise<StartReelResult> => {
    const { allow, TIRED } = await import("./guard.server");
    if (!(await allow("image"))) return { ok: false, error: TIRED };
    const { drawImage, paidAllowed } = await import("./ai.server");
    const still = await drawImage({
      prompt: momentPrompt({ scene: data.scene, setting: data.setting, mood: MOOD_SHOT[data.mood] }),
      reference: data.portrait,
      width: 1024,
      height: 768,
    });
    // No free service makes video, so filming stays off unless the owner turns paid AI on.
    const xaiKey = process.env.XAI_API_KEY?.trim();
    if (paidAllowed() && xaiKey && !data.scene) {
      const scene = still.ok ? { ok: true as const, url: still.image } : await requestReelScene(xaiKey, data.portrait, data.setting);
      const video = scene.ok ? await requestReelVideo(xaiKey, scene.url, data.name) : scene;
      if (video.ok) return { ok: true, requestId: video.requestId };
    }
    if (!still.ok) return { ok: false, error: still.error };
    return { ok: true, media: still.image, mime: still.image.slice(5, still.image.indexOf(";")) };
  });

export const pullReel = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const requestId = typeof (input as { requestId?: unknown })?.requestId === "string" ? (input as { requestId: string }).requestId : "";
    if (!/^[A-Za-z0-9-]{8,80}$/.test(requestId)) throw new Error("Missing take.");
    return { requestId };
  })
  .handler(async ({ data}): Promise<PullReelResult> => {
    const { paidAllowed } = await import("./ai.server");
    const apiKey = process.env.XAI_API_KEY;
    if (!apiKey || !paidAllowed()) return { ok: false, error: "Filming isn't available right now." };
    try {
      const res = await fetch(`https://api.x.ai/v1/videos/${data.requestId}`, {
        headers: { Authorization: `Bearer ${apiKey}` },
        signal: AbortSignal.timeout(20_000),
      });
      if (!res.ok) {
        const detail = await res.text().catch(() => "");
        console.error("pullReel failed", res.status, detail.slice(0, 500));
        return { ok: false, error: "Lost the camera. Try once more." };
      }
      const body = (await res.json()) as { status?: string; video?: { url?: string } };
      const status = (body.status ?? "").toLowerCase();
      if (status === "failed" || status === "expired") return { ok: false, error: "That take didn't come out. Try once more." };
      const url = body.video?.url;
      if (status !== "done" || !url) return { ok: true, status: "pending" };
      const clip = await fetch(url, { signal: AbortSignal.timeout(30_000) });
      if (!clip.ok) return { ok: false, error: "The loop didn't download. Try once more." };
      const bytes = Buffer.from(await clip.arrayBuffer());
      if (bytes.length < 1000 || bytes.length > 8_000_000) return { ok: false, error: "That take was too heavy." };
      const gif = await toGif(bytes);
      const mime = gif?.mime ?? "video/mp4";
      const payload = gif?.bytes ?? bytes;
      if (payload.length > 2_200_000) return { ok: false, error: "That take was too heavy to keep." };
      return { ok: true, status: "done", mime, media: `data:${mime};base64,${payload.toString("base64")}` };
    } catch (err) {
      console.error("pullReel", err instanceof Error ? err.message : "failed");
      return { ok: false, error: "That didn't work. Try once more." };
    }
  });
