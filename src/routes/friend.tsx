import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { BadgeCheck, Camera } from "lucide-react";
import { FLYSPACE_URL, checkFlyspace, claimFriendLink, openFriendLink, saveFriendCard, takeDownFriend } from "@/game/friends";
import type { FriendCard } from "@/game/friends.server";
import { mintHomie } from "@/game/mint";
import { REFERENCE_PX, fitFile, fitImage } from "@/game/photo";
import { DESCRIPTORS } from "@/game/sheet";
import { PersonaPicker } from "@/components/homies/PersonaPicker";

export const Route = createFileRoute("/friend")({
  // The link is a key. Keep it out of search engines and referrers.
  head: () => ({
    meta: [
      { title: "Your Homie" },
      { name: "robots", content: "noindex, nofollow" },
      { name: "referrer", content: "no-referrer" },
    ],
  }),
  component: FriendPage,
});

type Phase = "opening" | "gone" | "down" | "offer" | "edit" | "removed";

/** The key to this Homie stays in this browser, beside the link that opened it. */
const slot = (token: string) => `homies.friend.${token.slice(0, 12)}`;

function keep(token: string, secret: string | null) {
  try {
    if (secret) localStorage.setItem(slot(token), secret);
    else localStorage.removeItem(slot(token));
  } catch {
    /* it still works until the page closes */
  }
}

function recall(token: string) {
  try {
    return localStorage.getItem(slot(token)) ?? "";
  } catch {
    return "";
  }
}

const field = "mt-1 min-h-12 w-full rounded-2xl bg-paper px-3 text-ink";

function FriendPage() {
  const [token, setToken] = useState("");
  const [secret, setSecret] = useState("");
  const [phase, setPhase] = useState<Phase>("opening");
  const [card, setCard] = useState<FriendCard | null>(null);
  const [busy, setBusy] = useState<null | "claim" | "save" | "draw" | "check" | "remove">(null);
  const [note, setNote] = useState<string | null>(null);
  const [asking, setAsking] = useState(false);

  useEffect(() => {
    const key = window.location.hash.slice(1);
    if (!/^[A-Za-z0-9_-]{32}$/.test(key)) {
      setPhase("gone");
      return;
    }
    const mine = recall(key);
    setToken(key);
    setSecret(mine);
    void openFriendLink({ data: { token: key, secret: mine } })
      .then((res) => {
        if (!res.ok) return setPhase("down");
        setCard(res.card);
        setPhase(res.card ? (res.card.mine ? "edit" : "offer") : "gone");
      })
      .catch(() => setPhase("down"));
  }, []);

  function change(patch: Partial<FriendCard>) {
    setCard((now) => (now ? { ...now, ...patch } : now));
    setNote(null);
  }

  async function run(kind: NonNullable<typeof busy>, work: () => Promise<void>) {
    if (busy) return;
    setBusy(kind);
    setNote(null);
    try {
      await work();
    } catch (err) {
      setNote(err instanceof Error ? err.message.slice(0, 160) : "That didn't work. Try once more.");
    } finally {
      setBusy(null);
    }
  }

  const claim = () =>
    run("claim", async () => {
      const res = await claimFriendLink({ data: { token, secret: "" } });
      if (!res.ok) throw new Error("The house isn't answering. Try again in a bit.");
      if (!res.card) {
        setPhase("gone");
        return;
      }
      keep(token, res.secret);
      setSecret(res.secret);
      setCard(res.card);
      setPhase("edit");
    });

  async function save(portrait = "") {
    if (!card) return false;
    const res = await saveFriendCard({
      data: {
        token,
        secret,
        portrait,
        flyspace: card.flyspace,
        patch: { name: card.name, bio: card.bio, job: card.job, home: card.home, descriptors: card.descriptors, persona: card.persona },
      },
    });
    if (!res.ok || !res.card) throw new Error("That didn't save. Check the FlySpace name and try once more.");
    setCard(res.card);
    return true;
  }

  const redraw = (file: File | undefined) => {
    if (!file || !card) return;
    void run("draw", async () => {
      const photo = await fitFile(file, REFERENCE_PX, 0.88);
      const drawn = await mintHomie({
        data: { name: card.name, descriptors: card.descriptors, home: card.home, days: card.job, habit: card.bio, stage: "adult", neighbors: [], imageDataUrl: photo },
      });
      if (!drawn.ok) throw new Error(drawn.error);
      await save(await fitImage(drawn.profile.portrait, 512, 0.8));
      setNote("That's you now. Your photo wasn't kept.");
    });
  };

  const check = () =>
    run("check", async () => {
      await save();
      const res = await checkFlyspace({ data: { token, secret } });
      const result = res.ok ? res.result : "off";
      if (result === "verified") change({ flyspaceVerified: true });
      setNote(
        {
          verified: "Linked. You can take the code off your page now.",
          "no-page": "There's no FlySpace page with that name.",
          "no-code": "The code isn't on your page yet. Add it to About Me, save, then check again.",
          missing: "Add your FlySpace name first.",
          off: "Checking isn't switched on yet. Your page is still linked, marked as not checked.",
        }[result],
      );
    });

  const remove = () =>
    run("remove", async () => {
      const res = await takeDownFriend({ data: { token, secret } });
      if (!res.ok || !res.removed) throw new Error("That didn't go through. Try once more.");
      keep(token, null);
      setPhase("removed");
    });

  return (
    <main className="flex min-h-dvh justify-center bg-desk md:items-center md:py-6">
      <section className="w-full max-w-[440px] bg-cream px-4 pt-4 pb-[max(2rem,env(safe-area-inset-bottom))] md:rounded-[2rem]">
        <p className="font-display text-2xl leading-none text-ink">HOMIES</p>
        {phase === "opening" && <p className="mt-8 text-ink-soft">Knocking...</p>}
        {phase === "down" && <Message title="No answer" text="The house isn't answering right now. Your link still works, so try it again later." />}
        {phase === "gone" && <Message title="Nobody by that name" text="This link was used on another phone, replaced by a newer one, or ran out after 30 days. Ask whoever sent it for a new one." />}
        {phase === "removed" && <Message title="All gone" text="The Homie, its portrait and its photos are deleted. It leaves their house the next time they open the app." />}

        {card && (phase === "offer" || phase === "edit") && (
          <>
            <img src={card.portrait} alt={`${card.name} as a Homie`} className="mx-auto mt-4 h-52 w-auto rounded-3xl object-contain" />
            <h1 className="mt-3 text-center font-display text-4xl leading-none text-ink">{card.name}</h1>
          </>
        )}

        {card && phase === "offer" && (
          <>
            <p className="mt-3 text-center text-pretty text-lg text-ink">Somebody you know made you a Homie. It lives in their house and gets into things.</p>
            <p className="mt-3 rounded-2xl bg-paper p-3 text-pretty text-ink-soft">{card.bio}</p>
            <button type="button" onClick={() => void claim()} disabled={!!busy} className="mt-5 min-h-14 w-full rounded-2xl bg-tomato-deep font-display text-xl text-paper disabled:opacity-60">
              {busy === "claim" ? "Making it yours..." : "That's me. Make it mine"}
            </button>
            <p className="mt-2 text-center text-pretty text-sm text-ink-soft">After this, only you can change how you're described.</p>
          </>
        )}

        {card && phase === "edit" && (
          <form
            className="mt-4"
            onSubmit={(event) => {
              event.preventDefault();
              void run("save", async () => {
                await save();
                setNote("Saved. They'll see it the next time they open the app.");
              });
            }}
          >
            <label className="flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-cream-2 font-display text-ink focus-within:outline-2 focus-within:outline-tomato">
              <Camera className="size-4 text-tomato" aria-hidden />
              {busy === "draw" ? "Drawing you..." : "Redraw me from my own photo"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                disabled={!!busy}
                onChange={(event) => {
                  redraw(event.target.files?.[0]);
                  event.target.value = "";
                }}
              />
            </label>
            <label className="mt-4 block font-display text-sm text-ink">
              Name
              <input value={card.name} maxLength={16} onChange={(e) => change({ name: e.target.value })} className={field} />
            </label>
            <label className="mt-4 block font-display text-sm text-ink">
              About you, in your words
              <textarea value={card.bio} maxLength={140} rows={3} onChange={(e) => change({ bio: e.target.value })} className={`${field} py-3 font-sans`} />
            </label>
            <label className="mt-4 block font-display text-sm text-ink">
              What you do all day, the way a friend would put it
              <input value={card.job} maxLength={80} onChange={(e) => change({ job: e.target.value })} className={field} />
            </label>
            <label className="mt-4 block font-display text-sm text-ink">
              Where you live, roughly
              <input value={card.home} maxLength={42} onChange={(e) => change({ home: e.target.value })} className={field} />
            </label>
            <p className="mt-4 font-display text-sm text-ink">Two to five that are true</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {DESCRIPTORS.map((trait) => {
                const on = card.descriptors.includes(trait);
                return (
                  <button
                    key={trait}
                    type="button"
                    aria-pressed={on}
                    onClick={() => change({ descriptors: on ? card.descriptors.filter((d) => d !== trait) : [...card.descriptors, trait].slice(0, 5) })}
                    className={`min-h-11 rounded-full px-3 font-display text-sm ${on ? "bg-paper text-ink ring-2 ring-tomato" : "bg-cream-2 text-ink-soft"}`}
                  >
                    {trait}
                  </button>
                );
              })}
            </div>

            <PersonaPicker value={card.persona || undefined} onPick={(persona) => change({ persona })} title="What kind of person you are" note="This decides what happens to you. Whoever made you may have guessed." />

            <div className="mt-6 rounded-2xl bg-paper p-3">
              <label className="block font-display text-sm text-ink">
                Your FlySpace name
                <input
                  value={card.flyspace}
                  maxLength={40}
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  placeholder="the last part of your page's address"
                  onChange={(e) => change({ flyspace: e.target.value.trim(), flyspaceVerified: false })}
                  className="mt-1 min-h-12 w-full rounded-2xl bg-cream px-3 text-ink"
                />
              </label>
              {card.flyspace &&
                (card.flyspaceVerified ? (
                  <p className="mt-2 flex items-center gap-1.5 text-sm text-ink">
                    <BadgeCheck className="size-4 text-sage" aria-hidden />
                    <a href={`${FLYSPACE_URL}/${encodeURIComponent(card.flyspace)}`} target="_blank" rel="noreferrer" className="text-sage underline underline-offset-4">
                      @{card.flyspace}
                    </a>
                    is you.
                  </p>
                ) : (
                  <>
                    <p className="mt-2 text-pretty text-sm text-ink-soft">
                      To prove it's yours, put <span className="font-mono text-ink">{card.flyspaceCode}</span> anywhere in About Me on FlySpace, then check.
                    </p>
                    <button type="button" onClick={() => void check()} disabled={!!busy} className="mt-2 min-h-11 w-full rounded-2xl bg-cream-2 font-display text-ink disabled:opacity-60">
                      {busy === "check" ? "Looking..." : "Check my page"}
                    </button>
                  </>
                ))}
            </div>
            <button
              type="submit"
              disabled={!!busy || card.name.trim().length < 2 || card.descriptors.length < 2}
              className="mt-4 min-h-14 w-full rounded-2xl bg-tomato-deep font-display text-xl text-paper disabled:opacity-50"
            >
              {busy === "save" ? "Saving..." : "Save"}
            </button>
          </form>
        )}

        {note && (
          <p role="status" className="mt-3 text-pretty text-center text-sm text-ink">
            {note}
          </p>
        )}

        {card && (phase === "offer" || phase === "edit") && (
          <div className="mt-8 text-center">
            {asking ? (
              <>
                <p className="text-pretty text-ink">This deletes your Homie, its portrait and its photos for good. You don't have to say why.</p>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <button type="button" onClick={() => setAsking(false)} className="min-h-12 rounded-2xl bg-cream-2 font-display text-ink">
                    Never mind
                  </button>
                  <button type="button" onClick={() => void remove()} disabled={!!busy} className="min-h-12 rounded-2xl bg-ink font-display text-paper disabled:opacity-60">
                    {busy === "remove" ? "Deleting..." : "Take it down"}
                  </button>
                </div>
              </>
            ) : (
              <button type="button" onClick={() => setAsking(true)} className="min-h-11 text-sm text-ink-soft underline decoration-line underline-offset-4">
                I'd rather not be a Homie
              </button>
            )}
          </div>
        )}
      </section>
    </main>
  );
}

function Message({ title, text }: { title: string; text: string }) {
  return (
    <>
      <h1 className="mt-8 font-display text-4xl text-ink">{title}</h1>
      <p className="mt-2 text-pretty text-ink-soft">{text}</p>
      <a href="/" className="mt-6 flex min-h-12 items-center justify-center rounded-2xl bg-cream-2 font-display text-ink">
        Raise some of your own
      </a>
    </>
  );
}
