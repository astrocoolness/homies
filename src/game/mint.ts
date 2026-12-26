import { createServerFn } from "@tanstack/react-start";
import { SHEET_SYSTEM, portraitPrompt, sheetPrompt } from "./characters";
import { personaFrom } from "./personas";
import type { CustomProfile, Stage } from "./types";
import { STAGES } from "./types";
import { DESCRIPTORS, cleanName, clip, sheetFromModel, type MintFacts } from "./sheet";

export type MintResult = { ok: true; profile: CustomProfile } | { ok: false; error: string };

const MAX_IMAGE = 1_600_000;

function strings(value: unknown) {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
}

/** A photo and a few facts become a Homie. The photo is used once and never stored. */
export const mintHomie = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const row = (input ?? {}) as Record<string, unknown>;
    const imageDataUrl = typeof row.imageDataUrl === "string" ? row.imageDataUrl : "";
    if (!imageDataUrl.startsWith("data:image/") || imageDataUrl.length > MAX_IMAGE) throw new Error("Use a smaller JPG or PNG.");
    const allowed = new Set<string>(DESCRIPTORS);
    const facts: MintFacts = {
      name: cleanName(row.name),
      descriptors: strings(row.descriptors).filter((item) => allowed.has(item)).slice(0, 5),
      home: clip(row.home, 80),
      days: clip(row.days, 80),
      habit: clip(row.habit, 80),
      stage: STAGES.includes(row.stage as Stage) ? (row.stage as Stage) : "adult",
      neighbors: strings(row.neighbors).map(cleanName).filter(Boolean).slice(0, 4),
      persona: personaFrom(row.persona),
    };
    return { facts, imageDataUrl };
  })
  .handler(async ({ data }): Promise<MintResult> => {
    const { facts } = data;
    if (facts.name.length < 2) return { ok: false, error: "Give them a name." };
    if (facts.descriptors.length < 2) return { ok: false, error: "Pick at least two traits." };
    if (facts.home.length < 2 || facts.days.length < 2 || facts.habit.length < 2) {
      return { ok: false, error: "Tell me where they live, how they spend the day, and one habit." };
    }
    const { allow, TIRED } = await import("./guard.server");
    if (!(await allow("image"))) return { ok: false, error: TIRED };
    const { drawImage, writeJson } = await import("./ai.server");
    // Side by side: the words are optional, the portrait isn't.
    const [drawn, raw] = await Promise.all([
      drawImage({ prompt: portraitPrompt(facts, true), reference: data.imageDataUrl }),
      writeJson({ system: SHEET_SYSTEM, user: sheetPrompt(facts), maxTokens: 1900, temperature: 0.9, timeout: 25_000 }),
    ]);
    if (!drawn.ok) return { ok: false, error: drawn.error };
    const profile = sheetFromModel(raw, facts);
    return { ok: true, profile: { ...profile, name: facts.name, persona: facts.persona, portrait: drawn.image } };
  });
