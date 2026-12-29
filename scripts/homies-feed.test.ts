import assert from "node:assert/strict";
import test from "node:test";
import { buildHomiesFeed, corsHeaders, corsOrigin, feedResponse } from "../src/lib/gallery/feed.ts";

test("CORS allows rva.guru and rejects other browser origins", () => {
  assert.equal(corsOrigin("https://rva.guru"), "https://rva.guru");
  assert.equal(corsOrigin("https://www.rva.guru"), "https://www.rva.guru");
  assert.equal(corsOrigin("https://evil.example"), null);
  const allowed = corsHeaders("https://rva.guru");
  assert.equal(allowed.get("Access-Control-Allow-Origin"), "https://rva.guru");
  const denied = corsHeaders("https://evil.example");
  assert.equal(denied.get("Access-Control-Allow-Origin"), null);
});

test("feed matches the Carytown RPG shape", () => {
  const feed = buildHomiesFeed("https://homies1.vercel.app/api/homies");
  assert.deepEqual(Object.keys(feed), ["homies"]);
  const tony = feed.homies.find((homie) => homie.id === "tony");
  assert.ok(tony);
  assert.equal(tony.name, "Tony");
  assert.match(tony.bio, /pancakes/i);
  assert.equal(tony.portrait, "https://homies1.vercel.app/homies/tony-adult.png");
  assert.equal(tony.latestImage, "https://homies1.vercel.app/gallery/2026-12-28/tony.webp");
  const pending = feed.homies.find((homie) => homie.id === "recreated-cathy");
  assert.equal(pending, undefined);
});

test("feed GET sets CORS for rva.guru", async () => {
  const response = feedResponse(
    new Request("https://homies1.vercel.app/api/homies", {
      headers: { Origin: "https://rva.guru" },
    }),
  );
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("Access-Control-Allow-Origin"), "https://rva.guru");
  const body = await response.json();
  assert.ok(Array.isArray(body.homies));
  assert.equal(typeof body.homies[0].portrait, "string");
  assert.ok(body.homies[0].latestImage === null || typeof body.homies[0].latestImage === "string");
});
