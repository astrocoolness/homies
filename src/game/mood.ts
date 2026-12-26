import type { HomieState } from "./types";

export const MOODS = ["egg", "asleep", "sick", "hungry", "sleepy", "sad", "happy", "fine"] as const;
export type Mood = (typeof MOODS)[number];

export function moodOf(h: HomieState): Mood {
  if (h.hatchedAt == null) return "egg";
  if (h.sick || h.stats.health < 40) return "sick";
  if (h.sleeping) return "asleep";
  if (h.stats.hunger < 20) return "hungry";
  if (h.stats.energy < 20 || h.stats.rest < 20) return "sleepy";
  if (h.stats.happiness < 30) return "sad";
  if (h.stats.happiness > 72) return "happy";
  return "fine";
}

export function moodFrom(value: unknown): Mood {
  return MOODS.includes(value as Mood) ? (value as Mood) : "fine";
}

/** How a mood looks in a picture. The server picks these; the browser only names the mood. */
export const MOOD_SHOT: Record<Mood, string> = {
  egg: "",
  asleep: "fast asleep, eyes closed, dim warm light",
  sick: "wrapped in a blanket, a little pale",
  hungry: "glancing at an empty food bowl",
  sleepy: "heavy eyelids, soft dim light",
  sad: "shoulders low, looking down",
  happy: "bright eyed and pleased",
  fine: "",
};

/** How a mood sounds when they talk. */
export const MOOD_VOICE: Record<Mood, string> = {
  egg: "",
  asleep: "half asleep",
  sick: "unwell and pretending not to be",
  hungry: "very hungry; every answer drifts toward food",
  sleepy: "exhausted; loses the end of sentences",
  sad: "a little low, and glad of the company",
  happy: "in a great mood",
  fine: "in an ordinary mood",
};
