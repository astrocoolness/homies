import { BASE, STATIC } from "@/lib/base";
import { create } from "zustand";
import {
  SAVE_KEY,
  MAX_CUSTOM,
  MS_PER_MINUTE,
  NewerSave,
  adoptHomie,
  align,
  anyHatched,
  applyAction,
  backUp,
  customCount,
  freshSave,
  hatchHomie,
  loadSave,
  makeRecap,
  note,
  persistSave,
  releaseHomie,
  rewind,
  setClock,
  simulate,
  targetMinute,
  touchedElsewhere,
} from "./logic";
import { bindProfiles, bioOf, homeOf, nameOf } from "./content";
import { forgetCloudHomie, forgetCloudShelf, publishHomie, queuePush, syncKeeper } from "./cloud-sync";
import { readKeeperId, setKeeperId } from "./keeper";
import { personaOf, type PersonaId } from "./personas";
import { makeFriendLink } from "./friends";
import { forgetAllReels, forgetHomieReels } from "./reels";
import { playSound, setMuted, unlockAudio } from "./sfx";
import { ARC_BY_ID } from "./situations/arcs";
import { begin, choose, due, factsOf, giveUp, heightOf } from "./situations/engine";
import type { Arc, Ending } from "./situations/types";
import { writeSituation } from "./situations/write";
import type { Action, Clock, CustomProfile, HomieId, Recap, Save, Stage, View } from "./types";

type State = {
  ready: boolean;
  save: Save;
  view: View;
  feedOpen: boolean;
  recap: Recap | null;
  toast: string | null;
  speech: string | null;
  joy: number;
  /** The situation card is on screen. */
  situationOpen: boolean;
  ending: Ending | null;
  /** Someone is writing a new one. */
  brewing: boolean;
  boot: () => void;
  catchUp: () => void;
  select: (id: HomieId) => void;
  hatch: (id: HomieId) => void;
  act: (action: Action, foodId?: string) => void;
  dismissRecap: () => void;
  setView: (view: View) => void;
  setFeed: (open: boolean) => void;
  toggleMute: () => void;
  chooseClock: (clock: Clock) => void;
  reset: () => void;
  adopt: (profile: CustomProfile, stage: Stage) => void;
  release: (id: HomieId) => void;
  setPersona: (id: HomieId, persona: PersonaId) => void;
  /** Make a link for the real person this Homie is of. */
  invite: (id: HomieId) => Promise<{ ok: true; url: string } | { ok: false; error: string }>;
  stirUp: () => Promise<void>;
  openSituation: (open: boolean) => void;
  answer: (index: number) => void;
  useShelf: (code: string) => Promise<{ ok: true; arrived: string[] } | { ok: false; error: string }>;
};

const TICK_SAVE_MS = 15_000;

let toastTimer = 0;
let speechTimer = 0;
let lastWrite = 0;
/** The save on this device came from a newer app. Look, don't touch. */
let handsOff = false;

function withViewed(save: Save, id: HomieId): Save {
  const h = save.homies[id];
  if (!h || h.hatchedAt == null || h.lastViewed === save.gameMinute) return save;
  return { ...save, homies: { ...save.homies, [id]: { ...h, lastViewed: save.gameMinute } } };
}

function caughtUp(save: Save, now = Date.now()): Save {
  if (!anyHatched(save)) return save;
  const target = targetMinute(save, now);
  // The device clock went backwards. Carry on from here instead of freezing.
  if (target < save.gameMinute - 2) return align({ ...save, originMs: now - save.gameMinute * MS_PER_MINUTE[save.clock] }, now);
  return target > save.gameMinute ? simulate(save, target) : save;
}

export const useHomies = create<State>((set, get) => {
  const read = () => get().save;

  /** Another tab may have fed them since. Its version wins over a tab that was only watching. */
  function takeOther(): boolean {
    if (handsOff || touchedElsewhere() <= get().save.touchedAt) return false;
    try {
      set({ save: caughtUp(loadSave(Date.now())), situationOpen: false });
      return true;
    } catch {
      return false;
    }
  }

  function keep(save: Save) {
    if (handsOff || typeof window === "undefined") return;
    lastWrite = Date.now();
    if (!persistSave(save)) say("This phone is out of room, so today won't be remembered.");
  }

  function say(toast: string | null, speech: string | null = null) {
    set({ toast, speech });
    if (typeof window === "undefined") return;
    if (toast) {
      window.clearTimeout(toastTimer);
      toastTimer = window.setTimeout(() => set({ toast: null }), 2800);
    }
    if (speech) {
      window.clearTimeout(speechTimer);
      speechTimer = window.setTimeout(() => set({ speech: null }), 4600);
    }
  }

  const fromCloud = (save: Save) => {
    set({ save: caughtUp(save) });
    keep(get().save);
  };

  /** The player did something. */
  function commit(save: Save, rest: Partial<State> = {}) {
    const touched = { ...save, touchedAt: Date.now() };
    set({ ...rest, save: touched });
    keep(touched);
    queuePush(read, fromCloud);
    return touched;
  }

  /** The state as it is right now, for changing. */
  function fresh(): Save {
    takeOther();
    const save = caughtUp(get().save);
    bindProfiles(save.homies);
    return save;
  }

  function welcome(news: { arrived: string[]; left: string[] } | null) {
    if (!news) return;
    if (news.left.length) say(`${news.left.join(" and ")} asked to be taken down, so they're gone.`);
    else if (news.arrived.length) say(news.arrived.length === 1 ? `${news.arrived[0]} came back.` : "Your Homies came back.");
  }

  return {
    ready: false,
    save: freshSave(0),
    view: "care",
    feedOpen: false,
    recap: null,
    toast: null,
    speech: null,
    joy: 0,
    situationOpen: false,
    ending: null,
    brewing: false,
    boot: () => {
      if (get().ready) return;
      const now = Date.now();
      let save: Save;
      try {
        backUp();
        save = loadSave(now);
      } catch (err) {
        handsOff = err instanceof NewerSave;
        save = freshSave(now);
      }
      save = anyHatched(save) ? align(caughtUp(save, now), now) : rewind(save, now);
      let recap: Recap | null = null;
      if (anyHatched(save)) {
        recap = makeRecap(save, save.activeId, save.clock === "cozy" ? 180 : 90);
        if (!recap) save = withViewed(save, save.activeId);
      }
      setMuted(save.muted);
      set({ save, ready: true, recap });
      keep(save);
      if (handsOff) {
        say("This page is out of date. Reload it to see your Homies.");
        return;
      }
      window.addEventListener("storage", (event) => {
        if (event.key === SAVE_KEY) takeOther();
      });
      void syncKeeper(read, fromCloud).then(welcome);
    },
    catchUp: () => {
      const st = get();
      if (!st.ready || takeOther() || !anyHatched(st.save)) return;
      const now = Date.now();
      let save = caughtUp(st.save, now);
      const watching = typeof document === "undefined" || document.visibilityState !== "hidden";
      const what = due(save, now);
      if (what === "expire") {
        bindProfiles(save.homies);
        const done = giveUp(save, now);
        save = done.ending ? note(done.save, done.ending.homieId, done.ending.text) : done.save;
        if (st.situationOpen) set({ situationOpen: false });
      } else if (what === "start" && watching && !st.ending) {
        bindProfiles(save.homies);
        save = begin(save, save.activeId, now);
      }
      const h = save.homies[save.activeId];
      if (watching && !st.recap && h && h.hatchedAt != null) {
        const gap = save.clock === "cozy" ? 180 : 90;
        const card = save.gameMinute - h.lastViewed >= gap ? makeRecap(save, save.activeId, gap) : null;
        if (card) {
          set({ save, recap: card });
          keep(save);
          return;
        }
        save = withViewed(save, save.activeId);
      }
      if (save === st.save) return;
      set({ save });
      if (now - lastWrite > TICK_SAVE_MS || what) keep(save);
    },
    select: (id) => {
      let save = fresh();
      if (!save.homies[id]) return;
      const recap = save.homies[id].hatchedAt != null ? makeRecap(save, id, save.clock === "cozy" ? 180 : 45) : null;
      if (!recap) save = withViewed(save, id);
      save = { ...save, activeId: id };
      set({ save, recap, feedOpen: false, speech: null, toast: null, view: "care", situationOpen: false, ending: null });
      keep(save);
      playSound("tap", save.muted);
    },
    hatch: (id) => {
      unlockAudio();
      const now = Date.now();
      const save = hatchHomie(fresh(), id, now);
      // Give them a minute to exist before anything happens to them.
      if (save.situations.told === 0) save.situations = { ...save.situations, nextMs: now + 45_000 };
      commit(save, { view: "care", feedOpen: false, recap: null, speech: null, toast: null, joy: get().joy + 1 });
      playSound("hatch", save.muted);
    },
    act: (action, foodId) => {
      unlockAudio();
      const save = fresh();
      const result = applyAction(save, save.activeId, action, foodId);
      commit(result.save, { feedOpen: false, joy: get().joy + 1 });
      say(result.toast, result.speech);
      playSound(result.sound, result.save.muted);
    },
    dismissRecap: () => {
      const save = withViewed(get().save, get().save.activeId);
      set({ save, recap: null });
      keep(save);
    },
    setView: (view) => set({ view, feedOpen: false }),
    setFeed: (feedOpen) => {
      const save = get().save;
      if (save.homies[save.activeId]?.hatchedAt == null) return;
      set({ feedOpen, view: "care" });
      playSound("tap", save.muted);
    },
    toggleMute: () => {
      const save = { ...get().save, muted: !get().save.muted };
      setMuted(save.muted);
      set({ save });
      if (!save.muted) {
        unlockAudio();
        playSound("tap", false);
      }
      keep(save);
    },
    chooseClock: (clock) => {
      const save = fresh();
      if (save.clock === clock) return;
      commit(setClock(save, clock, Date.now()));
      playSound("tap", save.muted);
    },
    reset: () => {
      const save = { ...freshSave(Date.now(), get().save.clock), muted: get().save.muted, touchedAt: Date.now() };
      set({ save, recap: null, toast: null, speech: null, view: "care", feedOpen: false, joy: 0, situationOpen: false, ending: null });
      keep(save);
      void forgetAllReels();
      void forgetCloudShelf();
    },
    adopt: (profile, stage) => {
      const current = fresh();
      if (customCount(current) >= MAX_CUSTOM) return;
      const save = commit(adoptHomie(current, profile, stage), { view: "care", feedOpen: false, recap: null, joy: get().joy + 1 });
      say(`${profile.name} moved in.`);
      playSound("hatch", save.muted);
      void publishHomie(save.activeId, save.homies[save.activeId]!);
    },
    release: (id) => {
      commit(releaseHomie(fresh(), id), { view: "care", feedOpen: false, speech: null, toast: null, recap: null, situationOpen: false, ending: null });
      void forgetHomieReels(id);
      void forgetCloudHomie(id);
    },
    setPersona: (id, persona) => {
      const save = fresh();
      const h = save.homies[id];
      // Once someone runs their own Homie, this is theirs to pick.
      if (!h?.profile || h.friend?.status === "claimed") return;
      commit({ ...save, homies: { ...save.homies, [id]: { ...h, profile: { ...h.profile, persona } } } });
    },
    invite: async (id) => {
      const homie = get().save.homies[id];
      const keeperId = readKeeperId();
      if (!homie?.profile || !keeperId) return { ok: false, error: "They're not ready for that yet." };
      if (!(await publishHomie(id, homie))) return { ok: false, error: "Links need the shelf, and the shelf isn't answering." };
      const made = await makeFriendLink({ data: { keeperId, homieId: id } }).catch(() => null);
      if (!made?.ok) return { ok: false, error: "The link didn't come through. Try once more." };
      if (made.claimed) return { ok: false, error: `${nameOf(id)} already has theirs. It's their Homie now.` };
      const save = fresh();
      const now = save.homies[id];
      if (now) commit({ ...save, homies: { ...save.homies, [id]: { ...now, friend: { status: "open", flyspace: "", verified: false } } } });
      return { ok: true, url: `${window.location.origin}${BASE}friend#${made.token}` };
    },
    stirUp: async () => {
      if (get().brewing) return;
      const save = fresh();
      const id = save.activeId;
      const h = save.homies[id];
      if (!h || h.hatchedAt == null) return;
      if (save.situations.pending) {
        const theirs = save.situations.pending.homieId;
        if (theirs !== id) get().select(theirs);
        set({ situationOpen: true, ending: null });
        return;
      }
      if (h.sleeping) {
        say(`${nameOf(id)} is asleep. Nothing happens to them there that they'll discuss.`);
        return;
      }
      unlockAudio();
      let made: Arc | null = null;
      // Every third one is written for them. Homies of real people only get the hand-written ones.
      if (save.situations.told % 3 === 2 && !h.friend && !STATIC && navigator.onLine) {
        set({ brewing: true });
        const mate = Object.keys(save.homies).find((o) => o !== id && save.homies[o]!.hatchedAt != null);
        made = await writeSituation({
          data: {
            name: nameOf(id),
            bio: bioOf(id),
            job: h.profile?.job ?? "",
            home: homeOf(id).title,
            other: mate ? nameOf(mate) : "",
            traits: h.profile?.descriptors ?? [],
            facts: factsOf(save, id),
            persona: personaOf(id, h),
            height: heightOf(save, id),
            recent: save.situations.seen.slice(-8).map((key) => ARC_BY_ID.get(key.split(":")[1] ?? "")?.title ?? ""),
          },
        }).catch(() => null);
        set({ brewing: false });
      }
      const now = fresh();
      if (now.activeId !== id) return;
      commit(begin(now, id, Date.now(), made ?? undefined), { situationOpen: true, ending: null, view: "care", feedOpen: false });
      playSound("talk", now.muted);
    },
    openSituation: (situationOpen) => set(situationOpen ? { situationOpen } : { situationOpen, ending: null }),
    answer: (index) => {
      const save = fresh();
      const result = choose(save, index, Date.now());
      if (result.save === save) return;
      const next = result.ending ? note(result.save, result.ending.homieId, result.ending.text) : result.save;
      commit(next, { ending: result.ending, joy: get().joy + 1 });
      playSound(result.ending ? "play" : "tap", next.muted);
    },
    useShelf: async (code) => {
      const previous = readKeeperId();
      if (!setKeeperId(code)) return { ok: false, error: "That shelf code doesn't look right." };
      const news = await syncKeeper(read, fromCloud, "cloud");
      if (news === null) {
        setKeeperId(previous);
        return { ok: false, error: "The shelf didn't answer. Nothing changed on this phone." };
      }
      welcome(news);
      return { ok: true, arrived: news.arrived };
    },
  };
});
