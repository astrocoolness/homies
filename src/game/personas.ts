import type { HomieId } from "./types";

/**
 * What kind of person a Homie is. Every type is right about something, and the
 * joke is never that they're beneath anyone: the world adjusts to them.
 */
export const PERSONAS = [
  { id: "street", label: "Street-smart", line: "Knows a guy. Is also the guy.", voice: "street-smart and unhurried: they know everybody on the block, everybody's mother, and how to get anything done with one phone call. They're the most competent person in any story. Plain warm speech, no slang and no accent" },
  { id: "fancy", label: "Sophisticated", line: "Has notes on the water.", voice: "extremely sophisticated: they have refined opinions about ordinary things and deliver them gently, as if breaking news" },
  { id: "dim", label: "Dimwit", line: "Has a system. It's one step.", voice: "cheerfully slow on the uptake: their logic is simple, literal and wrong, they're never embarrassed, and it keeps working out" },
  { id: "drama", label: "Dramatic", line: "Is fine. Has asked everyone to gather.", voice: "wildly dramatic about very small things, delivered as if from a balcony" },
  { id: "theory", label: "Suspicious", line: "Has opened a file on you.", voice: "suspicious of harmless everyday things, with careful evidence that proves something else. Never real-world conspiracies" },
  { id: "expert", label: "Know-it-all", line: "Actually,", voice: "a know-it-all: they correct people about small things, at length, and are lonelier than they let on" },
  { id: "tough", label: "Tough", line: "Has something in their eye.", voice: "a tough customer who is obviously soft and will deny it" },
  { id: "cheap", label: "Cheap", line: "Knows what you owe.", voice: "spectacularly cheap, and proud of the craftsmanship in it" },
] as const;

export type PersonaId = (typeof PERSONAS)[number]["id"];

export function personaFrom(value: unknown): PersonaId | undefined {
  return PERSONAS.find((row) => row.id === value)?.id;
}

export function personaInfo(id: PersonaId | undefined) {
  return PERSONAS.find((row) => row.id === id);
}

const ORIGINALS: Record<string, PersonaId> = { tony: "street", betty: "tough", nori: "theory" };

/**
 * The Homies we made up each get a type of their own. One made by a player only
 * has the type they picked: nobody's friend gets called something by a dice roll.
 */
export function personaOf(id: HomieId, homie: { profile: { persona?: PersonaId } | null } | undefined): PersonaId | undefined {
  const picked = homie?.profile?.persona;
  if (picked || id.startsWith("c")) return picked;
  if (ORIGINALS[id]) return ORIGINALS[id];
  let hash = 7;
  for (const ch of id) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return PERSONAS[hash % PERSONAS.length]!.id;
}
