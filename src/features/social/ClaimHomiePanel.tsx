import { useState } from "react";
import { Check, Copy, ShieldCheck, Sparkles } from "lucide-react";
import { EGG_SRC, isBuiltin, nameOf, portraitSrc, STAGE_LABEL } from "@/game/content";
import { idsOf } from "@/game/logic";
import { useHomies } from "@/game/store";
import { shortShelf } from "./storage";
import { useSocial } from "./store";

export function ClaimHomiePanel() {
  const save = useHomies((s) => s.save);
  const snapshot = useSocial((s) => s.snapshot);
  const claimHomie = useSocial((s) => s.claimHomie);
  const clearClaim = useSocial((s) => s.clearClaim);
  const [copied, setCopied] = useState(false);

  const roster = idsOf(save);
  const currentClaim = snapshot.profile.claim;

  function copyClaimCode() {
    if (!currentClaim) return;
    const text = `${currentClaim.claimCode} | ${currentClaim.homieName} | ${snapshot.keeperId}`;
    void navigator.clipboard?.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  }

  return (
    <div className="space-y-3 pb-2">
      <div className="rounded-2xl bg-paper p-3.5">
        <p className="flex items-center gap-1.5 font-display text-lg text-ink">
          <ShieldCheck className="size-5 text-sage" />
          Claim Your Homie Identity
        </p>
        <p className="mt-1 text-xs text-pretty text-ink-soft">
          Pick any Homie on your shelf (<span className="font-mono">{shortShelf(snapshot.keeperId)}</span>) to represent you across Friends, Messenger, and your MySpace page.
        </p>

        {currentClaim && (
          <div className="mt-3 rounded-2xl bg-sage-soft p-3">
            <div className="flex items-center gap-3">
              <img src={currentClaim.portrait} alt="" className="size-14 rounded-xl bg-paper object-contain p-1" />
              <div className="min-w-0 flex-1">
                <p className="font-display text-base text-ink">{currentClaim.homieName}</p>
                <p className="font-mono text-xs font-semibold text-sage">{currentClaim.claimCode}</p>
                <p className="text-[11px] text-ink-soft">Active social avatar identity</p>
              </div>
            </div>
            <div className="mt-2.5 flex gap-2">
              <button
                type="button"
                onClick={copyClaimCode}
                className="flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-xl bg-paper text-xs font-semibold text-ink"
              >
                {copied ? <Check className="size-3.5 text-sage" /> : <Copy className="size-3.5 text-tomato" />}
                {copied ? "Receipt copied" : "Copy claim badge"}
              </button>
              <button
                type="button"
                onClick={clearClaim}
                className="min-h-9 rounded-xl bg-cream px-3 text-xs font-semibold text-ink-soft"
              >
                Unclaim
              </button>
            </div>
          </div>
        )}
      </div>

      <section className="space-y-2">
        <p className="px-1 font-display text-xs tracking-wide text-ink-soft uppercase">
          Your Shelf Homies ({roster.length})
        </p>
        {roster.map((hid) => {
          const homie = save.homies[hid];
          const hatched = homie.hatchedAt != null;
          const portrait = hatched ? portraitSrc(hid, homie.stage) : EGG_SRC;
          const isClaimed = currentClaim?.homieId === hid;
          const isCustom = !isBuiltin(hid);

          return (
            <div key={hid} className="flex items-center gap-3 rounded-2xl bg-paper px-3 py-2.5">
              <img src={portrait} alt="" className="size-13 shrink-0 rounded-xl bg-cream object-contain p-1" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <p className="truncate font-display text-base text-ink">{nameOf(hid)}</p>
                  {isCustom && (
                    <span className="inline-flex items-center gap-0.5 rounded-full bg-cream px-2 py-0.5 text-[10px] font-semibold text-tomato">
                      <Sparkles className="size-2.5" />
                      Custom
                    </span>
                  )}
                </div>
                <p className="text-xs text-ink-soft">
                  {hatched ? STAGE_LABEL[homie.stage] : "Still an egg (hatch on Stage first)"}
                </p>
              </div>
              <button
                type="button"
                disabled={!hatched}
                onClick={() =>
                  claimHomie({
                    homieId: hid,
                    homieName: nameOf(hid),
                    stage: homie.stage,
                    portrait,
                  })
                }
                className={
                  isClaimed
                    ? "min-h-9 rounded-xl bg-sage px-3 text-xs font-semibold text-paper"
                    : "min-h-9 rounded-xl bg-tomato px-3 text-xs font-semibold text-paper disabled:opacity-40"
                }
              >
                {isClaimed ? "Claimed" : "Claim"}
              </button>
            </div>
          );
        })}
      </section>
    </div>
  );
}
