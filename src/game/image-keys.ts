/** Server-side key routing for Homies image generation. Never log key values. */

export type ImageProviderId = "gemini" | "xai" | "openrouter" | "openai";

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
 * Live Homies only stores GEMINI_API_KEY and XAI_API_KEY. Optional OpenRouter
 * and OpenAI keys are used when present. An OpenRouter key stored as
 * XAI_API_KEY is routed to OpenRouter instead of api.x.ai.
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
  if (xai && isOpenRouterKey(xai)) add("openrouter", xai);
  else if (xai && isOpenAiKey(xai)) add("openai", xai);
  else if (xai) add("xai", xai);

  add("openrouter", env.OPENROUTER_API_KEY);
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

export function openRouterVideoKey(env: ImageEnv = process.env): string {
  const dedicated = trimKey(env.OPENROUTER_API_KEY);
  if (dedicated) return dedicated;
  const xai = trimKey(env.XAI_API_KEY);
  return isOpenRouterKey(xai) ? xai : "";
}

export function geminiVideoKey(env: ImageEnv = process.env): string {
  return trimKey(env.GEMINI_API_KEY);
}

export type VideoProviderId = "xai" | "openrouter" | "gemini";

export type VideoProvider = {
  id: VideoProviderId;
  key: string;
};

/** Video uses the same stored keys as imaging. OpenRouter keys in XAI_API_KEY count. */
export function videoProviders(env: ImageEnv = process.env): VideoProvider[] {
  const providers: VideoProvider[] = [];
  const xai = xaiVideoKey(env);
  if (xai) providers.push({ id: "xai", key: xai });
  const openrouter = openRouterVideoKey(env);
  if (openrouter) providers.push({ id: "openrouter", key: openrouter });
  const gemini = geminiVideoKey(env);
  if (gemini) providers.push({ id: "gemini", key: gemini });
  return providers;
}
