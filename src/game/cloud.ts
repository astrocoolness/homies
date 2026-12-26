import { createServerFn } from "@tanstack/react-start";

function row(input: unknown) {
  return (input ?? {}) as Record<string, unknown>;
}

function text(value: unknown, max = 200) {
  return typeof value === "string" && value.length <= max ? value : "";
}

const MEDIA_MAX = 3_100_000;

export const pullCloud = createServerFn({ method: "POST" })
  .validator((input: unknown) => ({ keeperId: text(row(input).keeperId) }))
  .handler(async ({ data }) => (await import("./cloud.server")).pullKeeper(data.keeperId));

export const pushCloudSave = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const body = row(input);
    return {
      keeperId: text(body.keeperId),
      state: text(body.state, 400_000),
      touchedAt: Number.isFinite(body.touchedAt) ? Math.max(0, body.touchedAt as number) : 0,
      rev: Number.isInteger(body.rev) ? Math.max(0, body.rev as number) : 0,
    };
  })
  .handler(async ({ data }) => {
    let state: unknown = null;
    try {
      state = JSON.parse(data.state);
    } catch {
      /* refused below */
    }
    // A clock set years ahead would win every merge from then on.
    const touchedAt = Math.min(data.touchedAt, Date.now() + 60_000);
    return (await import("./cloud.server")).pushSave(data.keeperId, { state, touchedAt, rev: data.rev });
  });

export const pushCloudHomie = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const body = row(input);
    return { keeperId: text(body.keeperId), id: text(body.id), profile: text(body.profile, 900_000) };
  })
  .handler(async ({ data }) => {
    let profile: unknown = null;
    try {
      profile = JSON.parse(data.profile);
    } catch {
      /* refused below */
    }
    return (await import("./cloud.server")).pushHomie(data.keeperId, data.id, profile);
  });

export const dropCloudHomie = createServerFn({ method: "POST" })
  .validator((input: unknown) => ({ keeperId: text(row(input).keeperId), id: text(row(input).id) }))
  .handler(async ({ data }) => (await import("./cloud.server")).dropHomie(data.keeperId, data.id));

export const dropCloudShelf = createServerFn({ method: "POST" })
  .validator((input: unknown) => ({ keeperId: text(row(input).keeperId) }))
  .handler(async ({ data }) => (await import("./cloud.server")).dropKeeper(data.keeperId));

export const pushCloudReel = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const body = row(input);
    return {
      keeperId: text(body.keeperId),
      homieId: text(body.homieId),
      id: text(body.id),
      caption: text(body.caption).slice(0, 80),
      media: text(body.media, MEDIA_MAX),
    };
  })
  .handler(async ({ data }) => (await import("./cloud.server")).pushReel(data.keeperId, data));

export const dropCloudReel = createServerFn({ method: "POST" })
  .validator((input: unknown) => ({ keeperId: text(row(input).keeperId), id: text(row(input).id) }))
  .handler(async ({ data }) => (await import("./cloud.server")).dropReel(data.keeperId, data.id));
