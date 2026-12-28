export function isOpenRouter(key: string) {
  return key.startsWith("sk-or-");
}

export function chatUrl(key: string) {
  return isOpenRouter(key)
    ? "https://openrouter.ai/api/v1/chat/completions"
    : "https://api.x.ai/v1/chat/completions";
}

/** Free OpenRouter chat model. Image and video models on OpenRouter are paid. */
export const OPENROUTER_FREE_CHAT_MODEL = "google/gemma-4-31b-it:free";

export function chatModel(key: string) {
  return isOpenRouter(key) ? OPENROUTER_FREE_CHAT_MODEL : "grok-4.5";
}

export function isFreeOpenRouterModel(model: unknown): boolean {
  if (typeof model !== "string") return false;
  const id = model.trim();
  return id === "openrouter/free" || id.endsWith(":free");
}

const PAID_OPENROUTER_FIELDS = ["plugins", "web_search_options", "search_parameters"] as const;

/**
 * Owner rule: never spend money on OpenRouter. Any OpenRouter request must
 * target the free chat endpoint and a free model, with no paid add-ons.
 */
export function assertFreeOpenRouterRequest(url: string, payload: unknown) {
  if (!url.includes("openrouter.ai")) return;
  if (url !== "https://openrouter.ai/api/v1/chat/completions") {
    throw new Error("OpenRouter requests may only use a free chat model.");
  }
  const body = payload !== null && typeof payload === "object" && !Array.isArray(payload) ? (payload as Record<string, unknown>) : {};
  const extras = Array.isArray(body.models) ? body.models : [];
  if (!isFreeOpenRouterModel(body.model) || extras.some((model) => !isFreeOpenRouterModel(model))) {
    throw new Error("OpenRouter requests may only use a free model.");
  }
  for (const field of PAID_OPENROUTER_FIELDS) {
    if (body[field] != null) throw new Error("OpenRouter requests may only use a free model.");
  }
}

export function chatRequestBody(key: string, payload: Record<string, unknown>) {
  const body = { ...payload, model: chatModel(key) };
  assertFreeOpenRouterRequest(chatUrl(key), body);
  return body;
}
