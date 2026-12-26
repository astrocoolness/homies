import { useEffect, useRef, useState } from "react";
import { Camera, Share2, Sparkles, X } from "lucide-react";
import { nameOf, portraitOf } from "@/game/content";
import { STATIC } from "@/lib/base";
import { takeMoment } from "@/game/moments";
import { sendCard, storyCard } from "@/game/photo";
import { scene } from "@/game/situations/engine";
import type { Ending } from "@/game/situations/types";
import { useHomies } from "@/game/store";

/** The line on the Care screen: something is going on, or could be. */
export function SituationTeaser() {
  const save = useHomies((s) => s.save);
  const brewing = useHomies((s) => s.brewing);
  const stirUp = useHomies((s) => s.stirUp);
  const now = scene(save);
  const theirs = now && now.homieId !== save.activeId;
  return (
    <button
      type="button"
      onClick={() => void stirUp()}
      disabled={brewing}
      className={
        now
          ? "mt-3 w-full rounded-2xl bg-paper px-3 py-3 text-left ring-2 ring-tomato"
          : "mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-cream-2 px-3 font-display text-ink disabled:opacity-60"
      }
    >
      {now ? (
        <>
          <span className="font-display text-xs tracking-wide text-tomato-deep">{theirs ? `Meanwhile, ${nameOf(now.homieId)}` : "Something's happened"}</span>
          <span className="mt-0.5 line-clamp-2 text-pretty text-sm text-ink">{now.story[now.story.length - 1]}</span>
        </>
      ) : (
        <>
          <Sparkles className="size-4 text-tomato" aria-hidden />
          {brewing ? "Something's brewing..." : "Make something happen"}
        </>
      )}
    </button>
  );
}

/** How far up they are. It only goes one way. */
function Rung({ n, chapter }: { n: number | undefined; chapter?: string }) {
  const text = chapter ?? (n ? `${n} of 100` : "");
  return text ? <p className="font-display text-sm text-tomato-deep">{text}</p> : null;
}

function Close({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-label="Close" className="flex size-11 shrink-0 items-center justify-center rounded-full bg-cream text-ink">
      <X className="size-5" />
    </button>
  );
}

export function SituationSheet() {
  const save = useHomies((s) => s.save);
  const ending = useHomies((s) => s.ending);
  const answer = useHomies((s) => s.answer);
  const open = useHomies((s) => s.openSituation);
  const sheet = useRef<HTMLDivElement>(null);
  const now = ending ? null : scene(save);
  const step = ending ? "end" : now ? `${now.uid}-${now.story.length}` : "none";

  useEffect(() => {
    sheet.current?.focus();
    sheet.current?.scrollTo({ top: 0 });
  }, [step]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && open(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (!ending && !now) return null;
  return (
    <div className="absolute inset-0 z-30 flex items-end bg-ink/40 p-1 md:rounded-[2rem]" role="dialog" aria-modal="true" aria-label={ending?.title ?? now?.title}>
      <div ref={sheet} tabIndex={-1} className="pop-in max-h-full w-full overflow-y-auto rounded-3xl bg-paper p-5 outline-none">
        {ending ? (
          <End key={ending.uid} ending={ending} onClose={() => open(false)} />
        ) : (
          now && (
            <>
              <div className="flex items-start justify-between gap-3">
                <div className="pt-1">
                  <Rung n={now.rung} chapter={now.chapter} />
                  <h2 className="font-display text-3xl leading-tight text-balance text-ink">{now.title}</h2>
                </div>
                <Close onClick={() => open(false)} />
              </div>
              {now.story.map((line, index) => (
                <p key={line} className={index === now.story.length - 1 ? "mt-3 text-pretty text-lg leading-snug text-ink" : "mt-3 text-pretty text-sm text-ink-soft"}>
                  {line}
                </p>
              ))}
              <div className="mt-5 grid gap-2">
                {now.choices.map((choice) => (
                  <button
                    key={choice.index}
                    type="button"
                    onClick={() => answer(choice.index)}
                    className={
                      choice.again
                        ? "min-h-12 rounded-2xl bg-sage-soft px-4 py-2 text-left font-display text-ink active:scale-[0.99]"
                        : "min-h-12 rounded-2xl bg-cream-2 px-4 py-2 text-left font-display text-ink active:scale-[0.99]"
                    }
                  >
                    {choice.label}
                  </button>
                ))}
              </div>
            </>
          )
        )}
      </div>
    </div>
  );
}

function End({ ending, onClose }: { ending: Ending; onClose: () => void }) {
  const homie = useHomies((s) => s.save.homies[ending.homieId]);
  const stirUp = useHomies((s) => s.stirUp);
  const brewing = useHomies((s) => s.brewing);
  const [shot, setShot] = useState<{ url: string; blob: Blob } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => () => void (shot && URL.revokeObjectURL(shot.url)), [shot]);

  async function photo() {
    if (!homie || busy) return;
    setBusy(true);
    setError(null);
    try {
      const reel = await takeMoment(ending.homieId, homie, ending.title, ending.shot);
      setShot({ url: URL.createObjectURL(reel.blob), blob: reel.blob });
    } catch (err) {
      setError(err instanceof Error ? err.message.slice(0, 160) : "The photo didn't come out.");
    } finally {
      setBusy(false);
    }
  }

  async function share() {
    const image = shot?.url ?? (homie ? portraitOf(ending.homieId, homie.stage) : "");
    if (!image) return;
    try {
      await sendCard(await storyCard({ image, whole: !shot, title: ending.title, story: ending.story, text: ending.text, homie: nameOf(ending.homieId) }), ending.title);
    } catch {
      setError("That didn't save. Try once more.");
    }
  }

  return (
    <>
      <div className="flex items-start justify-between gap-3">
        <div className="pt-1">
          <Rung n={ending.rung} chapter={ending.chapter} />
          <h2 className="font-display text-3xl leading-tight text-balance text-ink">{ending.title}</h2>
        </div>
        <Close onClick={onClose} />
      </div>
      {shot && (
        shot.blob.type.startsWith("video/") ? (
          <video src={shot.url} autoPlay loop muted playsInline className="mt-3 aspect-[4/3] w-full rounded-2xl object-cover" />
        ) : (
          <img src={shot.url} alt={`${nameOf(ending.homieId)}, ${ending.shot}`} className="mt-3 aspect-[4/3] w-full rounded-2xl object-cover" />
        )
      )}
      {!shot && ending.story.map((line) => (
        <p key={line} className="mt-3 text-pretty text-sm text-ink-soft">
          {line}
        </p>
      ))}
      <p className="mt-3 text-pretty text-lg leading-snug text-ink">{ending.text}</p>
      {ending.kicker && <p className="mt-3 text-pretty text-sm text-ink-soft">{ending.kicker}</p>}
      {ending.learned && (
        <p className="mt-4 rounded-2xl bg-sage-soft px-3 py-2 text-sm text-ink">
          <span className="font-display">Now true.</span> {ending.learned}
        </p>
      )}
      {error && <p className="mt-3 text-pretty text-sm text-tomato-deep">{error}</p>}
      <div className="mt-5 grid grid-cols-2 gap-2">
        {STATIC || (shot && !shot.blob.type.startsWith("video/")) ? (
          <button type="button" onClick={() => void share()} className="flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-cream-2 font-display text-ink">
            <Share2 className="size-4 text-tomato" aria-hidden /> Share
          </button>
        ) : (
          <button type="button" onClick={() => void photo()} disabled={busy || !!shot} className="flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-cream-2 font-display text-ink disabled:opacity-60">
            <Camera className="size-4 text-tomato" aria-hidden /> {busy ? "Developing..." : "Get the photo"}
          </button>
        )}
        <button type="button" onClick={() => void stirUp()} disabled={brewing} className="min-h-12 rounded-2xl bg-tomato-deep font-display text-paper disabled:opacity-60">
          {brewing ? "Brewing..." : "What else?"}
        </button>
      </div>
    </>
  );
}
