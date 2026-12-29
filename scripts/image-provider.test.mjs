import assert from "node:assert/strict";
import { afterEach, beforeEach, mock, test } from "node:test";
import { imageProviders, xaiVideoKey } from "../src/game/image-keys.ts";
import { drawHomieImage, resetImageProviderState } from "../src/game/image-provider.ts";
import { resetImageQuota, takeImageQuota } from "../src/game/image-guard.server.ts";

beforeEach(() => {
  mock.method(console, "error", () => {});
  resetImageProviderState();
  resetImageQuota();
});
afterEach(() => mock.restoreAll());

function provider(responses) {
  const calls = [];
  mock.method(globalThis, "fetch", async (url, init) => {
    calls.push({
      url: String(url),
      headers: init?.headers ?? {},
      body: init?.body && typeof init.body === "string" ? JSON.parse(init.body) : init?.body,
    });
    const response = responses.shift();
    assert.ok(response, `unexpected additional provider call to ${url}`);
    if (response instanceof Error) throw response;
    return new Response(JSON.stringify(response.body), { status: response.status ?? 200 });
  });
  return calls;
}

test("live Homies keys select Gemini first, then xAI", () => {
  assert.deepEqual(
    imageProviders({ GEMINI_API_KEY: " gemini-key ", XAI_API_KEY: "xai-key" }).map((item) => item.id),
    ["gemini", "xai"],
  );
});

test("an OpenRouter key stored as XAI_API_KEY is not sent to api.x.ai or paid OpenRouter images", () => {
  assert.deepEqual(
    imageProviders({ XAI_API_KEY: "sk-or-test" }).map((item) => item.id),
    [],
  );
  assert.equal(xaiVideoKey({ XAI_API_KEY: "sk-or-test" }), "");
});

test("optional OpenAI keys are used when present, and OpenRouter keys are not image providers", () => {
  assert.deepEqual(
    imageProviders({
      GEMINI_API_KEY: "gemini-key",
      XAI_API_KEY: "xai-key",
      OPENROUTER_API_KEY: "sk-or-extra",
      OPENAI_API_KEY: "sk-openai",
    }).map((item) => item.id),
    ["gemini", "xai", "openai"],
  );
});

test("Gemini success never calls the fallback providers", async () => {
  const calls = provider([
    {
      body: {
        steps: [{ type: "model_output", content: [{ type: "image", data: "abc", mime_type: "image/png" }] }],
      },
    },
  ]);
  const result = await drawHomieImage({
    prompt: "a toy",
    reference: "data:image/png;base64,portrait",
    kind: "room",
    env: { GEMINI_API_KEY: "gemini-key", XAI_API_KEY: "xai-key" },
  });
  assert.equal(result.ok, true);
  assert.equal(result.image, "data:image/png;base64,abc");
  assert.equal(calls.length, 1);
  assert.match(calls[0].url, /generativelanguage\.googleapis\.com\/v1beta\/interactions/);
  assert.equal(calls[0].headers["x-goog-api-key"], "gemini-key");
});

test("Gemini 429 falls back to xAI once and does not retry Gemini", async () => {
  const calls = provider([
    { status: 429, body: { error: { message: "Resource exhausted", status: "RESOURCE_EXHAUSTED" } } },
    { body: { data: [{ b64_json: "room", mime_type: "image/jpeg" }] } },
  ]);
  const result = await drawHomieImage({
    prompt: "a room",
    reference: "data:image/jpeg;base64,portrait",
    kind: "room",
    env: { GEMINI_API_KEY: "gemini-key", XAI_API_KEY: "xai-key" },
  });
  assert.deepEqual(result, { ok: true, image: "data:image/jpeg;base64,room", provider: "xai" });
  assert.equal(calls.length, 2);
  assert.match(calls[1].url, /api\.x\.ai\/v1\/images\/edits/);
  assert.equal(calls[1].body.image.url, "data:image/jpeg;base64,portrait");
});

test("a 400 from xAI is not retried with the same provider", async () => {
  const calls = provider([{ status: 400, body: { error: { code: "invalid_image", message: "invalid portrait" } } }]);
  const result = await drawHomieImage({
    prompt: "a room",
    reference: "data:image/jpeg;base64,portrait",
    kind: "room",
    env: { XAI_API_KEY: "xai-key" },
  });
  assert.equal(result.ok, false);
  assert.equal(result.reason, "request");
  assert.equal(calls.length, 1);
  assert.match(result.error, /room scene|didn't come through|Try/i);
});

test("xAI incorrect API key is treated as auth, not a bad portrait", async () => {
  const calls = provider([
    { status: 400, body: { code: "invalid-argument", error: "Incorrect API key provided. You can obtain an API key from https://console.x.ai." } },
  ]);
  const result = await drawHomieImage({
    prompt: "a toy",
    kind: "portrait",
    env: { XAI_API_KEY: "xai-bad" },
  });
  assert.equal(result.reason, "auth");
  assert.equal(calls.length, 1);
  assert.match(result.error, /authenticate|keys/i);
  assert.doesNotMatch(JSON.stringify(result), /xai-bad|console\.x\.ai/);
});

test("only a missing model tries the compatible xAI model once", async () => {
  const calls = provider([
    { status: 404, body: { error: { code: "model_not_found", message: "The model does not exist" } } },
    { body: { data: [{ b64_json: "ok" }] } },
  ]);
  const result = await drawHomieImage({
    prompt: "a toy",
    kind: "portrait",
    env: { XAI_API_KEY: "xai-key" },
  });
  assert.equal(result.ok, true);
  assert.deepEqual(calls.map((call) => call.body.model), ["grok-imagine-image-2.0", "grok-imagine-image"]);
});

test("an OpenRouter-only key does not call paid OpenRouter image models", async () => {
  const calls = provider([]);
  const result = await drawHomieImage({
    prompt: "a room",
    reference: "data:image/png;base64,portrait",
    kind: "room",
    env: { XAI_API_KEY: "sk-or-test", OPENROUTER_API_KEY: "sk-or-extra" },
  });
  assert.equal(result.ok, false);
  assert.equal(result.reason, "auth");
  assert.equal(calls.length, 0);
});

test("Gemini 429 does not fall through to a paid OpenRouter image model", async () => {
  const calls = provider([{ status: 429, body: { error: { message: "Resource exhausted", status: "RESOURCE_EXHAUSTED" } } }]);
  const result = await drawHomieImage({
    prompt: "a room",
    reference: "data:image/jpeg;base64,portrait",
    kind: "room",
    env: { GEMINI_API_KEY: "gemini-key", XAI_API_KEY: "sk-or-test" },
  });
  assert.equal(result.ok, false);
  assert.equal(result.reason, "rate_limit");
  assert.equal(calls.length, 1);
  assert.match(calls[0].url, /generativelanguage\.googleapis\.com/);
  assert.doesNotMatch(JSON.stringify(calls), /openrouter\.ai/);
});

test("when every provider fails the user gets a clear error", async () => {
  const calls = provider([
    { status: 429, body: { error: { message: "slow down" } } },
    { status: 400, body: { code: "invalid-argument", error: "Incorrect API key provided." } },
  ]);
  const result = await drawHomieImage({
    prompt: "a room",
    reference: "data:image/png;base64,portrait",
    kind: "room",
    env: { GEMINI_API_KEY: "gemini-key", XAI_API_KEY: "xai-key" },
  });
  assert.equal(result.ok, false);
  assert.equal(calls.length, 2);
  assert.match(result.error, /authenticate|busy|keys/i);
  assert.doesNotMatch(result.error, /gemini-key|xai-key/);
});

test("image quota blocks a visitor after the short-window cap", () => {
  for (let i = 0; i < 6; i += 1) assert.equal(takeImageQuota("1.1.1.1", 1_000 + i), true);
  assert.equal(takeImageQuota("1.1.1.1", 1_100), false);
  assert.equal(takeImageQuota("2.2.2.2", 1_100), true);
});
