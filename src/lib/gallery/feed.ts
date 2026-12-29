import { daysNewestFirst, galleryManifest, homieRoster, latestImageFor } from "./catalog.ts";
import type { FeedHomie, GalleryManifest, HomieRoster, HomiesFeed } from "./types.ts";

export const FEED_ALLOWED_ORIGINS = ["https://rva.guru", "https://www.rva.guru"] as const;

export function corsOrigin(origin: string | null) {
  if (!origin) return null;
  return (FEED_ALLOWED_ORIGINS as readonly string[]).includes(origin) ? origin : null;
}

export function corsHeaders(origin: string | null) {
  const allowed = corsOrigin(origin);
  const headers = new Headers({
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "public, max-age=60",
    Vary: "Origin",
  });
  if (allowed) {
    headers.set("Access-Control-Allow-Origin", allowed);
    headers.set("Access-Control-Allow-Methods", "GET, OPTIONS");
    headers.set("Access-Control-Allow-Headers", "Content-Type");
  }
  return headers;
}

function absoluteUrl(origin: string, path: string) {
  if (!path) return "";
  if (/^https?:\/\//i.test(path)) return path;
  return new URL(path, origin).toString();
}

export function publicOrigin(request: Request) {
  const url = new URL(request.url);
  const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  let proto = forwardedProto || url.protocol.replace(":", "");
  const host = forwardedHost || request.headers.get("host") || url.host;
  const local = host.startsWith("127.") || host.startsWith("localhost") || host.startsWith("[::1]");
  if (!local && proto === "http") proto = "https";
  return `${proto}://${host}`;
}

export function buildHomiesFeed(
  requestUrl: string,
  manifest: GalleryManifest = galleryManifest,
  roster: HomieRoster = homieRoster,
  origin = new URL(requestUrl).origin,
): HomiesFeed {
  const seen = new Set<string>();
  const homies: FeedHomie[] = [];

  const push = (id: string, name: string, bio: string, portrait: string) => {
    if (seen.has(id)) return;
    seen.add(id);
    const latest = latestImageFor(id, manifest);
    const portraitPath = portrait || latest?.src || "";
    const portraitUrl = absoluteUrl(origin, portraitPath);
    if (!portraitUrl) return;
    homies.push({
      id,
      name,
      bio,
      portrait: portraitUrl,
      latestImage: latest ? absoluteUrl(origin, latest.src) : null,
    });
  };

  for (const homie of roster.homies) {
    push(homie.id, homie.name, homie.bio, homie.portrait);
  }
  for (const day of daysNewestFirst(manifest)) {
    for (const image of day.images) {
      push(image.homieId, image.name, "", image.src);
    }
  }

  return { homies };
}

export function feedResponse(request: Request) {
  const cors = request.headers.get("Origin");
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders(cors) });
  }
  const url = new URL(request.url);
  const feed = buildHomiesFeed(request.url, galleryManifest, homieRoster, publicOrigin(request));
  const id = url.searchParams.get("id");
  const body = id ? { homies: feed.homies.filter((homie) => homie.id === id) } : feed;
  return new Response(JSON.stringify(body), { status: 200, headers: corsHeaders(cors) });
}
