/**
 * The one place HOMIES talks to AI. Free models only, unless the owner sets
 * HOMIES_PAID_AI=on.
 *
 * Images: FLUX.2 [klein] 4B on Cloudflare Workers AI. It edits a photo or draws
 *         from words. The Workers Free plan stops at its daily allowance
 *         instead of billing.
 * Text:   OpenRouter's free models, then Gemma on Workers AI.
 */
import { sniff } from "./shelf.server";

const IMAGE_MODEL = "@cf/black-forest-labs/flux-2-klein-4b";
const TEXT_MODEL = "@cf/google/gemma-4-26b-a4b-it";
const ROUTER_MODELS = ["google/gemma-4-31b-it:free", "openrouter/free"];

export type ImageResult = { ok: true; image: string } | { ok: false; error: string };

function cloudflare() {
  const account = (process.env.CLOUDFLARE_ACCOUNT_ID ?? process.env.R2_ACCOUNT_ID)?.trim();
  const token = process.env.CLOUDFLARE_AI_TOKEN?.trim();
  return account && token ? { base: `https://api.cloudflare.com/client/v4/accounts/${account}/ai`, token } : null;
}

export function paidAllowed() {
  return process.env.HOMIES_PAID_AI?.trim().toLowerCase() === "on";
}

function explain(status: number, detail: string): string {
  const text = detail.toLowerCase();
  if (status === 401 || status === 403) return "The drawing service didn't accept the app's key. The owner needs to check it.";
  if (status === 429 || /neuron|allocation|quota|limit/.test(text)) return "The drawing service is out for today. It starts again tomorrow.";
  if (/nsfw|safety|moderation|flagged|policy/.test(text)) return "The drawing service didn't like that picture. Try a different one.";
  if (status >= 500) return "The drawing service is having a moment. Try again in a bit.";
  return "The picture didn't come through. Try once more.";
}

export async function drawImage(input: { prompt: string; reference?: string; width?: number; height?: number }): Promise<ImageResult> {
  const cf = cloudflare();
  if (!cf) return paid(input, "Drawing isn't set up yet.");
  const form = new FormData();
  form.set("prompt", input.prompt.slice(0, 1800));
  form.set("width", String(input.width ?? 768));
  form.set("height", String(input.height ?? 768));
  form.set("seed", String(Math.floor(Math.random() * 1_000_000)));
  if (input.reference) {
    const bytes = Buffer.from(input.reference.slice(input.reference.indexOf(",") + 1), "base64");
    const type = sniff(bytes);
    if (!type?.startsWith("image/")) return { ok: false, error: "That photo didn't open. Try a JPG or PNG." };
    form.set("input_image_0", new Blob([new Uint8Array(bytes)], { type }), "reference");
  }
  try {
    const res = await fetch(`${cf.base}/run/${IMAGE_MODEL}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${cf.token}` },
      body: form,
      signal: AbortSignal.timeout(60_000),
    });
    if (!res.ok) {
      const detail = (await res.text().catch(() => "")).slice(0, 400);
      console.error("[homies/ai] image", res.status, detail);
      return paid(input, explain(res.status, detail));
    }
    let bytes: Buffer;
    if (res.headers.get("content-type")?.startsWith("image/")) {
      bytes = Buffer.from(await res.arrayBuffer());
    } else {
      const body = (await res.json()) as { result?: { image?: string }; image?: string };
      bytes = Buffer.from(body.result?.image ?? body.image ?? "", "base64");
    }
    const mime = sniff(bytes);
    if (!mime?.startsWith("image/")) return { ok: false, error: explain(0, "") };
    return { ok: true, image: `data:${mime};base64,${bytes.toString("base64")}` };
  } catch (err) {
    console.error("[homies/ai] image", err instanceof Error ? err.name : "failed");
    return { ok: false, error: "The drawing took too long. Try once more." };
  }
}

/** Off unless HOMIES_PAID_AI=on. With a photo it only ever edits that photo. */
async function paid(input: { prompt: string; reference?: string }, error: string): Promise<ImageResult> {
  const key = process.env.XAI_API_KEY?.trim();
  if (!paidAllowed() || !key) return { ok: false, error };
  try {
    const res = await fetch(`https://api.x.ai/v1/images/${input.reference ? "edits" : "generations"}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      signal: AbortSignal.timeout(70_000),
      body: JSON.stringify({
        model: "grok-imagine-image-2.0",
        prompt: input.prompt,
        response_format: "b64_json",
        ...(input.reference ? { image: { url: input.reference, type: "image_url" } } : { n: 1 }),
      }),
    });
    if (!res.ok) return { ok: false, error };
    const body = (await res.json()) as { data?: { b64_json?: string }[] };
    const bytes = Buffer.from(body.data?.[0]?.b64_json ?? "", "base64");
    const mime = sniff(bytes);
    return mime ? { ok: true, image: `data:${mime};base64,${bytes.toString("base64")}` } : { ok: false, error };
  } catch {
    return { ok: false, error };
  }
}

type TextInput = { system: string; user: string; maxTokens: number; temperature?: number; timeout?: number };

async function complete(url: string, token: string, model: object, input: TextInput): Promise<string | null> {
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(input.timeout ?? 15_000),
      body: JSON.stringify({
        ...model,
        max_tokens: input.maxTokens,
        temperature: input.temperature ?? 0.9,
        messages: [
          { role: "system", content: input.system },
          { role: "user", content: input.user },
        ],
      }),
    });
    if (!res.ok) {
      console.error("[homies/ai] text", res.status);
      return null;
    }
    const body = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    return body.choices?.[0]?.message?.content?.trim() || null;
  } catch {
    return null;
  }
}

/** null means "use your own words": every caller has a written fallback. */
export async function writeText(input: TextInput): Promise<string | null> {
  const router = process.env.OPENROUTER_API_KEY?.trim() ?? (process.env.XAI_API_KEY?.startsWith("sk-or-") ? process.env.XAI_API_KEY.trim() : "");
  if (router) {
    const text = await complete("https://openrouter.ai/api/v1/chat/completions", router, { model: ROUTER_MODELS[0], models: ROUTER_MODELS }, input);
    if (text) return text;
  }
  const cf = cloudflare();
  return cf ? complete(`${cf.base}/v1/chat/completions`, cf.token, { model: TEXT_MODEL }, input) : null;
}

export async function writeJson(input: TextInput): Promise<unknown> {
  const text = await writeText(input);
  if (!text) return null;
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  try {
    return JSON.parse(text.slice(start, end + 1)) as unknown;
  } catch {
    return null;
  }
}

export function aiStatus() {
  return { images: !!cloudflare(), text: !!process.env.OPENROUTER_API_KEY?.trim() || !!cloudflare(), paid: paidAllowed() };
}
