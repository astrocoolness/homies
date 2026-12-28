// Server-side provider adapter. Never return provider error bodies or credentials.
import {
  geminiVideoKey,
  openRouterVideoKey,
  videoProviders,
  xaiVideoKey,
  type VideoProviderId,
} from "./image-keys.ts";
import { drawHomieImage, type ImageFailureReason } from "./image-provider.ts";

type FailureReason = ImageFailureReason;
type Failure = { ok: false; error: string; reason: FailureReason; status: number };
type JsonObject = Record<string, unknown>;
type ProviderResult = { ok: true; body: JsonObject } | Failure;

export type ReelVideoStart = { ok: true; requestId: string; provider: VideoProviderId } | Failure;
export type ReelVideoPoll =
  | { ok: true; status: "pending" }
  | { ok: true; status: "done"; bytes: Buffer; mime: "video/mp4" }
  | Failure;

const OPENROUTER_ORIGIN = "https://openrouter.ai";
const XAI_VIDEO_MODELS = ["grok-imagine-video-1.5", "grok-imagine-video"] as const;
const OPENROUTER_VIDEO_MODELS = [
  { id: "x-ai/grok-imagine-video-1.5", duration: 10, resolution: "480p" },
  { id: "x-ai/grok-imagine-video", duration: 10, resolution: "480p" },
  { id: "google/gemini-omni-1.2-flash", duration: 10, resolution: "360p" },
] as const;
const JOB_ID = /^[A-Za-z0-9_-]{8,80}$/;

function record(value: unknown): JsonObject {
  return value !== null && typeof value === "object" && !Array.isArray(value) ? (value as JsonObject) : {};
}

function failure(stage: "room" | "film" | "poll" | "download", status: number, reason: FailureReason, provider?: VideoProviderId): Failure {
  const messages: Record<FailureReason, string> = {
    auth: "Filming is unavailable: the image/video service could not authenticate. The app owner needs to check its connection.",
    credits: "Filming is unavailable: the image/video service has no credits or has reached its spending limit.",
    model: "This image/video model is unavailable for the app. The app owner needs to check model access.",
    policy: "The image/video service could not use this portrait or scene. Try a different portrait or home description.",
    rate_limit: "The image/video service is busy. Wait a little before trying again.",
    request: "The image/video service could not accept this portrait or scene. Try a different portrait or home description.",
    unavailable: "The image/video service is temporarily unavailable. Try again later.",
    timeout: "The image/video service took too long. Wait a little before trying again.",
    response: stage === "room" ? "The room service returned no usable image. Try again later." : "The camera returned no usable take. Try again later.",
    quota: "That's enough drawing for a bit. Wait a few minutes and try again.",
  };
  console.error("[homies/reel]", { stage, status, reason, provider: provider ?? null });
  return { ok: false, error: messages[reason], reason, status };
}

function classify(status: number, body: JsonObject): FailureReason {
  const error = record(body.error);
  const message = [body.code, body.message, typeof body.error === "string" ? body.error : "", error.code, error.message]
    .filter((value): value is string => typeof value === "string")
    .join(" ")
    .toLowerCase();
  if (status === 401 || /incorrect api key|invalid api key|unauthenticated/.test(message)) return "auth";
  if (status === 402 || /insufficient_quota|credit|spending limit|spend limit|billing|quota.*exceed/.test(message)) return "credits";
  if (/content.?policy|content.?moderation|safety|nsfw|content.?filter/.test(message)) return "policy";
  if ((status === 400 || status === 404) && /model/.test(message) && /not found|not_found|does not exist|unavailable|not available|not.*access|no.*access|unknown|unsupported/.test(message)) return "model";
  if (status === 403) return "auth";
  if (status === 429) return "rate_limit";
  return status >= 500 ? "unavailable" : "request";
}

function filmPrompt(name: string) {
  return `${name || "The homie"} lives for ten seconds in this room. Small natural motion: a glance, a shift, their habit. Camera holds steady. High quality, smooth, no new people, no text.`;
}

function prefixed(provider: VideoProviderId, id: string) {
  return `${provider}_${id}`;
}

export function parseReelRequestId(requestId: string): { provider: VideoProviderId | "legacy"; id: string } | null {
  const match = /^(xai|openrouter|gemini)_(.+)$/.exec(requestId);
  if (match && JOB_ID.test(match[2])) return { provider: match[1] as VideoProviderId, id: match[2] };
  if (JOB_ID.test(requestId)) return { provider: "legacy", id: requestId };
  return null;
}

async function readJson(res: Response): Promise<JsonObject> {
  const value = await res.json().catch(() => null);
  if (Array.isArray(value)) return record(value[0]);
  return record(value);
}

async function request(
  url: string,
  headers: Record<string, string>,
  payload: JsonObject | null,
  timeout: number,
  stage: "film" | "poll",
  provider: VideoProviderId,
): Promise<ProviderResult> {
  try {
    const res = await fetch(url, {
      method: payload ? "POST" : "GET",
      headers: { ...(payload ? { "Content-Type": "application/json" } : {}), ...headers },
      signal: AbortSignal.timeout(timeout),
      body: payload ? JSON.stringify(payload) : undefined,
    });
    const body = await readJson(res);
    if (!res.ok || body.error) return failure(stage, res.status, classify(res.status, body), provider);
    return { ok: true, body };
  } catch (error) {
    const timedOut = error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError");
    return failure(stage, 0, timedOut ? "timeout" : "unavailable", provider);
  }
}

async function materializeImage(image: string): Promise<string | null> {
  if (image.startsWith("data:image/")) return image;
  if (!image.startsWith("https://")) return null;
  try {
    const res = await fetch(image, { signal: AbortSignal.timeout(20_000) });
    if (!res.ok) return null;
    const mime = (res.headers.get("content-type") ?? "image/jpeg").split(";")[0].trim() || "image/jpeg";
    if (!mime.startsWith("image/")) return null;
    const bytes = Buffer.from(await res.arrayBuffer());
    if (bytes.length < 32 || bytes.length > 4_000_000) return null;
    return `data:${mime};base64,${bytes.toString("base64")}`;
  } catch {
    return null;
  }
}

function parseDataUrl(dataUrl: string): { mime: string; data: string } | null {
  const match = /^data:([^;]+);base64,(.+)$/.exec(dataUrl);
  if (!match) return null;
  return { mime: match[1], data: match[2] };
}

export async function requestReelScene(apiKey: string, portrait: string, setting: string): Promise<{ ok: true; url: string } | Failure> {
  const drawn = await drawHomieImage({
    prompt: `Place this exact vinyl-toy character inside their home, same face and outfit, full scene, one character only. Setting: ${setting}. Warm toy-like room, no text, no watermark, no extra people.`,
    reference: portrait,
    kind: "room",
    timeoutMs: 40_000,
    env: {
      ...process.env,
      XAI_API_KEY: apiKey || process.env.XAI_API_KEY,
    },
  });
  if (drawn.ok) return { ok: true, url: drawn.image };
  console.error("[homies/reel]", { stage: "room", status: drawn.reason === "rate_limit" ? 429 : 400, reason: drawn.reason });
  return { ok: false, error: drawn.error, reason: drawn.reason, status: drawn.reason === "rate_limit" ? 429 : 400 };
}

async function startXaiVideo(key: string, image: string, name: string): Promise<ReelVideoStart> {
  for (const [index, model] of XAI_VIDEO_MODELS.entries()) {
    const result = await request(
      "https://api.x.ai/v1/videos/generations",
      { Authorization: `Bearer ${key}` },
      {
        model,
        duration: 10,
        resolution: "480p",
        image: { url: image },
        prompt: filmPrompt(name),
      },
      30_000,
      "film",
      "xai",
    );
    if (!result.ok) {
      if (result.reason === "model" && index < XAI_VIDEO_MODELS.length - 1) continue;
      return result;
    }
    const id = result.body.request_id ?? result.body.id;
    if (typeof id !== "string" || !JOB_ID.test(id)) return failure("film", 200, "response", "xai");
    return { ok: true, requestId: prefixed("xai", id), provider: "xai" };
  }
  return failure("film", 404, "model", "xai");
}

async function startOpenRouterVideo(key: string, image: string, name: string): Promise<ReelVideoStart> {
  const frame = (await materializeImage(image)) ?? image;
  for (const [index, model] of OPENROUTER_VIDEO_MODELS.entries()) {
    const result = await request(
      `${OPENROUTER_ORIGIN}/api/v1/videos`,
      { Authorization: `Bearer ${key}` },
      {
        model: model.id,
        prompt: filmPrompt(name),
        duration: model.duration,
        resolution: model.resolution,
        generate_audio: false,
        frame_images: [{ type: "image_url", image_url: { url: frame }, frame_type: "first_frame" }],
      },
      30_000,
      "film",
      "openrouter",
    );
    if (!result.ok) {
      if ((result.reason === "model" || result.reason === "request") && index < OPENROUTER_VIDEO_MODELS.length - 1) continue;
      return result;
    }
    const id = result.body.id;
    if (typeof id !== "string" || !JOB_ID.test(id)) return failure("film", 200, "response", "openrouter");
    return { ok: true, requestId: prefixed("openrouter", id), provider: "openrouter" };
  }
  return failure("film", 404, "model", "openrouter");
}

async function startGeminiVideo(key: string, image: string, name: string): Promise<ReelVideoStart> {
  const frame = await materializeImage(image);
  const parsed = frame ? parseDataUrl(frame) : null;
  if (!parsed) return failure("film", 0, "request", "gemini");
  const result = await request(
    "https://generativelanguage.googleapis.com/v1beta/interactions",
    { "x-goog-api-key": key },
    {
      model: "gemini-omni-1.2-flash",
      background: true,
      store: true,
      input: [
        { type: "image", mime_type: parsed.mime, data: parsed.data },
        { type: "text", text: `Animate this exact character in their room. ${filmPrompt(name)}` },
      ],
      generation_config: { video_config: { task: "image_to_video" } },
      response_format: { type: "video", duration: "10s", resolution: "360p" },
    },
    30_000,
    "film",
    "gemini",
  );
  if (!result.ok) return result;
  const id = result.body.id;
  if (typeof id !== "string" || !JOB_ID.test(id)) return failure("film", 200, "response", "gemini");
  if (result.body.status === "completed") {
    return { ok: true, requestId: prefixed("gemini", id), provider: "gemini" };
  }
  return { ok: true, requestId: prefixed("gemini", id), provider: "gemini" };
}

export async function requestReelVideo(apiKey: string, image: string, name: string): Promise<ReelVideoStart> {
  const env = {
    ...process.env,
    XAI_API_KEY: apiKey || process.env.XAI_API_KEY,
  };
  const providers = videoProviders(env);
  if (providers.length === 0) return failure("film", 0, "auth");

  let last: Failure | null = null;
  for (const provider of providers) {
    const started =
      provider.id === "xai"
        ? await startXaiVideo(provider.key, image, name)
        : provider.id === "openrouter"
          ? await startOpenRouterVideo(provider.key, image, name)
          : await startGeminiVideo(provider.key, image, name);
    if (started.ok) return started;
    last = started;
    if (started.reason === "policy" || started.reason === "request") return started;
  }
  return last ?? failure("film", 0, "unavailable");
}

async function downloadBytes(url: string, headers: Record<string, string> = {}): Promise<Buffer | null> {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const res = await fetch(url, { headers, signal: AbortSignal.timeout(30_000), redirect: "follow" });
      if (!res.ok) continue;
      const bytes = Buffer.from(await res.arrayBuffer());
      if (bytes.length < 1000 || bytes.length > 8_000_000) return null;
      return bytes;
    } catch {
      /* retry once */
    }
  }
  return null;
}

export function isTransientReelFailure(reason: FailureReason) {
  return reason === "timeout" || reason === "unavailable" || reason === "rate_limit";
}

function geminiVideoFrom(body: JsonObject): { data?: string; uri?: string } | null {
  const output = record(body.output_video);
  if (typeof output.data === "string" && output.data.length > 0) return { data: output.data };
  if (typeof output.uri === "string") return { uri: output.uri };
  const steps = Array.isArray(body.steps) ? body.steps : [];
  for (const step of steps) {
    const content = Array.isArray(record(step).content) ? (record(step).content as unknown[]) : [];
    for (const block of content) {
      const item = record(block);
      if (item.type === "video" && typeof item.data === "string" && item.data.length > 0) return { data: item.data };
      if (item.type === "video" && typeof item.uri === "string") return { uri: item.uri };
    }
  }
  return null;
}

async function pollXai(key: string, id: string): Promise<ReelVideoPoll> {
  const result = await request(`https://api.x.ai/v1/videos/${id}`, { Authorization: `Bearer ${key}` }, null, 20_000, "poll", "xai");
  if (!result.ok) return result;
  const status = String(result.body.status ?? "").toLowerCase();
  if (status === "failed" || status === "expired") return failure("poll", 200, "response", "xai");
  const url = record(result.body.video).url;
  if (status !== "done" || typeof url !== "string") return { ok: true, status: "pending" };
  const bytes = await downloadBytes(url);
  if (!bytes) return { ok: true, status: "pending" };
  return { ok: true, status: "done", bytes, mime: "video/mp4" };
}

async function pollOpenRouter(key: string, id: string): Promise<ReelVideoPoll> {
  const result = await request(
    `${OPENROUTER_ORIGIN}/api/v1/videos/${id}`,
    { Authorization: `Bearer ${key}` },
    null,
    20_000,
    "poll",
    "openrouter",
  );
  if (!result.ok) return result;
  const status = String(result.body.status ?? "").toLowerCase();
  if (status === "failed" || status === "cancelled" || status === "expired") return failure("poll", 200, "response", "openrouter");
  if (status !== "completed") return { ok: true, status: "pending" };
  const unsigned = Array.isArray(result.body.unsigned_urls) ? result.body.unsigned_urls : [];
  const contentUrl =
    (typeof unsigned[0] === "string" && unsigned[0].startsWith(`${OPENROUTER_ORIGIN}/api/v1/videos/`)
      ? unsigned[0]
      : `${OPENROUTER_ORIGIN}/api/v1/videos/${id}/content`);
  const bytes = await downloadBytes(contentUrl, { Authorization: `Bearer ${key}` });
  if (!bytes) return { ok: true, status: "pending" };
  return { ok: true, status: "done", bytes, mime: "video/mp4" };
}

async function pollGemini(key: string, id: string): Promise<ReelVideoPoll> {
  const result = await request(
    `https://generativelanguage.googleapis.com/v1beta/interactions/${id}`,
    { "x-goog-api-key": key },
    null,
    20_000,
    "poll",
    "gemini",
  );
  if (!result.ok) return result;
  const status = String(result.body.status ?? "").toLowerCase();
  if (status === "failed" || status === "cancelled") return failure("poll", 200, "response", "gemini");
  if (status !== "completed") return { ok: true, status: "pending" };
  const video = geminiVideoFrom(result.body);
  if (video?.data) {
    const bytes = Buffer.from(video.data, "base64");
    if (bytes.length < 1000 || bytes.length > 8_000_000) return failure("download", 200, "response", "gemini");
    return { ok: true, status: "done", bytes, mime: "video/mp4" };
  }
  if (video?.uri) {
    const bytes = await downloadBytes(video.uri, { "x-goog-api-key": key });
    if (!bytes) return { ok: true, status: "pending" };
    return { ok: true, status: "done", bytes, mime: "video/mp4" };
  }
  return failure("poll", 200, "response", "gemini");
}

export async function pollReelVideo(requestId: string, env: NodeJS.ProcessEnv = process.env): Promise<ReelVideoPoll> {
  const parsed = parseReelRequestId(requestId);
  if (!parsed) return failure("poll", 0, "request");
  if (parsed.provider === "openrouter" || (parsed.provider === "legacy" && !xaiVideoKey(env) && openRouterVideoKey(env))) {
    const key = openRouterVideoKey(env);
    if (!key) return failure("poll", 0, "auth", "openrouter");
    return pollOpenRouter(key, parsed.id);
  }
  if (parsed.provider === "gemini") {
    const key = geminiVideoKey(env);
    if (!key) return failure("poll", 0, "auth", "gemini");
    return pollGemini(key, parsed.id);
  }
  const key = xaiVideoKey(env);
  if (!key) return failure("poll", 0, "auth", "xai");
  return pollXai(key, parsed.id);
}
