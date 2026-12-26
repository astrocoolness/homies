import assert from "node:assert/strict";
import { test } from "node:test";
import { bindProfiles } from "./content";
import { randomFacts } from "./characters";
import { WHEN } from "./situations/moments";
import { PERSONAS, personaOf } from "./personas";
import * as L from "./logic";
import { templateSheet } from "./sheet";
import { ARCS, FACTS, KICKERS } from "./situations/arcs";
import { begin, choose, due, eligible, giveUp, has, pickArc, scene } from "./situations/engine";
import { coerceArc } from "./situations/room";
import type { Choice } from "./situations/types";
import type { Clock, Save } from "./types";

const NOW = Date.UTC(2026, 11, 25, 17, 0);
const MIN = 60_000;

function house(clock: Clock = "fast"): Save {
  const save = L.freshSave(NOW, clock);
  return L.hatchHomie(save, save.order[0]!, NOW);
}
function sheet(name = "Miko") {
  return { ...templateSheet({ ...randomFacts([]), name }), portrait: `data:image/jpeg;base64,${"A".repeat(200)}` };
}
function later(save: Save, ms: number) {
  return L.simulate(save, L.targetMinute(save, NOW + ms));
}

test("cozy: a fed Homie is fine after a workday and hungry after two days", () => {
  let save = house("cozy");
  const id = save.activeId;
  save.homies[id]!.stats.hunger = 100;
  save = later(save, 9 * 60 * MIN);
  assert.ok(save.homies[id]!.stats.hunger > 65, String(save.homies[id]!.stats.hunger));
  save = later(save, 60 * 60 * MIN);
  assert.ok(save.homies[id]!.stats.hunger < 25);
  assert.equal(save.homies[id]!.stage, "teen");
});

test("being away longer never leaves them healthier, on either clock", () => {
  for (const clock of ["fast", "cozy"] as const) {
    const per = clock === "fast" ? MIN : 60 * MIN;
    const health = [60, 100, 480, 1440].map((n) => {
      const save = house(clock);
      for (const k of Object.keys(save.homies[save.activeId]!.stats)) (save.homies[save.activeId]!.stats as Record<string, number>)[k] = 100;
      return later(save, n * per).homies[save.activeId]!.stats.health;
    });
    for (const h of health) assert.ok(h >= 20, `${clock} floor ${health}`);
    assert.ok(health[2]! <= health[0]! + 25 && health[3]! <= 45, `${clock} ${health}`);
  }
});

test("switching clocks keeps age, stats and history, and cozy matches the wall clock", () => {
  let save = later(house("fast"), 50 * MIN);
  const id = save.activeId;
  const now = NOW + 50 * MIN;
  const age = L.ageHours(save.homies[id]!, save.gameMinute);
  const cozy = L.setClock(save, "cozy", now);
  assert.equal(L.ageHours(cozy.homies[id]!, cozy.gameMinute), age);
  assert.deepEqual(cozy.homies[id]!.stats, save.homies[id]!.stats);
  assert.equal(((cozy.gameMinute % 1440) + 1440) % 1440, L.localMinute(now));
  assert.equal(L.targetMinute(cozy, now), cozy.gameMinute);
  save = L.setClock(cozy, "fast", now);
  assert.equal(L.targetMinute(save, now + 60_000) - save.gameMinute, 60);
});

test("a Homie made after sitting on the egg screen starts new", () => {
  const save = L.freshSave(NOW - 60 * MIN, "fast");
  const made = L.adoptHomie(save, sheet(), "baby", NOW);
  assert.equal(L.targetMinute(made, NOW), made.gameMinute);
  assert.equal(made.homies[made.activeId]!.stats.health, 94);
});

test("old saves load on the fast clock; newer ones are never overwritten", () => {
  const { clock: _c, situations: _s, touchedAt: _t, released: _r, ...old } = house("fast");
  const loaded = L.normalizeSave({ ...old, version: 2 }, NOW);
  assert.equal(loaded.clock, "fast");
  assert.ok(L.anyHatched(loaded));
  assert.throws(() => L.normalizeSave({ ...old, version: 5 }, NOW), L.NewerSave);
});

test("log ids stay unique at the cap", () => {
  let save = house();
  for (let i = 0; i < 260; i += 1) save = L.applyAction(save, save.activeId, "talk").save;
  assert.equal(new Set(save.log.map((row) => row.id)).size, save.log.length);
});

function cloudOf(save: Save, extra: Partial<L.CloudView> = {}): L.CloudView {
  return {
    save: { state: JSON.parse(JSON.stringify(L.forCloud(save))) as unknown, touchedAt: save.touchedAt },
    homies: Object.entries(save.homies).filter(([id]) => id.startsWith("c")).map(([id, h]) => ({ id, profile: h.profile!, friend: null })),
    removed: [],
    ...extra,
  };
}

test("cloud saves carry no portraits, and a new phone gets everyone back as they were", () => {
  let a = L.adoptHomie(house(), sheet(), "adult", NOW);
  a = { ...L.applyAction(later(a, 5 * MIN), a.activeId, "play").save, touchedAt: 50 };
  assert.ok(!JSON.stringify(L.forCloud(a)).includes("data:image/jpeg"));
  const b = L.mergeCloud(L.freshSave(NOW, "fast"), cloudOf(a), NOW).save;
  const id = a.activeId;
  assert.deepEqual(b.homies[id]!.stats, a.homies[id]!.stats);
  assert.deepEqual(b.homies[id]!.profile!.milestones, a.homies[id]!.profile!.milestones);
  assert.ok(b.homies[id]!.profile!.portrait.startsWith("data:image/"));
});

test("released Homies stay gone, and both houses' other Homies are kept", () => {
  const base = L.adoptHomie(house(), sheet(), "adult", NOW);
  const gone = base.activeId;
  const a = { ...L.adoptHomie(L.releaseHomie(base, gone), sheet("Anna"), "kid", NOW), touchedAt: 90 };
  const b = { ...L.adoptHomie(base, sheet("Boris"), "kid", NOW), touchedAt: 80 };
  const names = (s: Save) => Object.values(s.homies).filter((h) => h.hatchedAt != null).map((h) => h.profile!.name);
  const merged = L.mergeCloud(b, cloudOf(a), NOW).save;
  assert.ok(names(merged).includes("Anna") && names(merged).includes("Boris"));
  assert.ok(!merged.homies[gone]);
  assert.ok(!L.mergeCloud(merged, { ...cloudOf(a), homies: [{ id: gone, profile: sheet(), friend: null }] }, NOW).save.homies[gone]);
});

test("a friend who takes theirs down is removed; one who edits theirs is updated", () => {
  const a = L.adoptHomie(house(), sheet("Dana"), "adult", NOW);
  const id = a.activeId;
  const out = L.mergeCloud(a, { save: null, homies: [], removed: [id] }, NOW);
  assert.deepEqual(out.left, ["Dana"]);
  assert.ok(!out.save.homies[id]);
  const friend = { status: "claimed", flyspace: "dana", verified: true } as const;
  const edited = L.mergeCloud(a, { save: null, homies: [{ id, profile: { ...sheet("Dana"), bio: "My own words." }, friend }], removed: [] }, NOW).save;
  assert.equal(edited.homies[id]!.profile!.bio, "My own words.");
  assert.equal(edited.homies[id]!.friend!.flyspace, "dana");
});

// Situations.

function walk(choices: Choice[], visit: (c: Choice) => void) {
  for (const c of choices) {
    visit(c);
    if (c.then) walk(c.then, visit);
  }
}

test("every situation follows the house rules", () => {
  const ids = new Set<string>();
  for (const arc of ARCS) {
    assert.ok(!ids.has(arc.id), arc.id);
    ids.add(arc.id);
    assert.equal(arc.choices.filter((c) => !c.needs).length + (arc.id === "buyer" || arc.id === "sign-war" ? 1 : 0), 3, arc.id);
    assert.ok(arc.choices.every((c) => c.label.length <= 38), `${arc.id} label`);
    const lines = [...arc.setup, arc.alone];
    walk(arc.choices, (c) => lines.push(c.text));
    for (const line of lines) {
      assert.ok(!line.includes("!"), `${arc.id} shouts: ${line}`);
      assert.ok(line.length <= 300, `${arc.id} runs long`);
      assert.doesNotMatch(line.replace(/\{(name|NAME|other)\}/g, ""), /[{}]/, arc.id);
    }
    assert.equal(new Set(lines).size, lines.length, `${arc.id} repeats itself`);
    for (const fact of [...(arc.needs ?? []), arc.aloneGives].filter(Boolean)) assert.ok(FACTS[fact!], `${arc.id}: ${fact}`);
    walk(arc.choices, (c) => [c.gives, c.drops, c.needs].filter(Boolean).forEach((fact) => assert.ok(FACTS[fact!], `${arc.id}: ${fact}`)));
  }
});

test("everything that needs something true can be reached", () => {
  const given = new Set<string>();
  for (const arc of ARCS) {
    if (arc.aloneGives) given.add(arc.aloneGives);
    walk(arc.choices, (c) => c.gives && given.add(c.gives));
  }
  for (const arc of ARCS) for (const fact of arc.needs ?? []) assert.ok(given.has(fact), `${arc.id} can never happen: ${fact}`);
  assert.equal(Object.keys(KICKERS).length, 12);
});

test("3000 situations in a row: no repeats until the deck runs out, no leftovers in the text", () => {
  let save = house();
  const eggs = save.order.find((id) => save.homies[id]!.hatchedAt == null)!;
  save = L.hatchHomie(save, eggs, NOW);
  save.homies[save.activeId]!.stage = "adult";
  const id = save.activeId;
  bindProfiles(save.homies);
  let seed = 7;
  const rng = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const order: string[] = [];
  for (let i = 0; i < 3000; i += 1) {
    save = begin(save, id, NOW + i, undefined, rng);
    order.push(save.situations.pending!.arcId);
    for (let depth = 0; save.situations.pending; depth += 1) {
      assert.ok(depth < 4);
      const now = scene(save)!;
      assert.ok(now.choices.length >= 2);
      const out = choose(save, now.choices[Math.floor(rng() * now.choices.length)]!.index, NOW + i, rng);
      if (out.ending) assert.doesNotMatch(JSON.stringify(out.ending), /\{(name|NAME|other)\}|undefined/);
      save = out.save;
    }
  }
  const possible = ARCS.filter((a) => (!a.persona || a.persona === personaOf(id, save.homies[id])) && (WHEN.get(a.id)?.(new Date(NOW)) ?? true)).length;
  assert.equal(new Set(order).size, possible);
  const climbed = order.slice(0, 400).map((arc) => ARCS.find((a) => a.id === arc)!.rung).filter((n) => n !== undefined);
  assert.deepEqual(climbed.slice(0, 30), Array.from({ length: 30 }, (_, i) => i + 1));
  assert.equal(new Set(order.slice(0, 20)).size, 20);
  for (const v of Object.values(save.homies[id]!.stats)) assert.ok(v >= 0 && v <= 100);
});

test("ten stories of ten parts, told in order and one at a time", () => {
  const sagas = ARCS.filter((a) => a.saga);
  assert.equal(sagas.length, 100);
  assert.equal(new Set(sagas.map((a) => a.saga!.key)).size, 10);
  let save = house();
  const id = save.activeId;
  const told: { key: string; part: number }[] = [];
  for (let i = 0; i < 1500; i += 1) {
    const arc = pickArc(save, id, Math.random);
    if (!arc) break;
    if (arc.saga) told.push(arc.saga);
    save = { ...save, situations: { ...save.situations, seen: [...save.situations.seen, `${id}:${arc.id}`] } };
  }
  assert.equal(told.length, 100);
  told.forEach((now, i) => {
    assert.equal(now.part, i % 10 + 1, `part ${i}`);
    if (now.part > 1) assert.equal(now.key, told[i - 1]!.key);
  });
});

test("timed situations happen at their time and at no other", () => {
  const save = house();
  const id = save.activeId;
  const at = (...when: [number, number, number, number]) => eligible(save, id, new Date(...when).getTime()).filter((a) => WHEN.has(a.id)).map((a) => a.id);
  assert.ok(at(2026, 11, 31, 20).includes("w-nye"));
  assert.ok(!at(2027, 0, 1, 20).includes("w-nye"));
  assert.ok(at(2026, 10, 26, 12).includes("w-thanks"));
  assert.ok(!at(2026, 10, 19, 12).includes("w-thanks"));
  assert.ok(at(2027, 2, 14, 12).includes("w-spring"));
  assert.ok(at(2027, 1, 28, 12).includes("w-lastday"));
  assert.ok(at(2026, 10, 13, 12).includes("w-friday13"));
  assert.ok(at(2027, 5, 9, 3).includes("w-3am"));
  assert.ok(!at(2027, 5, 9, 9).includes("w-3am"));
  // Every one of them comes up at some point in a year.
  const ever = new Set<string>();
  for (let t = new Date(2026, 0, 1).getTime(); t < new Date(2027, 0, 1).getTime(); t += 3600_000) for (const [key, when] of WHEN) if (when(new Date(t))) ever.add(key);
  assert.equal(ever.size, ARCS.filter((a) => WHEN.has(a.id)).length);
});

test("the ladder is exactly 100, in order, and ends quietly", () => {
  const rungs = ARCS.filter((a) => a.rung).map((a) => a.rung);
  assert.deepEqual(rungs, Array.from({ length: 100 }, (_, i) => i + 1));
  assert.equal(ARCS.find((a) => a.rung === 100)!.id, "nothing");
  const every: string[] = [];
  for (const arc of ARCS) walk(arc.choices, (c) => every.push(c.text));
  assert.equal(new Set(every).size, every.length, "an ending is used twice");
});

test("each kind of person gets their own, nobody else's, and a made Homie has no type until one is picked", () => {
  const save = L.adoptHomie(house(), sheet("Dana"), "adult", NOW);
  const id = save.activeId;
  save.homies[id]!.profile!.persona = undefined;
  assert.ok(!eligible(save, id).some((a) => a.persona));
  for (const type of PERSONAS) {
    save.homies[id]!.profile!.persona = type.id;
    const own = eligible(save, id).filter((a) => a.persona);
    assert.equal(own.length, 5, type.id);
    assert.ok(own.every((a) => a.persona === type.id));
    const back = L.normalizeSave(JSON.parse(JSON.stringify(save)), NOW);
    assert.equal(back.homies[id]!.profile!.persona, type.id, "survives a reload");
  }
});

test("consequences come back: the cone gets jury duty, and the buyer can be offered the cone", () => {
  let save = house();
  const id = save.activeId;
  bindProfiles(save.homies);
  assert.ok(!eligible(save, id).some((arc) => arc.id === "denise-jury"));
  save = begin(save, id, NOW, ARCS.find((a) => a.id === "cone"));
  save = choose(save, 1, NOW).save;
  assert.ok(has(save, id, "denise"));
  assert.ok(eligible(save, id).some((arc) => arc.id === "denise-jury"));
  save.situations.facts.push({ id: "sold", homieId: id, at: 0 });
  save = begin(save, id, NOW, ARCS.find((a) => a.id === "buyer"));
  assert.ok(scene(save)!.choices.some((c) => c.label === "Offer Denise instead"));
});

test("ignored situations resolve themselves, on each clock's own patience", () => {
  for (const [clock, wait] of [["fast", 6], ["cozy", 300]] as const) {
    let save = house(clock);
    save.homies[save.activeId]!.sleeping = false;
    save = begin(save, save.activeId, NOW);
    assert.equal(due(save, NOW + (wait - 1) * MIN), null);
    assert.equal(due(save, NOW + (wait + 1) * MIN), "expire");
    const out = giveUp(save, NOW + (wait + 1) * MIN);
    assert.ok(out.ending?.text && !out.save.situations.pending);
  }
});

test("made-up situations that explain the joke, shout, or go dark are thrown out", () => {
  const good = {
    title: "The loan",
    setup: "{name} lent someone a pen in 2019 and has decided that today is the day.",
    choices: [
      { label: "Go with them", text: "The man still had it. He'd been waiting. He said it hasn't been easy.", mark: "bond" },
      { label: "Send an invoice", text: "He paid at once, with interest, and asked {name} never to say how much.", mark: "proud" },
      { label: "Let him keep it", text: "The pen came back on its own. It was on the mat this morning, out of ink.", mark: "sore" },
    ],
    alone: "{name} went to get the pen and came home with a different one. They won't discuss it.",
    shot: "knocking on a door holding a very old receipt",
  };
  assert.ok(coerceArc(good, "w1"));
  const change = (patch: object) => coerceArc({ ...good, ...patch }, "w1");
  assert.equal(change({ setup: "{name} is up to hilarious shenanigans with a pen and some neighbors today." }), null);
  assert.equal(change({ alone: "{name} got the pen back! What a day it was for everyone involved!" }), null);
  assert.equal(change({ alone: "{name} went to get the pen and there was blood on the floor of the hallway." }), null);
  assert.equal(change({ choices: good.choices.slice(0, 2) }), null);
  assert.equal(change({ setup: "Somebody lent someone a pen in 2019 and has decided that today is the day." }), null);
});
