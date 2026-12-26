import { createServerFn } from "@tanstack/react-start";

function text(value: unknown, max = 200) {
  return typeof value === "string" && value.length <= max ? value : "";
}

function pair(input: unknown) {
  const row = (input ?? {}) as Record<string, unknown>;
  return { token: text(row.token, 64), secret: text(row.secret, 64) };
}

async function server() {
  const { allow } = await import("./guard.server");
  if (!(await allow("link"))) throw new Error("Too many tries. Come back tomorrow.");
  return import("./friends.server");
}

export const FLYSPACE_URL = "https://flyspace-one.vercel.app";

export const makeFriendLink = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const row = (input ?? {}) as Record<string, unknown>;
    return { keeperId: text(row.keeperId, 64), homieId: text(row.homieId, 32) };
  })
  .handler(async ({ data }) => (await server()).createLink(data.keeperId, data.homieId));

export const openFriendLink = createServerFn({ method: "POST" })
  .validator(pair)
  .handler(async ({ data }) => (await server()).openLink(data.token, data.secret));

export const claimFriendLink = createServerFn({ method: "POST" })
  .validator(pair)
  .handler(async ({ data }) => (await server()).claimLink(data.token));

export const saveFriendCard = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const row = (input ?? {}) as Record<string, unknown>;
    const patch = (row.patch ?? {}) as Record<string, unknown>;
    return {
      ...pair(input),
      portrait: text(row.portrait, 900_000),
      flyspace: text(row.flyspace, 60),
      patch: {
        name: text(patch.name),
        bio: text(patch.bio, 400),
        job: text(patch.job),
        home: text(patch.home),
        persona: text(patch.persona, 12),
        descriptors: Array.isArray(patch.descriptors) ? patch.descriptors.filter((d): d is string => typeof d === "string").slice(0, 12) : [],
      },
    };
  })
  .handler(async ({ data }) => (await server()).updateLink(data.token, data.secret, data));

export const checkFlyspace = createServerFn({ method: "POST" })
  .validator(pair)
  .handler(async ({ data }) => (await server()).verifyFlyspace(data.token, data.secret));

export const takeDownFriend = createServerFn({ method: "POST" })
  .validator(pair)
  .handler(async ({ data }) => (await server()).removeLink(data.token, data.secret));
