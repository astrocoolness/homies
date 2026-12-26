// The AI adapter, with the network replaced: free first, never paid by accident.
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, beforeEach, test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "vite";

const root = fileURLToPath(new URL("..", import.meta.url));
const KEYS = ["CLOUDFLARE_ACCOUNT_ID", "CLOUDFLARE_AI_TOKEN", "OPENROUTER_API_KEY", "XAI_API_KEY", "HOMIES_PAID_AI", "R2_ACCOUNT_ID"];
const JPEG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(64)]).toString("base64");
const realFetch = globalThis.fetch;
const realError = console.error;
let ai;
let out;
let calls;

before(async () => {
  out = mkdtempSync(join(tmpdir(), "homies-ai-"));
  await build({ root, configFile: false, logLevel: "error", build: { ssr: join(root, "src/game/ai.server.ts"), outDir: out, rollupOptions: { output: { entryFileNames: "ai.mjs" } } } });
  ai = await import(pathToFileURL(join(out, "ai.mjs")).href);
});
after(() => {
  globalThis.fetch = realFetch;
  console.error = realError;
  rmSync(out, { recursive: true, force: true });
});
beforeEach(() => {
  for (const key of KEYS) delete process.env[key];
  calls = [];
  console.error = () => {};
});

function answer(...responses) {
  globalThis.fetch = async (url, init) => {
    calls.push({ url: String(url), init });
    const next = responses.shift();
    if (next instanceof Error) throw next;
    return Response.json(next.body, { status: next.status ?? 200 });
  };
}
function cloudflare() {
  process.env.CLOUDFLARE_ACCOUNT_ID = "acct";
  process.env.CLOUDFLARE_AI_TOKEN = "tok";
}

test("a photo is sent to FLUX.2 klein as input_image_0, multipart, with no hand-set content type", async () => {
  cloudflare();
  answer({ body: { result: { image: JPEG } } });
  const res = await ai.drawImage({ prompt: "toy", reference: `data:image/jpeg;base64,${JPEG}` });
  assert.equal(res.ok, true);
  assert.match(res.image, /^data:image\/jpeg;base64,/);
  assert.equal(calls[0].url, "https://api.cloudflare.com/client/v4/accounts/acct/ai/run/@cf/black-forest-labs/flux-2-klein-4b");
  assert.ok(calls[0].init.body.get("input_image_0").size > 0);
  assert.equal(calls[0].init.headers["Content-Type"], undefined);
});

test("out of free quota: says so, and does not touch the paid key", async () => {
  cloudflare();
  process.env.XAI_API_KEY = "xai-secret";
  answer({ status: 429, body: { errors: [{ message: "you have used up your daily free allocation of 10,000 neurons" }] } });
  const res = await ai.drawImage({ prompt: "toy" });
  assert.equal(res.ok, false);
  assert.match(res.error, /tomorrow/);
  assert.equal(calls.length, 1);
});

test("paid images only with the switch on, and a photo is always edited, never replaced", async () => {
  process.env.XAI_API_KEY = "xai-secret";
  answer({ body: { data: [{ b64_json: JPEG }] } });
  assert.equal((await ai.drawImage({ prompt: "toy" })).ok, false);
  assert.equal(calls.length, 0);
  process.env.HOMIES_PAID_AI = "on";
  assert.equal((await ai.drawImage({ prompt: "toy", reference: `data:image/jpeg;base64,${JPEG}` })).ok, true);
  assert.match(calls[0].url, /images\/edits$/);
});

test("text tries OpenRouter's free models, then Workers AI, then gives up quietly", async () => {
  cloudflare();
  process.env.OPENROUTER_API_KEY = "or";
  answer({ status: 429, body: {} }, { body: { choices: [{ message: { content: 'Sure: {"a":1}' } }] } });
  assert.deepEqual(await ai.writeJson({ system: "s", user: "u", maxTokens: 5 }), { a: 1 });
  const sent = JSON.parse(calls[0].init.body);
  for (const model of sent.models) assert.match(model, /:free$|^openrouter\/free$/);
  assert.match(calls[1].url, /api\.cloudflare\.com/);
  answer(new Error("down"), new Error("down"));
  assert.equal(await ai.writeText({ system: "s", user: "u", maxTokens: 5 }), null);
});

test("a service that returns something other than a picture is caught", async () => {
  cloudflare();
  answer({ body: { result: { image: Buffer.from("<html>nope, not today, thanks</html>").toString("base64") } } });
  assert.equal((await ai.drawImage({ prompt: "toy" })).ok, false);
});
