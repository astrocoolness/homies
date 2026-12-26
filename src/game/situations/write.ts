import { createServerFn } from "@tanstack/react-start";
import { personaFrom } from "../personas";
import { clip } from "../sheet";
import { ROOM_SYSTEM, coerceArc, roomPrompt } from "./room";
import type { Arc } from "./types";

function lines(value: unknown, count: number, max: number) {
  return Array.isArray(value) ? value.map((item) => clip(item, max)).filter(Boolean).slice(0, count) : [];
}

/** A new situation written for this Homie, or null. The caller always has a hand-written one ready. */
export const writeSituation = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const row = (input ?? {}) as Record<string, unknown>;
    return {
      name: clip(row.name, 24) || "Homie",
      bio: clip(row.bio, 160),
      job: clip(row.job, 80),
      home: clip(row.home, 60),
      other: clip(row.other, 24),
      traits: lines(row.traits, 5, 16),
      facts: lines(row.facts, 6, 90),
      recent: lines(row.recent, 8, 40),
      persona: personaFrom(row.persona),
      height: Math.min(100, Math.max(1, Math.round(Number(row.height) || 1))),
    };
  })
  .handler(async ({ data }): Promise<Arc | null> => {
    const { allow } = await import("../guard.server");
    if (!(await allow("text"))) return null;
    const { writeJson } = await import("../ai.server");
    const raw = await writeJson({ system: ROOM_SYSTEM, user: roomPrompt(data), maxTokens: 1400, temperature: 1, timeout: 14_000 });
    return coerceArc(raw, `w${Date.now().toString(36)}`);
  });
