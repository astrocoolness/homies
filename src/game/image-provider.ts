/**
 * Shared Homies image generation. Keys stay on the server. Provider error
 * bodies are classified, never returned to the client or written to logs.
 */
import { imageProviders, type ImageProvider, type ImageProviderId } from "./image-keys.ts";

export type ImageFailureReason =
  | "auth"
  | "credits"
  | "model"
  | "policy"
  | "rate_limit"
  | "request"
  | "unavailable"
  | "timeout"
  | "response"
  | "quota";

export type ImageResult =
  | { ok: true; image: string; provider: ImageProviderId }
  | { ok: false; error: string; reason: ImageFailureReason };

type JsonObject = Record<string, unknown>;

const GEMINI_MODELS = ["gemini-nano-banana-2.1", "gemini-2.5-flash-image"] as const;
const XAI_MODELS = ["grok-imagine-image-2.0", "grok-imagine-image"] as const;
const OPENROUTER_MODELS = ["x-ai/grok-imagine-image-2.0", "google/gemini-nano-banana-2.1"] as const;
const OPENAI_MODELS = ["gpt-image-1"] as const;

const cooldownUntil = new Map<ImageProviderId, number>();

function record(value: unknown): JsonObject {
  return value !== null && typeof value === "object" && !Array.isArray(value) ? (value as JsonObject) : {};
}

function parseDataUrl(dataUrl: string): { mime: string; data: string } | null {
  const match = dataUrl.match(/^data:([^;]+);base64,(.+)$/);
  if (!match) return null;
  return { mime: match[1], data: match[2] };
}

function userMessage(reason: ImageFailureReason, kind: "portrait" | "room"): string {
  const noun = kind === "room" ? "room scene" : "portrait";
  const messages: Record<ImageFailureReason, string> = {
    auth: `The ${noun} service could not authenticate. The app owner needs to check the stored image keys.`,
    credits: `The ${noun} service has no credits or has reached its spending limit.`,
    model: `The ${noun} model is unavailable. The app owner needs to check model access.`,
    policy: `The ${noun} service could not use this picture. Try a different photo or description.`,
    rate_limit: `The ${noun} service is busy. Wait a little before trying again.`,
    request: `The ${noun} didn't come through. Try once more with a different photo or description.`,
    unavailable: `The ${noun} service is temporarily unavailable. Try again later.`,
    timeout: `The ${noun} took too long. Wait a little before trying again.`,
    response: `The ${noun} service returned no usable image. Try again later.`,
    quota: "That's enough drawing for a bit. Wait a few minutes and try again.",
  };
  return messages[reason];
}

function classify(status: number, body: JsonObject): ImageFailureReason {
  const error = record(body.error);
  const message = [
    body.code,
    body.message,
    typeof body.error === "string" ? body.error : "",
    error.code,
    error.message,
    error.status,
    error.reason,
  ]
    .filter((value): value is string => typeof value === "string")
    .join(" ")
    .toLowerCase();

  if (status === 401 || /incorrect api key|invalid api key|api[_ ]key not valid|unauthenticated|api_key_invalid/.test(message)) {
    return "auth";
  }
  if (status === 402 || /insufficient_quota|credit|spending limit|spend limit|billing|quota.*exceed/.test(message)) {
    return "credits";
  }
  if (/content.?policy|content.?moderation|safety|nsfw|content.?filter/.test(message)) return "policy";
  if (
    (status === 400 || status === 404) &&
    /model/.test(message) &&
    /not found|not_found|does not exist|unavailable|not available|not.*access|no.*access|unknown|unsupported/.test(message)
  ) {
    return "model";
  }
  if (status === 403) return "auth";
  if (status === 429 || /rate.?limit|resource.?exhausted|too many requests/.test(message)) return "rate_limit";
  return status >= 500 ? "unavailable" : "request";
}

function logFailure(provider: ImageProviderId, status: number, reason: ImageFailureReason) {
  console.error("[homies/image]", { provider, status, reason });
}

function markCooldown(provider: ImageProviderId, reason: ImageFailureReason) {
  if (reason === "rate_limit" || reason === "credits" || reason === "auth") {
    cooldownUntil.set(provider, Date.now() + (reason === "rate_limit" ? 60_000 : 5 * 60_000));
  }
}

function cooling(provider: ImageProviderId): boolean {
  return (cooldownUntil.get(provider) ?? 0) > Date.now();
}

export function resetImageProviderState() {
  cooldownUntil.clear();
}

async function readJson(res: Response): Promise<JsonObject> {
  const value = await res.json().catch(() => null);
  if (Array.isArray(value)) return record(value[0]);
  return record(value);
}

function extractOpenAiImage(body: JsonObject): string | null {
  const first = record(Array.isArray(body.data) ? body.data[0] : body);
  if (typeof first.b64_json === "string" && first.b64_json.length > 0) {
    const mime = first.mime_type === "image/jpeg" || first.mime_type === "image/webp" ? first.mime_type : "image/png";
    return `data:${mime};base64,${first.b64_json}`;
  }
  if (typeof first.url === "string" && first.url.startsWith("https://")) return first.url;
  return null;
}

async function materialize(image: string): Promise<string | null> {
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

function geminiImageFrom(body: JsonObject): string | null {
  const output = record(body.output_image);
  if (typeof output.data === "string" && output.data.length > 0) {
    const mime = typeof output.mime_type === "string" ? output.mime_type : "image/png";
    return `data:${mime};base64,${output.data}`;
  }
  const steps = Array.isArray(body.steps) ? body.steps : [];
  for (const step of steps) {
    const content = Array.isArray(record(step).content) ? (record(step).content as unknown[]) : [];
    for (const block of content) {
      const item = record(block);
      if (item.type === "image" && typeof item.data === "string" && item.data.length > 0) {
        const mime = typeof item.mime_type === "string" ? item.mime_type : "image/png";
        return `data:${mime};base64,${item.data}`;
      }
    }
  }
  const candidates = Array.isArray(body.candidates) ? body.candidates : [];
  for (const candidate of candidates) {
    const parts = Array.isArray(record(record(candidate).content).parts)
      ? (record(record(candidate).content).parts as unknown[])
      : [];
    for (const part of parts) {
      const inline = record(record(part).inlineData ?? record(part).inline_data);
      if (typeof inline.data === "string" && inline.data.length > 0) {
        const mime = typeof inline.mimeType === "string" ? inline.mimeType : typeof inline.mime_type === "string" ? inline.mime_type : "image/png";
        return `data:${mime};base64,${inline.data}`;
      }
    }
  }
  return null;
}

async function postJson(
  url: string,
  headers: Record<string, string>,
  payload: JsonObject,
  timeout: number,
): Promise<{ ok: true; body: JsonObject } | { ok: false; status: number; reason: ImageFailureReason }> {
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...headers },
      signal: AbortSignal.timeout(timeout),
      body: JSON.stringify(payload),
    });
    const body = await readJson(res);
    if (!res.ok || body.error) return { ok: false, status: res.status, reason: classify(res.status, body) };
    return { ok: true, body };
  } catch (error) {
    const timedOut = error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError");
    return { ok: false, status: 0, reason: timedOut ? "timeout" : "unavailable" };
  }
}

async function drawGemini(key: string, prompt: string, reference: string | undefined, timeout: number): Promise<ImageResult> {
  const parsed = reference ? parseDataUrl(reference) : null;
  if (reference && !parsed) return { ok: false, error: userMessage("request", "portrait"), reason: "request" };

  for (const [index, model] of GEMINI_MODELS.entries()) {
    if (model === "gemini-2.5-flash-image") {
      const parts: JsonObject[] = [{ text: prompt }];
      if (parsed) parts.push({ inline_data: { mime_type: parsed.mime, data: parsed.data } });
      const result = await postJson(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        { "x-goog-api-key": key },
        { contents: [{ parts }], generationConfig: { responseModalities: ["IMAGE"] } },
        timeout,
      );
      if (!result.ok) {
        logFailure("gemini", result.status, result.reason);
        if (result.reason === "model" && index === 0) continue;
        markCooldown("gemini", result.reason);
        return { ok: false, error: userMessage(result.reason, "portrait"), reason: result.reason };
      }
      const image = geminiImageFrom(result.body);
      if (image) return { ok: true, image, provider: "gemini" };
      logFailure("gemini", 200, "response");
      return { ok: false, error: userMessage("response", "portrait"), reason: "response" };
    }

    const input: JsonObject[] = [{ type: "text", text: prompt }];
    if (parsed) input.push({ type: "image", mime_type: parsed.mime, data: parsed.data });
    const result = await postJson(
      "https://generativelanguage.googleapis.com/v1beta/interactions",
      { "x-goog-api-key": key },
      { model, input, response_format: { type: "image" }, store: false },
      timeout,
    );
    if (!result.ok) {
      logFailure("gemini", result.status, result.reason);
      if (result.reason === "model" && index === 0) continue;
      markCooldown("gemini", result.reason);
      return { ok: false, error: userMessage(result.reason, "portrait"), reason: result.reason };
    }
    const image = geminiImageFrom(result.body);
    if (image) return { ok: true, image, provider: "gemini" };
    logFailure("gemini", 200, "response");
    return { ok: false, error: userMessage("response", "portrait"), reason: "response" };
  }
  return { ok: false, error: userMessage("model", "portrait"), reason: "model" };
}

async function drawXai(key: string, prompt: string, reference: string | undefined, timeout: number): Promise<ImageResult> {
  for (const [index, model] of XAI_MODELS.entries()) {
    const payload: JsonObject = { model, prompt, response_format: "b64_json" };
    const path = reference ? "images/edits" : "images/generations";
    if (reference) payload.image = { url: reference, type: "image_url" };
    else payload.n = 1;
    const result = await postJson(
      `https://api.x.ai/v1/${path}`,
      { Authorization: `Bearer ${key}` },
      payload,
      timeout,
    );
    if (!result.ok) {
      logFailure("xai", result.status, result.reason);
      if (result.reason === "model" && index === 0) continue;
      markCooldown("xai", result.reason);
      return { ok: false, error: userMessage(result.reason, reference ? "room" : "portrait"), reason: result.reason };
    }
    const extracted = extractOpenAiImage(result.body);
    const image = extracted ? (await materialize(extracted)) ?? (extracted.startsWith("https://") ? extracted : null) : null;
    if (image) return { ok: true, image, provider: "xai" };
    logFailure("xai", 200, "response");
    return { ok: false, error: userMessage("response", reference ? "room" : "portrait"), reason: "response" };
  }
  return { ok: false, error: userMessage("model", "portrait"), reason: "model" };
}

async function drawOpenRouter(key: string, prompt: string, reference: string | undefined, timeout: number): Promise<ImageResult> {
  for (const [index, model] of OPENROUTER_MODELS.entries()) {
    const payload: JsonObject = { model, prompt, n: 1, response_format: "b64_json" };
    if (reference) payload.input_references = [{ type: "image_url", image_url: { url: reference } }];
    const result = await postJson(
      "https://openrouter.ai/api/v1/images",
      { Authorization: `Bearer ${key}` },
      payload,
      timeout,
    );
    if (!result.ok) {
      logFailure("openrouter", result.status, result.reason);
      if (result.reason === "model" && index === 0) continue;
      markCooldown("openrouter", result.reason);
      return { ok: false, error: userMessage(result.reason, reference ? "room" : "portrait"), reason: result.reason };
    }
    const extracted = extractOpenAiImage(result.body);
    const image = extracted ? (await materialize(extracted)) ?? (extracted.startsWith("https://") ? extracted : null) : null;
    if (image) return { ok: true, image, provider: "openrouter" };
    logFailure("openrouter", 200, "response");
    return { ok: false, error: userMessage("response", reference ? "room" : "portrait"), reason: "response" };
  }
  return { ok: false, error: userMessage("model", "portrait"), reason: "model" };
}

async function drawOpenAi(key: string, prompt: string, reference: string | undefined, timeout: number): Promise<ImageResult> {
  const model = OPENAI_MODELS[0];
  if (reference) {
    const parsed = parseDataUrl(reference);
    if (!parsed) return { ok: false, error: userMessage("request", "portrait"), reason: "request" };
    try {
      const form = new FormData();
      form.set("model", model);
      form.set("prompt", prompt);
      const bytes = Buffer.from(parsed.data, "base64");
      form.set("image", new Blob([new Uint8Array(bytes)], { type: parsed.mime }), "portrait.png");
      const res = await fetch("https://api.openai.com/v1/images/edits", {
        method: "POST",
        headers: { Authorization: `Bearer ${key}` },
        signal: AbortSignal.timeout(timeout),
        body: form,
      });
      const body = await readJson(res);
      if (!res.ok || body.error) {
        const reason = classify(res.status, body);
        logFailure("openai", res.status, reason);
        markCooldown("openai", reason);
        return { ok: false, error: userMessage(reason, "portrait"), reason };
      }
      const extracted = extractOpenAiImage(body);
      const image = extracted ? await materialize(extracted) : null;
      if (image) return { ok: true, image, provider: "openai" };
    } catch (error) {
      const timedOut = error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError");
      const reason = timedOut ? "timeout" : "unavailable";
      logFailure("openai", 0, reason);
      return { ok: false, error: userMessage(reason, "portrait"), reason };
    }
  }

  const result = await postJson(
    "https://api.openai.com/v1/images/generations",
    { Authorization: `Bearer ${key}` },
    { model, prompt, n: 1 },
    timeout,
  );
  if (!result.ok) {
    logFailure("openai", result.status, result.reason);
    markCooldown("openai", result.reason);
    return { ok: false, error: userMessage(result.reason, "portrait"), reason: result.reason };
  }
  const extracted = extractOpenAiImage(result.body);
  const image = extracted ? await materialize(extracted) : null;
  if (image) return { ok: true, image, provider: "openai" };
  logFailure("openai", 200, "response");
  return { ok: false, error: userMessage("response", "portrait"), reason: "response" };
}

async function drawWith(provider: ImageProvider, prompt: string, reference: string | undefined, timeout: number): Promise<ImageResult> {
  if (provider.id === "gemini") return drawGemini(provider.key, prompt, reference, timeout);
  if (provider.id === "xai") return drawXai(provider.key, prompt, reference, timeout);
  if (provider.id === "openrouter") return drawOpenRouter(provider.key, prompt, reference, timeout);
  return drawOpenAi(provider.key, prompt, reference, timeout);
}

function preferReason(current: ImageFailureReason | null, next: ImageFailureReason): ImageFailureReason {
  const rank: ImageFailureReason[] = ["quota", "auth", "credits", "rate_limit", "policy", "timeout", "unavailable", "model", "request", "response"];
  if (!current) return next;
  return rank.indexOf(next) < rank.indexOf(current) ? next : current;
}

export async function drawHomieImage(input: {
  prompt: string;
  reference?: string;
  kind?: "portrait" | "room";
  timeoutMs?: number;
  env?: NodeJS.ProcessEnv;
}): Promise<ImageResult> {
  const kind = input.kind ?? (input.reference ? "room" : "portrait");
  const timeout = input.timeoutMs ?? 50_000;
  const providers = imageProviders(input.env ?? process.env);
  if (providers.length === 0) {
    return { ok: false, error: `The ${kind === "room" ? "room scene" : "portrait"} service isn't available right now.`, reason: "auth" };
  }

  let lastReason: ImageFailureReason | null = null;
  for (const provider of providers) {
    if (cooling(provider.id)) {
      lastReason = preferReason(lastReason, "rate_limit");
      continue;
    }
    const result = await drawWith(provider, input.prompt, input.reference, timeout);
    if (result.ok) return result;
    lastReason = preferReason(lastReason, result.reason);
  }

  const reason = lastReason ?? "response";
  return { ok: false, error: userMessage(reason, kind), reason };
}
