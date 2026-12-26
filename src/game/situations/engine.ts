import { nameOf } from "../content";
import { personaOf } from "../personas";
import type { HomieId, HomieState, Save, StatKey } from "../types";
import { ARC_BY_ID, ARCS, FACTS, HUNGRY, KICKERS, NEIGHBORS, SLEEPY } from "./arcs";
import { WHEN } from "./moments";
import { PERSONA_KICKERS } from "./personas";
import type { Arc, Choice, Ending, Mark, Pending, Situations } from "./types";

type Rng = () => number;

const MARKS: Record<Mark, Partial<Record<StatKey, number>>> = {
  joy: { happiness: 12, fun: 16, energy: -3 },
  bond: { happiness: 9, affection: 16, fun: 6 },
  mess: { happiness: 6, fun: 14, cleanliness: -14 },
  sore: { happiness: 2, fun: 12, affection: 4 },
  tired: { happiness: 5, fun: 12, energy: -12 },
  fed: { happiness: 8, hunger: 16, fun: 6 },
  proud: { happiness: 14, fun: 8, affection: 4 },
  calm: { happiness: 8, rest: 8, fun: 6 },
};

/** Left alone this long, they deal with it themselves. */
export const PATIENCE_MS = { cozy: 5 * 3_600_000, fast: 6 * 60_000 } as const;
const GAP_MS = { cozy: 2 * 3_600_000, fast: 3 * 60_000 } as const;

const BUILTIN_TRAITS: Record<string, string[]> = {
  tony: ["Lazy", "Social", "Impulsive"],
  betty: ["Kind", "Stubborn"],
  nori: ["Curious", "Strange"],
};

export function freshSituations(): Situations {
  return { pending: null, seen: [], facts: [], nextMs: 0, told: 0 };
}

export function has(save: Save, id: HomieId, fact: string) {
  return save.situations.facts.some((f) => f.homieId === id && f.id === fact);
}

function pick<T>(list: readonly T[], rng: Rng): T {
  return list[Math.min(list.length - 1, Math.floor(rng() * list.length))]!;
}

function housemates(save: Save, id: HomieId) {
  return Object.keys(save.homies).filter((o) => o !== id && save.homies[o]!.hatchedAt != null);
}

export function arcOf(p: Pending): Arc | undefined {
  return p.arc ?? ARC_BY_ID.get(p.arcId);
}

export function say(text: string, id: HomieId, other: string) {
  const name = nameOf(id);
  return text.replaceAll("{name}", name).replaceAll("{NAME}", name.toUpperCase()).replaceAll("{other}", other);
}

export function eligible(save: Save, id: HomieId, now = Date.now()): Arc[] {
  const local = new Date(now);
  const h = save.homies[id];
  if (!h || h.hatchedAt == null) return [];
  const mates = housemates(save, id).length;
  const type = personaOf(id, h);
  const small = h.stage === "baby" || h.stage === "kid";
  return ARCS.filter(
    (arc) =>
      (!arc.duo || mates > 0) &&
      (!arc.grown || !small) &&
      (!arc.persona || arc.persona === type) &&
      (WHEN.get(arc.id)?.(local) ?? true) &&
      (arc.needs ?? []).every((fact) => has(save, id, fact)) &&
      !save.situations.seen.includes(`${id}:${arc.id}`),
  );
}

/**
 * Five kinds take turns: old jokes coming back, things that only happen to this
 * kind of person, the stand-alone ones, the ladder, and the ten-part stories. The ladder always gives
 * the lowest rung they haven't had, so it only ever gets stranger.
 */
export function pickArc(save: Save, id: HomieId, rng: Rng = Math.random, now = Date.now()): Arc | null {
  const open = eligible(save, id, now);
  const rungs = open.filter((arc) => arc.rung);
  const next = rungs.length ? [rungs.reduce((low, arc) => (arc.rung! < low.rung! ? arc : low))] : [];
  // One story at a time: carry on the one they're in, or start a new one.
  const parts = new Map<string, Arc>();
  for (const arc of open) {
    if (!arc.saga) continue;
    const first = parts.get(arc.saga.key);
    if (!first || arc.saga.part < first.saga!.part) parts.set(arc.saga.key, arc);
  }
  const begun = [...parts.values()].filter((arc) => arc.saga!.part > 1);
  const story = begun.length ? begun : [...parts.values()];
  const turns: [Arc[], number][] = [
    [open.filter((arc) => arc.needs?.length), 0.2],
    [open.filter((arc) => arc.persona), 0.2],
    [open.filter((arc) => !arc.needs?.length && !arc.persona && !arc.rung && !arc.saga && !WHEN.has(arc.id)), 0.1],
    [next, 0.25],
    [story, 0.25],
    // These can only happen now, so they get a good chance of it.
    [open.filter((arc) => WHEN.has(arc.id)), 0.4],
  ];
  const live = turns.filter(([arcs]) => arcs.length > 0);
  if (live.length === 0) return null;
  let roll = rng() * live.reduce((sum, [, weight]) => sum + weight, 0);
  for (const [arcs, weight] of live) {
    roll -= weight;
    if (roll < 0) return pick(arcs, rng);
  }
  return pick(live[live.length - 1]![0], rng);
}

/** Everything's been seen: forget the older half so it can come round again. */
export function reshuffle(save: Save, id: HomieId): Save {
  const mine = save.situations.seen.filter((key) => key.startsWith(`${id}:`));
  const drop = new Set(mine.slice(0, Math.ceil(mine.length / 2)));
  return { ...save, situations: { ...save.situations, seen: save.situations.seen.filter((key) => !drop.has(key)) } };
}

export function begin(save: Save, id: HomieId, nowMs: number, made?: Arc, rng: Rng = Math.random): Save {
  if (save.situations.pending || save.homies[id]?.hatchedAt == null) return save;
  let base = save;
  let arc = made ?? pickArc(base, id, rng, nowMs);
  if (!arc) {
    base = reshuffle(base, id);
    arc = pickArc(base, id, rng, nowMs);
  }
  if (!arc) return save;
  const mates = housemates(base, id);
  const pending: Pending = {
    uid: `s${nowMs.toString(36)}${Math.floor(rng() * 1296).toString(36)}`,
    arcId: arc.id,
    homieId: id,
    other: mates.length ? nameOf(pick(mates, rng)) : pick(NEIGHBORS, rng),
    setup: Math.floor(rng() * arc.setup.length),
    path: [],
    startedMs: nowMs,
    ...(made ? { arc: made } : {}),
  };
  return { ...base, situations: { ...base.situations, pending } };
}

/** What's on screen right now: the story so far, and what you can do about it. */
export function scene(save: Save) {
  const p = save.situations.pending;
  const arc = p && arcOf(p);
  if (!p || !arc) return null;
  const story = [say(arc.setup[p.setup] ?? arc.setup[0]!, p.homieId, p.other)];
  let choices: Choice[] = arc.choices;
  for (const step of p.path) {
    const taken = choices[step];
    if (!taken) break;
    story.push(say(taken.text, p.homieId, p.other));
    choices = taken.then ?? [];
  }
  return {
    uid: p.uid,
    homieId: p.homieId,
    title: say(arc.title, p.homieId, p.other),
    rung: arc.rung,
      chapter: arc.saga ? `${arc.saga.name} · ${arc.saga.part} of 10` : undefined,
    story,
    choices: choices
      .map((choice, index) => ({ choice, index }))
      .filter(({ choice }) => !choice.needs || has(save, p.homieId, choice.needs))
      .map(({ choice, index }) => ({ index, label: say(choice.label, p.homieId, p.other), again: !!choice.needs })),
  };
}

function kicker(h: HomieState, id: HomieId, rng: Rng): string {
  if (rng() < 0.3) return "";
  if (h.stats.hunger < 25) return pick(HUNGRY, rng);
  if (h.stats.energy < 20 || h.stats.rest < 20) return pick(SLEEPY, rng);
  const type = personaOf(id, h);
  if (type && rng() < 0.5) return pick(PERSONA_KICKERS[type], rng);
  const traits = (h.profile?.descriptors ?? BUILTIN_TRAITS[id] ?? []).filter((t) => KICKERS[t]);
  return traits.length ? pick(KICKERS[pick(traits, rng)]!, rng) : "";
}

function settle(save: Save, choice: Pick<Choice, "text" | "mark" | "gives" | "drops" | "shot">, arc: Arc, nowMs: number, rng: Rng): { save: Save; ending: Ending } {
  const p = save.situations.pending!;
  const id = p.homieId;
  const next = structuredClone(save);
  const h = next.homies[id]!;
  for (const [key, delta] of Object.entries(MARKS[choice.mark]) as [StatKey, number][]) {
    h.stats[key] = Math.max(0, Math.min(100, h.stats[key] + delta));
  }
  const s = next.situations;
  if (choice.drops) s.facts = s.facts.filter((f) => !(f.homieId === id && f.id === choice.drops));
  let learned = "";
  if (choice.gives && FACTS[choice.gives] && !has(next, id, choice.gives)) {
    s.facts.push({ id: choice.gives, homieId: id, at: next.gameMinute });
    learned = FACTS[choice.gives]!;
  }
  s.pending = null;
  s.told += 1;
  s.seen = [...s.seen, `${id}:${arc.id}`].slice(-2400);
  s.nextMs = nowMs + GAP_MS[next.clock] * (0.7 + rng() * 0.6);
  return {
    save: next,
    ending: {
      uid: p.uid,
      homieId: id,
      title: say(arc.title, id, p.other),
      rung: arc.rung,
      chapter: arc.saga ? `${arc.saga.name} · ${arc.saga.part} of 10` : undefined,
      story: scene(save)?.story ?? [],
      text: say(choice.text, id, p.other),
      kicker: say(kicker(h, id, rng), id, p.other),
      learned,
      shot: say(choice.shot ?? arc.shot, id, p.other),
    },
  };
}

/** Take a choice. `ending` is null when that choice opened another one. */
export function choose(save: Save, index: number, nowMs: number, rng: Rng = Math.random): { save: Save; ending: Ending | null } {
  const p = save.situations.pending;
  const arc = p && arcOf(p);
  if (!p || !arc) return { save, ending: null };
  let list = arc.choices;
  for (const step of p.path) list = list[step]?.then ?? [];
  const choice = list[index];
  if (!choice || (choice.needs && !has(save, p.homieId, choice.needs))) return { save, ending: null };
  if (choice.then?.length) {
    const pending = { ...p, path: [...p.path, index], startedMs: nowMs };
    return { save: { ...save, situations: { ...save.situations, pending } }, ending: null };
  }
  return settle(save, choice, arc, nowMs, rng);
}

/** Time ran out. They handled it. */
export function giveUp(save: Save, nowMs: number, rng: Rng = Math.random): { save: Save; ending: Ending | null } {
  const p = save.situations.pending;
  if (!p) return { save, ending: null };
  const arc = arcOf(p);
  if (!arc || !save.homies[p.homieId]) return { save: { ...save, situations: { ...save.situations, pending: null } }, ending: null };
  return settle(save, { text: arc.alone, mark: "calm", gives: arc.aloneGives, shot: arc.shot }, arc, nowMs, rng);
}

/** The next rung they'd get, 1 to 100. */
export function heightOf(save: Save, id: HomieId): number {
  return eligible(save, id).reduce((low, arc) => (arc.rung && arc.rung < low ? arc.rung : low), 100);
}

export function due(save: Save, nowMs: number): "start" | "expire" | null {
  const { pending, nextMs } = save.situations;
  if (pending) return nowMs - pending.startedMs > PATIENCE_MS[save.clock] ? "expire" : null;
  const h = save.homies[save.activeId];
  if (!h || h.hatchedAt == null || h.sleeping) return null;
  return nowMs >= nextMs ? "start" : null;
}

export function factsOf(save: Save, id: HomieId): string[] {
  return save.situations.facts.filter((f) => f.homieId === id && FACTS[f.id]).map((f) => FACTS[f.id]!);
}
