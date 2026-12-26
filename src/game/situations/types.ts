import type { PersonaId } from "../personas";
import type { HomieId } from "../types";

/** What a choice does to the Homie. Kept to a few flavors so jokes don't become a spreadsheet. */
export type Mark = "joy" | "bond" | "mess" | "sore" | "tired" | "fed" | "proud" | "calm";

export type Choice = {
  label: string;
  text: string;
  mark: Mark;
  /** Something that is now true, and stays true. */
  gives?: string;
  /** Something that stops being true. */
  drops?: string;
  /** Only offered when this is already true. */
  needs?: string;
  /** It isn't over. */
  then?: Choice[];
  /** What a photo of this moment would show. */
  shot?: string;
};

export type Arc = {
  id: string;
  title: string;
  setup: string[];
  /** Only happens when all of these are true. This is how old jokes come back. */
  needs?: string[];
  /** Needs a second hatched Homie. */
  duo?: boolean;
  grown?: boolean;
  /** Only happens to this kind of person. */
  persona?: PersonaId;
  /** Place on the ladder, 1 to 100. Each Homie climbs it in order. */
  rung?: number;
  /** One part of a ten-part story. */
  saga?: { key: string; name: string; part: number };
  choices: Choice[];
  /** How it goes if you never answer. */
  alone: string;
  aloneGives?: string;
  shot: string;
};

export type Fact = { id: string; homieId: HomieId; at: number };

export type Pending = {
  uid: string;
  arcId: string;
  homieId: HomieId;
  other: string;
  setup: number;
  /** Choices taken so far. */
  path: number[];
  startedMs: number;
  /** Present when the writers' room made this one up. */
  arc?: Arc;
};

export type Ending = {
  uid: string;
  homieId: HomieId;
  title: string;
  rung?: number;
  /** "The Band · 3 of 10" */
  chapter?: string;
  /** One part of a ten-part story. */
  saga?: { key: string; name: string; part: number };
  /** Everything that led here, so the ending makes sense on its own. */
  story: string[];
  text: string;
  kicker: string;
  learned: string;
  shot: string;
};

export type Situations = {
  pending: Pending | null;
  seen: string[];
  facts: Fact[];
  nextMs: number;
  told: number;
};
