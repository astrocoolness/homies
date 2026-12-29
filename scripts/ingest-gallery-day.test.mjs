import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { ingestGalleryDay } from "./ingest-gallery-day.mjs";

function writePng(path) {
  const result = spawnSync(
    "ffmpeg",
    ["-y", "-f", "lavfi", "-i", "color=c=orange:s=1024x1024", "-frames:v", "1", path],
    { encoding: "utf8" },
  );
  assert.equal(result.status, 0, result.stderr);
}

test("ingest keeps ready_for_deploy images and writes a newest-first manifest", () => {
  const root = mkdtempSync(join(tmpdir(), "homies-gallery-"));
  const dayDir = join(root, "day");
  const galleryDir = join(root, "gallery");
  const manifestPath = join(galleryDir, "manifest.json");
  const bundledManifestPath = join(root, "bundled.json");
  const rosterPath = join(root, "roster.json");
  mkdirSync(dayDir, { recursive: true });
  writePng(join(dayDir, "tony.png"));
  writePng(join(dayDir, "skip.png"));
  writeFileSync(
    join(dayDir, "manifest.json"),
    JSON.stringify({
      date: "2026-12-28",
      images: [
        { file: "tony.png", homie_id: "tony", homie: "Tony", slug: "tony", deploy_status: "ready_for_deploy" },
        { file: "skip.png", homie_id: "skip", homie: "Skip", slug: "skip", deploy_status: "none" },
      ],
    }),
  );
  writeFileSync(rosterPath, JSON.stringify({ homies: [{ id: "tony", name: "Tony", bio: "Pancakes.", portrait: "/homies/tony-adult.png" }] }));

  const result = ingestGalleryDay({
    date: "2026-12-28",
    from: dayDir,
    galleryDir,
    manifestPath,
    bundledManifestPath,
    rosterPath,
  });

  assert.equal(result.count, 1);
  const catalog = JSON.parse(readFileSync(manifestPath, "utf8"));
  assert.equal(catalog.days[0].date, "2026-12-28");
  assert.equal(catalog.days[0].images.length, 1);
  assert.equal(catalog.days[0].images[0].src, "/gallery/2026-12-28/tony.webp");
  assert.ok(catalog.days[0].images[0].width <= 768);
  const bundled = JSON.parse(readFileSync(bundledManifestPath, "utf8"));
  assert.deepEqual(bundled, catalog);
});
