import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { PNG } from "pngjs";
import { videoProviders, xaiVideoKey } from "../src/game/image-keys.ts";
import { LOOP_NOTE, animateStillLoop, gifDurationMs, loopFrameCount } from "../src/game/reel-loop.ts";
import { encode as encodeWebp } from "@stacksjs/ts-webp";
import { isTransientReelFailure, parseReelRequestId, pollReelVideo } from "../src/game/reel-provider.ts";

const reel = readFileSync(new URL("../src/game/reel.ts", import.meta.url), "utf8");
const home = readFileSync(new URL("../src/components/homies/CustomHome.tsx", import.meta.url), "utf8");

function samplePng() {
  const png = new PNG({ width: 48, height: 36 });
  for (let y = 0; y < png.height; y += 1) {
    for (let x = 0; x < png.width; x += 1) {
      const i = (y * png.width + x) * 4;
      png.data[i] = 40 + x * 3;
      png.data[i + 1] = 80 + y * 4;
      png.data[i + 2] = 140;
      png.data[i + 3] = 255;
    }
  }
  return `data:image/png;base64,${PNG.sync.write(png).toString("base64")}`;
}

test("filming no longer dead-ends when the stored key is not a direct xAI key", () => {
  const start = reel.slice(reel.indexOf("export const startReel"));
  assert.doesNotMatch(start, /filming the loop needs the xAI key/);
  assert.match(start, /requestReelVideo/);
  assert.match(start, /fallbackLoop/);
  assert.match(start, /PORTRAIT_LOOP_NOTE/);
  assert.match(reel, /pollReelVideo/);
  assert.doesNotMatch(reel, /execFile/);
  assert.doesNotMatch(reel, /"ffmpeg"/);
  assert.match(reel, /allowImageRequest/);
  assert.match(reel, /fallback: row.fallback === true/);
  assert.match(reel, /needs_fallback/);
  assert.match(reel, /allowReelFallback/);
  assert.doesNotMatch(reel, /materializePortrait/);
  assert.match(home, /filmPortrait/);
  assert.match(home, /pullReel\(\{ data: \{ requestId: started.requestId \} \}\)/);
  assert.doesNotMatch(home, /src.startsWith\("https:\/\/"\)\) return src/);
});

test("OpenRouter keys stored as XAI_API_KEY are not video providers", () => {
  assert.equal(xaiVideoKey({ XAI_API_KEY: "sk-or-live" }), "");
  assert.deepEqual(
    videoProviders({ GEMINI_API_KEY: "gemini-key", XAI_API_KEY: "sk-or-live" }).map((item) => item.id),
    ["gemini"],
  );
  assert.deepEqual(
    videoProviders({ XAI_API_KEY: "xai-real" }).map((item) => item.id),
    ["xai"],
  );
  assert.deepEqual(videoProviders({ XAI_API_KEY: "sk-or-live", OPENROUTER_API_KEY: "sk-or-extra" }).map((item) => item.id), []);
});

test("a still of the same Homie becomes a looping GIF of about ten seconds", async () => {
  const loop = await animateStillLoop(samplePng());
  assert.ok(loop);
  assert.equal(loop.mime, "image/gif");
  assert.equal(loop.bytes.subarray(0, 6).toString("ascii"), "GIF89a");
  assert.ok(loopFrameCount() >= 60);
  assert.ok(loop.durationMs >= 9_000 && loop.durationMs <= 11_000);
  assert.equal(gifDurationMs(loop.bytes), loop.durationMs);
  assert.ok(loop.bytes.length < 2_200_000);
});

test("fallback copy is honest about what was produced", () => {
  assert.match(LOOP_NOTE, /Animated from their room scene/);
  assert.match(home, /featured\?\.note/);
  assert.match(home, /started\.status === "done"/);
  assert.match(home, /video\/mp4|image\/gif|application\/x-homie-frames/);
});

test("saved GIF, MP4 and flipbook reels stay playable", () => {
  assert.match(home, /featured\?\.mime\.startsWith\("video\/"\)/);
  assert.match(home, /image\/gif|includes\("gif"\)/);
  assert.match(home, /application\/x-homie-frames/);
  assert.match(home, /<video/);
});

test("a WebP room still becomes the same looping GIF fallback", async () => {
  const png = PNG.sync.read(Buffer.from(samplePng().split(",")[1], "base64"));
  const webp = encodeWebp({ data: png.data, width: png.width, height: png.height });
  const loop = await animateStillLoop(`data:image/webp;base64,${Buffer.from(webp).toString("base64")}`);
  assert.ok(loop);
  assert.equal(loop.bytes.subarray(0, 6).toString("ascii"), "GIF89a");
  assert.ok(loop.durationMs >= 9_000 && loop.durationMs <= 11_000);
});

test("transient poll failures are classified separately from terminal ones", () => {
  assert.equal(isTransientReelFailure("timeout"), true);
  assert.equal(isTransientReelFailure("unavailable"), true);
  assert.equal(isTransientReelFailure("rate_limit"), true);
  assert.equal(isTransientReelFailure("response"), false);
  assert.match(reel, /isTransientReelFailure/);
  assert.match(home, /fallback: true/);
});

test("a tiny file that claims huge dimensions is rejected before decode", async () => {
  const png = Buffer.alloc(24);
  png[0] = 0x89;
  png[1] = 0x50;
  png[2] = 0x4e;
  png[3] = 0x47;
  png.writeUInt32BE(8000, 16);
  png.writeUInt32BE(8000, 20);
  const loop = await animateStillLoop(`data:image/png;base64,${png.toString("base64")}`);
  assert.equal(loop, null);
});

test("fallback encodes are quota-limited separately from image generation", async () => {
  const { resetFallbackQuota, takeFallbackQuota } = await import("../src/game/image-guard.server.ts");
  resetFallbackQuota();
  for (let i = 0; i < 4; i += 1) assert.equal(takeFallbackQuota("9.9.9.9", 2_000 + i), true);
  assert.equal(takeFallbackQuota("9.9.9.9", 2_100), false);
  assert.equal(takeFallbackQuota("8.8.8.8", 2_100), true);
});

test("prefixed reel jobs poll the matching provider, and retired OpenRouter jobs are not polled", async () => {
  assert.deepEqual(parseReelRequestId("openrouter_jobOpenRouter01"), { provider: "retired", id: "jobOpenRouter01" });
  assert.deepEqual(parseReelRequestId("xai_request-12345678"), { provider: "xai", id: "request-12345678" });
  const calls = [];
  const original = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    calls.push({ url: String(url), headers: init?.headers ?? {} });
    return new Response(JSON.stringify({ status: "pending" }), { status: 200 });
  };
  try {
    const retired = await pollReelVideo("openrouter_jobOpenRouter01", { XAI_API_KEY: "sk-or-live" });
    assert.equal(retired.ok, false);
    assert.equal(calls.length, 0);
    const pending = await pollReelVideo("xai_request-12345678", { XAI_API_KEY: "xai-live" });
    assert.deepEqual(pending, { ok: true, status: "pending" });
    assert.equal(calls[0].url, "https://api.x.ai/v1/videos/request-12345678");
  } finally {
    globalThis.fetch = original;
  }
});
