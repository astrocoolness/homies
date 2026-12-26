import { useEffect, useRef, useState } from "react";
import { BadgeCheck, ImagePlus, Link2, Sparkles, X } from "lucide-react";
import { bioOf, isBuiltin, nameOf } from "@/game/content";
import { FLYSPACE_URL } from "@/game/friends";
import { inventHomie } from "@/game/invent";
import { idsOf } from "@/game/logic";
import { readKeeperId } from "@/game/keeper";
import { mintHomie } from "@/game/mint";
import { originalStylePortrait } from "@/game/cast";
import { randomFacts } from "@/game/characters";
import { STATIC } from "@/lib/base";
import { personaInfo, personaOf, type PersonaId } from "@/game/personas";
import { REFERENCE_PX, fitFile, fitImage } from "@/game/photo";
import { DESCRIPTORS, cleanName, clip, templateSheet } from "@/game/sheet";
import { PersonaPicker } from "./PersonaPicker";
import { useHomies } from "@/game/store";
import type { Clock, CustomProfile, HomieId, Stage } from "@/game/types";
import { STAGES } from "@/game/types";

const STAGE_WORD: Record<Stage, string> = {
  baby: "Baby",
  kid: "Kid",
  teen: "Teen",
  adult: "Adult",
  elder: "Elder",
};

function cx(...parts: Array<string | false | undefined>) {
  return parts.filter(Boolean).join(" ");
}

const CLOCKS: { id: Clock; label: string; line: string }[] = [
  { id: "cozy", label: "Real days", line: "Their day is your day. Check in a couple of times." },
  { id: "fast", label: "Fast days", line: "A day takes 24 minutes. Best if you stick around." },
];

export function SettingsSheet({
  creating,
  onClose,
  onCreate,
  onList,
}: {
  creating: boolean;
  onClose: () => void;
  onCreate: () => void;
  onList: () => void;
}) {
  const save = useHomies((s) => s.save);
  const release = useHomies((s) => s.release);
  const adopt = useHomies((s) => s.adopt);
  const openShelf = useHomies((s) => s.useShelf);
  const [confirm, setConfirm] = useState<string | null>(null);
  const [shelf, setShelf] = useState("");
  const [paste, setPaste] = useState("");
  const [shelfNote, setShelfNote] = useState<string | null>(null);
  const chooseClock = useHomies((s) => s.chooseClock);
  const reset = useHomies((s) => s.reset);
  const [armed, setArmed] = useState(false);
  const made = idsOf(save).filter((id) => id.startsWith("c")).length;

  useEffect(() => {
    setShelf(readKeeperId());
  }, []);

  return (
    <div className="absolute inset-0 z-30 flex flex-col bg-cream px-4 pt-4 pb-4">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-3xl text-ink">{creating ? "New Homie" : "Settings"}</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close settings"
          className="flex size-11 items-center justify-center rounded-full bg-paper text-ink"
        >
          <X className="size-5" />
        </button>
      </div>
      {creating ? (
        <Maker
          full={made >= 4}
          neighbors={idsOf(save)
            .filter((id) => save.homies[id].hatchedAt != null)
            .map((id) => nameOf(id))}
          onDone={(profile, stage) => {
            adopt(profile, stage);
            onClose();
          }}
          onBack={onList}
        />
      ) : (
        <div className="mt-4 min-h-0 flex-1 overflow-y-auto">
          <button
            type="button"
            onClick={onCreate}
            disabled={made >= 4}
            className="min-h-12 w-full rounded-2xl bg-tomato-deep font-display text-lg text-paper disabled:opacity-50"
          >
            {made >= 4 ? "The house is full" : "Make a Homie"}
          </button>
          <fieldset className="mt-4 rounded-2xl bg-paper p-3">
            <legend className="float-left mb-2 font-display text-lg text-ink">How time passes</legend>
            <div className="clear-both grid grid-cols-2 gap-2">
              {CLOCKS.map((clock) => {
                const on = save.clock === clock.id;
                return (
                  <button
                    key={clock.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => chooseClock(clock.id)}
                    className={cx("min-h-20 rounded-2xl px-3 py-2 text-left", on ? "bg-sage-soft ring-2 ring-sage" : "bg-cream")}
                  >
                    <span className="block font-display text-ink">{clock.label}</span>
                    <span className="mt-0.5 block text-sm leading-snug text-ink-soft">{clock.line}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>
          <p className="mt-4 text-sm text-ink-soft">
            The house starts with two Homies, picked from a few hundred. There's room for four more: make one from a photo, or hit Surprise me.
          </p>
          <ul className="mt-4 space-y-2">
            {idsOf(save).map((id) => {
              const homie = save.homies[id];
              return (
                <li key={id} className="rounded-2xl bg-paper px-3 py-3">
                  <p className="font-display text-lg text-ink">{nameOf(id)}</p>
                  <p className="text-sm text-pretty text-ink-soft">{bioOf(id)}</p>
                  {homie.profile && homie.friend?.status !== "claimed" && <PersonaRow id={id} />}
                  {id.startsWith("c") && !STATIC && <FriendRow id={id} />}
                  {!isBuiltin(id) && idsOf(save).length > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm === id) {
                          release(id);
                          setConfirm(null);
                        } else setConfirm(id);
                      }}
                      className="mt-2 min-h-11 text-sm text-ink-soft underline decoration-line underline-offset-4"
                    >
                      {confirm === id ? `Let ${nameOf(id)} go?` : "Let them go"}
                    </button>
                  )}
                  {homie.hatchedAt == null && <p className="mt-1 text-sm text-ink-soft">Still an egg.</p>}
                </li>
              );
            })}
          </ul>
          {!STATIC && <div className="mt-4 rounded-2xl bg-paper px-3 py-3">
            <p className="font-display text-lg text-ink">Shelf</p>
            <p className="text-sm text-pretty text-ink-soft">
              Everyone here, with their photos and stories, is kept under this code. Paste it on another phone to open the same house. It works like a password, so only share it with yourself.
            </p>
            <p className="mt-2 break-all font-mono text-xs text-ink">{shelf}</p>
            <div className="mt-2 flex gap-2">
              <button
                type="button"
                className="min-h-11 flex-1 rounded-2xl bg-cream text-sm text-ink"
                onClick={() => {
                  if (!shelf) return;
                  void navigator.clipboard?.writeText(shelf).then(
                    () => setShelfNote("Code copied."),
                    () => setShelfNote("Couldn't copy. Select the code instead."),
                  );
                }}
              >
                Copy code
              </button>
            </div>
            <label className="mt-3 block text-sm text-ink-soft" htmlFor="shelf-code">
              Open a shelf
            </label>
            <input
              id="shelf-code"
              value={paste}
              onChange={(event) => setPaste(event.target.value)}
              placeholder="Paste a shelf code"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              className="mt-1 min-h-12 w-full rounded-2xl bg-cream px-3 text-sm text-ink"
            />
            <button
              type="button"
              className="mt-2 min-h-11 w-full rounded-2xl bg-tomato-deep font-display text-lg text-paper"
              onClick={() => {
                void openShelf(paste).then((result) => {
                  if (!result.ok) {
                    setShelfNote(result.error);
                    return;
                  }
                  setShelf(readKeeperId());
                  setPaste("");
                  setShelfNote(result.arrived.length ? "Shelf opened." : "This phone is on that shelf.");
                });
              }}
            >
              Open that shelf
            </button>
            {shelfNote ? <p className="mt-2 text-sm text-ink-soft">{shelfNote}</p> : null}
          </div>}
          <div className="mt-6 pb-4">
            {armed ? (
              <div className="rounded-2xl bg-paper p-3">
                <p className="text-pretty text-ink">
                  This lets all {idsOf(save).length} Homies go, with their photos and stories, {STATIC ? "for good" : "on this phone and on the shelf"}. It can't be undone.
                </p>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <button type="button" onClick={() => setArmed(false)} className="min-h-12 rounded-2xl bg-cream font-display text-ink">
                    Keep them
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      reset();
                      onClose();
                    }}
                    className="min-h-12 rounded-2xl bg-tomato-deep font-display text-paper"
                  >
                    Let everyone go
                  </button>
                </div>
              </div>
            ) : (
              <button type="button" onClick={() => setArmed(true)} className="min-h-11 text-sm text-ink-soft underline decoration-line underline-offset-4">
                Start over with new Homies
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function PersonaRow({ id }: { id: HomieId }) {
  const homie = useHomies((s) => s.save.homies[id]);
  const setPersona = useHomies((s) => s.setPersona);
  const [open, setOpen] = useState(false);
  const now = personaOf(id, homie);
  const info = personaInfo(now);
  return (
    <>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="mt-1 min-h-11 text-left text-sm text-ink">
        <span className="font-display">{info?.label ?? "What kind of person?"}</span>
        {info && <span className="text-ink-soft"> · {info.line}</span>}
      </button>
      {open && (
        <PersonaPicker
          value={now}
          title={`What kind of person ${nameOf(id)} is`}
          onPick={(persona) => {
            setPersona(id, persona);
            setOpen(false);
          }}
        />
      )}
    </>
  );
}

function FriendRow({ id }: { id: HomieId }) {
  const homie = useHomies((s) => s.save.homies[id]);
  const invite = useHomies((s) => s.invite);
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const name = nameOf(id);
  const tie = homie?.friend;

  if (tie?.status === "claimed") {
    return (
      <p className="mt-2 flex flex-wrap items-center gap-1.5 text-sm text-ink">
        <BadgeCheck className="size-4 text-sage" aria-hidden />
        {name} runs this one themself.
        {tie.flyspace && (
          <a href={`${FLYSPACE_URL}/${encodeURIComponent(tie.flyspace)}`} target="_blank" rel="noreferrer" className="text-sage underline underline-offset-4">
            @{tie.flyspace} on FlySpace{tie.verified ? "" : " (not checked)"}
          </a>
        )}
      </p>
    );
  }

  async function send() {
    if (busy) return;
    setBusy(true);
    setNote(null);
    const made = await invite(id);
    setBusy(false);
    if (!made.ok) {
      setNote(made.error);
      return;
    }
    setUrl(made.url);
    if (navigator.share) {
      await navigator.share({ title: `${name}, this is you`, text: "I made you a Homie. Open this to make it yours.", url: made.url }).catch(() => undefined);
    } else {
      await navigator.clipboard?.writeText(made.url).then(
        () => setNote("Link copied. Send it to them."),
        () => setNote("Copy the link below and send it to them."),
      );
    }
  }

  return (
    <div className="mt-2">
      <button type="button" onClick={() => void send()} disabled={busy} className="flex min-h-11 items-center gap-2 font-display text-sm text-ink disabled:opacity-60">
        <Link2 className="size-4 text-tomato" aria-hidden />
        {busy ? "Making their link..." : tie ? `Send ${name} a new link` : "A real person? Send them their Homie"}
      </button>
      {tie && !url && <p className="text-sm text-ink-soft">Waiting for {name} to open theirs. A new link replaces the old one.</p>}
      {url && <input readOnly value={url} aria-label={`${name}'s link`} onFocus={(event) => event.target.select()} className="mt-1 min-h-11 w-full rounded-xl bg-cream px-2 font-mono text-xs text-ink" />}
      {note && <p className="mt-1 text-pretty text-sm text-ink-soft">{note}</p>}
    </div>
  );
}

function Maker({
  full,
  neighbors,
  onDone,
  onBack,
}: {
  full: boolean;
  neighbors: string[];
  onDone: (profile: CustomProfile, stage: Stage) => void;
  onBack: () => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const [home, setHome] = useState("");
  const [days, setDays] = useState("");
  const [habit, setHabit] = useState("");
  const [stage, setStage] = useState<Stage>("adult");
  const [persona, setPersona] = useState<PersonaId>();
  const [photo, setPhoto] = useState<string | null>(null);
  // Upload/photo, Surprise Me, and Make Homie each own their busy state.
  // Sharing one flag made the photo flow light up "Inventing..." (and vice
  // versa) — the workflows must stay visibly and logically independent.
  const [photoBusy, setPhotoBusy] = useState(false);
  const [surpriseBusy, setSurpriseBusy] = useState(false);
  const [makeBusy, setMakeBusy] = useState(false);
  const busy = photoBusy || surpriseBusy || makeBusy;
  const [error, setError] = useState<string | null>(null);

  function toggle(trait: string) {
    setPicked((current) => {
      if (current.includes(trait)) return current.filter((item) => item !== trait);
      if (current.length >= 5) return current;
      return [...current, trait];
    });
  }

  async function onFile(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Use a JPG or PNG.");
      return;
    }
    setPhotoBusy(true);
    try {
      const fitted = await fitFile(file, REFERENCE_PX, 0.88);
      setPhoto(fitted);
      setError(null);
    } catch {
      setError("That photo didn't open. Try a JPG or PNG.");
    } finally {
      setPhotoBusy(false);
    }
  }

  async function surprise() {
    if (full || busy) return;
    setSurpriseBusy(true);
    setError(null);
    if (STATIC) {
      const facts = randomFacts(neighbors);
      onDone({ ...templateSheet(facts), name: facts.name, persona: facts.persona, portrait: originalStylePortrait(facts.name) }, facts.stage);
      return;
    }
    try {
      const result = await inventHomie({ data: { neighbors } });
      if (!result.ok) {
        setError(result.error);
        setSurpriseBusy(false);
        return;
      }
      const portrait = await fitImage(result.profile.portrait, 512, 0.8);
      onDone({ ...result.profile, portrait }, result.stage);
    } catch (err) {
      const message = err instanceof Error ? err.message : "That didn't work. Try once more.";
      setError(message.slice(0, 180));
      setSurpriseBusy(false);
    }
  }

  async function make() {
    if (full || busy) return;
    if (STATIC) {
      if (cleanName(name).length < 2) return setError("Give them a name.");
      if (picked.length < 2) return setError("Pick at least two traits.");
      if ([home, days, habit].some((line) => clip(line, 80).length < 2)) return setError("Say where they live, how they spend the day, and one habit.");
      const facts = { name: cleanName(name), descriptors: picked, home: clip(home, 80), days: clip(days, 80), habit: clip(habit, 80), stage, neighbors, persona };
      setMakeBusy(true);
      onDone({ ...templateSheet(facts), persona, portrait: photo ? await fitImage(photo, 512, 0.8) : originalStylePortrait(facts.name) }, stage);
      return;
    }
    if (!photo) {
      setError("Add a photo so they have a face.");
      return;
    }
    setMakeBusy(true);
    setError(null);
    try {
      const result = await mintHomie({
        data: { name, descriptors: picked, home, days, habit, stage, neighbors, persona, imageDataUrl: photo },
      });
      if (!result.ok) {
        setError(result.error);
        setMakeBusy(false);
        return;
      }
      const portrait = await fitImage(result.profile.portrait, 512, 0.8);
      onDone({ ...result.profile, portrait }, stage);
    } catch (err) {
      const message = err instanceof Error ? err.message : "That didn't work. Try once more.";
      setError(message.slice(0, 180));
      setMakeBusy(false);
    }
  }

  return (
    <div className="mt-3 min-h-0 flex-1 overflow-y-auto pb-2">
      <button type="button" onClick={onBack} className="min-h-11 font-display text-ink-soft">
        Back
      </button>

      <button
        type="button"
        onClick={() => void surprise()}
        disabled={busy || full}
        className="mt-2 flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-paper font-display text-lg text-ink disabled:opacity-50"
      >
        <Sparkles className="size-4 text-tomato" />
        {surpriseBusy ? "Inventing..." : "Surprise me"}
      </button>
      <p className="mt-1 text-center text-sm text-ink-soft">Someone new, with a job you didn't know was a job.</p>

      <label className="mt-4 block font-display text-sm text-ink" htmlFor="homie-name">
        Name
      </label>
      <input
        id="homie-name"
        value={name}
        maxLength={16}
        onChange={(event) => setName(event.target.value)}
        placeholder="Their name"
        className="mt-1 min-h-12 w-full rounded-2xl bg-paper px-3 text-ink"
      />

      <p className="mt-4 font-display text-sm text-ink">Who they are</p>
      <p className="text-sm text-ink-soft">Pick two to five.</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {DESCRIPTORS.map((trait) => {
          const on = picked.includes(trait);
          return (
            <button
              key={trait}
              type="button"
              aria-pressed={on}
              onClick={() => toggle(trait)}
              className={cx(
                "min-h-11 rounded-full px-3 font-display text-sm",
                on ? "bg-paper text-ink ring-2 ring-tomato" : "bg-cream-2 text-ink-soft",
              )}
            >
              {trait}
            </button>
          );
        })}
      </div>

      <PersonaPicker value={persona} onPick={setPersona} title="What kind of person" note="This decides what happens to them." />

      <Field id="homie-home" label="Where they live" value={home} onChange={setHome} placeholder="A little house with a loud cat" />
      <Field id="homie-days" label="How they spend the day" value={days} onChange={setDays} placeholder="Drives a taxi and dodges mornings" />
      <Field id="homie-habit" label="A habit that's only theirs" value={habit} onChange={setHabit} placeholder="Buys hats they don't need" />

      <p className="mt-4 font-display text-sm text-ink">They start as</p>
      <div className="mt-2 grid grid-cols-5 gap-1">
        {STAGES.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={stage === item}
            onClick={() => setStage(item)}
            className={cx(
              "min-h-11 rounded-2xl font-display text-xs",
              stage === item ? "bg-paper text-ink ring-2 ring-tomato" : "bg-cream-2 text-ink-soft",
            )}
          >
            {STAGE_WORD[item]}
          </button>
        ))}
      </div>

      <p className="mt-4 font-display text-sm text-ink">Photo</p>
      <button
        type="button"
        onClick={() => fileRef.current?.click()}
        disabled={photoBusy}
        className="mt-2 flex min-h-24 w-full items-center gap-3 rounded-2xl bg-paper px-3 text-left disabled:opacity-50"
      >
        {photo ? (
          <img src={photo} alt="" className="size-16 rounded-2xl object-cover" />
        ) : (
          <span className="flex size-16 items-center justify-center rounded-2xl bg-cream-2 text-tomato">
            <ImagePlus className="size-6" />
          </span>
        )}
        <span>
          <span className="block font-display text-ink">{photoBusy ? "Reading photo..." : photo ? "Change photo" : "Upload a photo"}</span>
          <span className="block text-sm text-ink-soft">{STATIC ? "This becomes their portrait, and stays on this device. Skip it and we'll pick one." : "We'll draw them as a Homie. The photo itself isn't kept."}</span>
        </span>
      </button>
      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(event) => {
          void onFile(event.target.files?.[0]);
          event.target.value = "";
        }}
      />

      {error && <p className="mt-3 text-pretty text-sm text-tomato-deep">{error}</p>}
      <button
        type="button"
        onClick={() => void make()}
        disabled={busy || full}
        className="mt-4 min-h-14 w-full rounded-2xl bg-tomato-deep font-display text-xl text-paper disabled:opacity-50"
      >
        {makeBusy ? "Drawing them..." : full ? "The house is full" : "Make Homie"}
      </button>
    </div>
  );
}

function Field({
  id,
  label,
  value,
  onChange,
  placeholder,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  return (
    <label className="mt-4 block" htmlFor={id}>
      <span className="font-display text-sm text-ink">{label}</span>
      <input
        id={id}
        value={value}
        maxLength={80}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1 min-h-12 w-full rounded-2xl bg-paper px-3 text-ink"
      />
    </label>
  );
}
