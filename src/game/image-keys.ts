/** Server-side key routing for Homies image generation. Never log key values. */

export type ImageProviderId = "gemini" | "xai" | "openai";

export type ImageProvider = {
  id: ImageProviderId;
  key: string;
};

export type ImageEnv = {
  GEMINI_API_KEY?: string;
  XAI_API_KEY?: string;
  OPENROUTER_API_KEY?: string;
  OPENAI_API_KEY?: string;
};

export function trimKey(value: string | undefined): string {
  return value?.trim() ?? "";
}

export function isOpenRouterKey(key: string): boolean {
  return trimKey(key).startsWith("sk-or-");
}

export function isOpenAiKey(key: string): boolean {
  const trimmed = trimKey(key);
  return trimmed.startsWith("sk-") && !trimmed.startsWith("sk-or-");
}

/**
 * Live Homies only stores GEMINI_API_KEY and XAI_API_KEY. Optional OpenAI keys
 * are used when present. An OpenRouter key stored as XAI_API_KEY is never sent
 * to api.x.ai, and it is not used for paid OpenRouter image models.
 */
export function imageProviders(env: ImageEnv = process.env): ImageProvider[] {
  const providers: ImageProvider[] = [];
  const seen = new Set<string>();

  const add = (id: ImageProviderId, raw: string | undefined) => {
    const key = trimKey(raw);
    if (!key || seen.has(`${id}:${key}`)) return;
    seen.add(`${id}:${key}`);
    providers.push({ id, key });
  };

  add("gemini", env.GEMINI_API_KEY);

  const xai = trimKey(env.XAI_API_KEY);
  if (xai && isOpenAiKey(xai)) add("openai", xai);
  else if (xai && !isOpenRouterKey(xai)) add("xai", xai);

  add("openai", env.OPENAI_API_KEY);

  return providers;
}

export function hasImageProvider(env: ImageEnv = process.env): boolean {
  return imageProviders(env).length > 0;
}

export function xaiVideoKey(env: ImageEnv = process.env): string {
  const key = trimKey(env.XAI_API_KEY);
  if (!key || isOpenRouterKey(key) || isOpenAiKey(key)) return "";
  return key;
}

export function geminiVideoKey(env: ImageEnv = process.env): string {
  return trimKey(env.GEMINI_API_KEY);
}

export type VideoProviderId = "xai" | "gemini";

export type VideoProvider = {
  id: VideoProviderId;
  key: string;
};

/** Video uses stored xAI and Gemini keys. OpenRouter video models are paid. */
export function videoProviders(env: ImageEnv = process.env): VideoProvider[] {
  const providers: VideoProvider[] = [];
  const xai = xaiVideoKey(env);
  if (xai) providers.push({ id: "xai", key: xai });
  const gemini = geminiVideoKey(env);
  if (gemini) providers.push({ id: "gemini", key: gemini });
  return providers;
}
