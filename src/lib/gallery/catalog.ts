import manifestJson from "./manifest.json" with { type: "json" };
import rosterJson from "./roster.json" with { type: "json" };
import type { GalleryImage, GalleryManifest, HomieRoster, RosterHomie } from "./types.ts";

export const galleryManifest = manifestJson as GalleryManifest;
export const homieRoster = rosterJson as HomieRoster;

export function daysNewestFirst(manifest: GalleryManifest = galleryManifest) {
  return [...manifest.days].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

export function imagesForHomie(homieId: string, manifest: GalleryManifest = galleryManifest): GalleryImage[] {
  return daysNewestFirst(manifest).flatMap((day) => day.images.filter((image) => image.homieId === homieId));
}

export function findImage(date: string, slug: string, manifest: GalleryManifest = galleryManifest) {
  const day = manifest.days.find((item) => item.date === date);
  return day?.images.find((image) => image.slug === slug) ?? null;
}

export function rosterHomie(id: string, roster: HomieRoster = homieRoster): RosterHomie | undefined {
  return roster.homies.find((homie) => homie.id === id);
}

export function latestImageFor(homieId: string, manifest: GalleryManifest = galleryManifest) {
  return imagesForHomie(homieId, manifest)[0] ?? null;
}

export function formatGalleryDate(date: string) {
  const parsed = new Date(`${date}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) return date;
  return parsed.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
}

export function sharePath(image: GalleryImage) {
  return `/gallery/d/${image.date}/${image.slug}`;
}

export function historyPath(homieId: string) {
  return `/gallery/h/${encodeURIComponent(homieId)}`;
}
