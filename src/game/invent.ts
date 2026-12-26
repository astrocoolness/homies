import { createServerFn } from "@tanstack/react-start";
import { SHEET_SYSTEM, portraitPrompt, randomFacts, sheetPrompt } from "./characters";
import { sheetFromModel } from "./sheet";
import type { CustomProfile, Stage } from "./types";

export type InventResult = { ok: true; profile: CustomProfile; stage: Stage } | { ok: false; error: string };

/** Last resort for made-up Homies only: a keyless public service. A photo is never sent here. */
async function drawElsewhere(prompt: string): Promise<string | null> {
  try {
    const seed = Math.floor(Math.random() * 100_000);
    const res = await fetch(`https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=768&height=768&nologo=true&seed=${seed}`, {
      signal: AbortSignal.timeout(40_000),
    });
    if (!res.ok) return null;
    const { sniff } = await import("./shelf.server");
    const bytes = Buffer.from(await res.arrayBuffer());
    const mime = sniff(bytes);
    return mime?.startsWith("image/") ? `data:${mime};base64,${bytes.toString("base64")}` : null;
  } catch {
    return null;
  }
}

export const inventHomie = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const row = (input ?? {}) as { neighbors?: unknown };
    return { neighbors: Array.isArray(row.neighbors) ? row.neighbors.filter((n): n is string => typeof n === "string") : [] };
  })
  .handler(async ({ data }): Promise<InventResult> => {
    const { allow, TIRED } = await import("./guard.server");
    if (!(await allow("image"))) return { ok: false, error: TIRED };
    const { drawImage, writeJson } = await import("./ai.server");
    const facts = randomFacts(data.neighbors);
    const prompt = portraitPrompt(facts, false);
    const [drawn, raw] = await Promise.all([
      drawImage({ prompt }),
      writeJson({ system: SHEET_SYSTEM, user: sheetPrompt(facts), maxTokens: 1900, temperature: 1, timeout: 25_000 }),
    ]);
    const portrait = drawn.ok ? drawn.image : await drawElsewhere(prompt);
    if (!portrait) return { ok: false, error: drawn.ok ? "Couldn't draw them. Try once more." : drawn.error };
    return { ok: true, stage: facts.stage, profile: { ...sheetFromModel(raw, facts), name: facts.name, persona: facts.persona, portrait } };
  });
