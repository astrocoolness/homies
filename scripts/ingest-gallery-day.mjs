#!/usr/bin/env node
/**
 * Add one ready_for_deploy daily batch to the Homies gallery.
 *
 *   node scripts/ingest-gallery-day.mjs --date 2026-12-28 --from /path/to/DailyImages/2026-12-28
 *
 * The source folder is the Drive day folder: manifest.json plus the PNG/JPEG
 * files named in that manifest. Only images flagged ready_for_deploy (or
 * flagged_for_deploy) are copied. Output is web-sized WebP under
 * public/gallery/YYYY-MM-DD/ and an updated public/gallery/manifest.json.
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const GALLERY_DIR = join(ROOT, "public", "gallery");
const MANIFEST_PATH = join(GALLERY_DIR, "manifest.json");
const BUNDLED_MANIFEST_PATH = join(ROOT, "src", "lib", "gallery", "manifest.json");
const ROSTER_PATH = join(ROOT, "src", "lib", "gallery", "roster.json");
const MAX_EDGE = 768;
const WEBP_QUALITY = 78;
const READY = new Set(["ready_for_deploy", "flagged_for_deploy"]);

function arg(name) {
  const index = process.argv.indexOf(name);
  if (index === -1) return "";
  return process.argv[index + 1] ?? "";
}

function fail(message) {
  console.error(message);
  process.exit(1);
}

function slugify(value) {
  return String(value)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function readJson(path, fallback) {
  if (!existsSync(path)) return fallback;
  return JSON.parse(readFileSync(path, "utf8"));
}

function isReady(entry) {
  const flag = entry.deploy_status ?? entry.deploy_flag ?? entry.status;
  if (flag == null || flag === "") return true;
  if (flag === true) return true;
  return READY.has(String(flag));
}

function convertImage(input, output) {
  mkdirSync(dirname(output), { recursive: true });
  const result = spawnSync(
    "ffmpeg",
    [
      "-y",
      "-i",
      input,
      "-vf",
      `scale='min(${MAX_EDGE},iw)':-2`,
      "-c:v",
      "libwebp",
      "-quality",
      String(WEBP_QUALITY),
      output,
    ],
    { encoding: "utf8" },
  );
  if (result.status !== 0) {
    throw new Error(`ffmpeg failed for ${input}: ${result.stderr || result.stdout}`);
  }
}

function probeSize(path) {
  const result = spawnSync(
    "ffprobe",
    ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", path],
    { encoding: "utf8" },
  );
  if (result.status !== 0) return { width: MAX_EDGE, height: MAX_EDGE };
  const [width, height] = result.stdout.trim().split(",").map(Number);
  return {
    width: Number.isFinite(width) ? width : MAX_EDGE,
    height: Number.isFinite(height) ? height : MAX_EDGE,
  };
}

export function ingestGalleryDay({
  date,
  from,
  galleryDir = GALLERY_DIR,
  manifestPath = MANIFEST_PATH,
  bundledManifestPath = BUNDLED_MANIFEST_PATH,
  rosterPath = ROSTER_PATH,
}) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error("date must be YYYY-MM-DD");
  const sourceDir = resolve(from);
  const dayManifestPath = join(sourceDir, "manifest.json");
  if (!existsSync(dayManifestPath)) throw new Error(`missing ${dayManifestPath}`);

  const dayManifest = JSON.parse(readFileSync(dayManifestPath, "utf8"));
  const images = Array.isArray(dayManifest.images) ? dayManifest.images : [];
  const roster = readJson(rosterPath, { homies: [] });
  const rosterById = new Map((roster.homies ?? []).map((homie) => [homie.id, homie]));
  const catalog = readJson(manifestPath, { version: 1, updated: date, days: [] });
  const days = Array.isArray(catalog.days) ? catalog.days.filter((day) => day.date !== date) : [];

  const ingested = [];
  for (const entry of images) {
    if (!isReady(entry)) continue;
    const file = entry.file;
    if (!file) continue;
    const input = join(sourceDir, file);
    if (!existsSync(input)) throw new Error(`missing image ${input}`);
    const homieId = String(entry.homie_id || entry.id || slugify(entry.homie || entry.name || file));
    const name = String(entry.homie || entry.name || rosterById.get(homieId)?.name || homieId);
    const slug = slugify(entry.slug || name || homieId);
    const outName = `${slug}.webp`;
    const output = join(galleryDir, date, outName);
    convertImage(input, output);
    const size = probeSize(output);
    ingested.push({
      id: `${homieId}-${date}`,
      homieId,
      name,
      slug,
      date,
      src: `/gallery/${date}/${outName}`,
      width: size.width,
      height: size.height,
    });
    if (!rosterById.has(homieId)) {
      rosterById.set(homieId, { id: homieId, name, bio: "", portrait: "" });
    }
  }

  if (ingested.length === 0) throw new Error("no ready_for_deploy images found");

  days.push({ date, images: ingested });
  days.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));

  const nextRoster = {
    homies: [...rosterById.values()].map((homie) => {
      if (homie.portrait) return homie;
      const latest = days.flatMap((day) => day.images).find((image) => image.homieId === homie.id);
      return latest ? { ...homie, portrait: latest.src } : homie;
    }),
  };

  const nextCatalog = {
    version: 1,
    updated: days[0]?.date ?? date,
    days,
  };

  mkdirSync(galleryDir, { recursive: true });
  const catalogText = `${JSON.stringify(nextCatalog, null, 2)}\n`;
  writeFileSync(manifestPath, catalogText);
  mkdirSync(dirname(bundledManifestPath), { recursive: true });
  writeFileSync(bundledManifestPath, catalogText);
  writeFileSync(rosterPath, `${JSON.stringify(nextRoster, null, 2)}\n`);
  return { count: ingested.length, date, manifestPath };
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const date = arg("--date");
  const from = arg("--from");
  if (!date || !from) fail("Usage: node scripts/ingest-gallery-day.mjs --date YYYY-MM-DD --from /path/to/day-folder");
  try {
    const result = ingestGalleryDay({ date, from });
    console.log(`Ingested ${result.count} images for ${result.date} into public/gallery/manifest.json`);
  } catch (error) {
    fail(error instanceof Error ? error.message : String(error));
  }
}
