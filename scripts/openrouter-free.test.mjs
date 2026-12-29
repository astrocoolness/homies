import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import {
  OPENROUTER_FREE_CHAT_MODEL,
  assertFreeOpenRouterRequest,
  chatModel,
  chatRequestBody,
  chatUrl,
  isFreeOpenRouterModel,
} from "../src/game/provider.ts";

const SRC = new URL("../src", import.meta.url);

function walk(dir) {
  const files = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...walk(path));
    else if (/\.(ts|tsx|mjs|js)$/.test(entry.name)) files.push(path);
  }
  return files;
}

test("OpenRouter chat uses a free model and xAI chat stays on grok", () => {
  assert.equal(chatUrl("sk-or-test"), "https://openrouter.ai/api/v1/chat/completions");
  assert.equal(chatModel("sk-or-test"), OPENROUTER_FREE_CHAT_MODEL);
  assert.equal(isFreeOpenRouterModel(OPENROUTER_FREE_CHAT_MODEL), true);
  assert.equal(chatUrl("xai-key"), "https://api.x.ai/v1/chat/completions");
  assert.equal(chatModel("xai-key"), "grok-4.5");
});

test("the free-model guard allows only free OpenRouter chat requests", () => {
  assert.doesNotThrow(() =>
    assertFreeOpenRouterRequest("https://openrouter.ai/api/v1/chat/completions", {
      model: "google/gemma-4-31b-it:free",
    }),
  );
  assert.doesNotThrow(() =>
    assertFreeOpenRouterRequest("https://openrouter.ai/api/v1/chat/completions", {
      model: "openrouter/free",
    }),
  );
  assert.throws(
    () =>
      assertFreeOpenRouterRequest("https://openrouter.ai/api/v1/chat/completions", {
        model: "x-ai/grok-4.5",
      }),
    /free model/,
  );
  assert.throws(
    () =>
      assertFreeOpenRouterRequest("https://openrouter.ai/api/v1/chat/completions", {
        model: "google/gemma-4-31b-it:free",
        models: ["google/gemma-4-31b-it:free", "openai/gpt-4o"],
      }),
    /free model/,
  );
  assert.throws(
    () =>
      assertFreeOpenRouterRequest("https://openrouter.ai/api/v1/images", {
        model: "google/gemma-4-31b-it:free",
      }),
    /free chat model/,
  );
  assert.throws(
    () =>
      assertFreeOpenRouterRequest("https://openrouter.ai/api/v1/videos", {
        model: "x-ai/grok-imagine-video",
      }),
    /free chat model/,
  );
  assert.throws(
    () =>
      assertFreeOpenRouterRequest("https://openrouter.ai/api/v1/chat/completions", {
        model: "google/gemma-4-31b-it:free",
        plugins: [{ id: "web" }],
      }),
    /free model/,
  );
});

test("chat request bodies for OpenRouter keys stay on the free model", () => {
  const body = chatRequestBody("sk-or-test", { temperature: 0.7, max_tokens: 20 });
  assert.equal(body.model, OPENROUTER_FREE_CHAT_MODEL);
  const rewritten = chatRequestBody("sk-or-test", { model: "black-forest-labs/flux.2-max" });
  assert.equal(rewritten.model, OPENROUTER_FREE_CHAT_MODEL);
});

test("source never calls paid OpenRouter image or video endpoints", () => {
  const files = walk(SRC.pathname);
  for (const file of files) {
    const text = readFileSync(file, "utf8");
    assert.doesNotMatch(text, /openrouter\.ai\/api\/v1\/images/);
    assert.doesNotMatch(text, /openrouter\.ai\/api\/v1\/videos/);
    assert.doesNotMatch(text, /black-forest-labs\/flux\.2-max/);
    assert.doesNotMatch(text, /x-ai\/grok-imagine-image/);
    assert.doesNotMatch(text, /x-ai\/grok-imagine-video/);
  }
});
