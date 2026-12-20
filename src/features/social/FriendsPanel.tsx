import { useState } from "react";
import { Check, Copy, MessageCircle, Sparkles, UserPlus, Users, X } from "lucide-react";
import { shortShelf } from "./storage";
import { useSocial } from "./store";

export function FriendsPanel({ onReturnToStage }: { onReturnToStage: () => void }) {
  const snapshot = useSocial((s) => s.snapshot);
  const addFriend = useSocial((s) => s.addFriend);
  const acceptFriend = useSocial((s) => s.acceptFriend);
  const removeFriend = useSocial((s) => s.removeFriend);
  const openDmWithFriend = useSocial((s) => s.openDmWithFriend);
  const viewFriendProfile = useSocial((s) => s.viewFriendProfile);
  const sendVisitWave = useSocial((s) => s.sendVisitWave);

  const [nameInput, setNameInput] = useState("");
  const [shelfInput, setShelfInput] = useState("");
  const [note, setNote] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const pending = snapshot.friends.filter((f) => f.status === "pending_in");
  const accepted = snapshot.friends.filter((f) => f.status === "accepted");

  function handleAdd(event: React.FormEvent) {
    event.preventDefault();
    const res = addFriend({ nameOrHandle: nameInput, shelfCode: shelfInput });
    if (!res.ok) {
      setNote(res.error);
      return;
    }
    setNameInput("");
    setShelfInput("");
    setNote(`Added ${res.friend.displayName} (${res.friend.handle}) to your crew.`);
  }

  function copyMyShelf() {
    if (!snapshot.keeperId) return;
    void navigator.clipboard?.writeText(snapshot.keeperId).then(
      () => {
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      },
      () => setNote("Copy your shelf code manually from Settings."),
    );
  }

  return (
    <div className="space-y-3 pb-2">
      <div className="rounded-2xl bg-paper px-3.5 py-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="font-display text-base text-ink">Your Shelf Invite</p>
            <p className="font-mono text-xs text-ink-soft">{shortShelf(snapshot.keeperId)}</p>
          </div>
          <button
            type="button"
            onClick={copyMyShelf}
            className="flex min-h-10 items-center gap-1.5 rounded-xl bg-cream px-3 text-xs font-semibold text-ink"
          >
            {copied ? <Check className="size-3.5 text-sage" /> : <Copy className="size-3.5 text-tomato" />}
            {copied ? "Copied" : "Copy code"}
          </button>
        </div>
      </div>

      <form onSubmit={handleAdd} className="rounded-2xl bg-paper px-3.5 py-3">
        <p className="flex items-center gap-1.5 font-display text-base text-ink">
          <UserPlus className="size-4 text-tomato" aria-hidden />
          Add a Homie
        </p>
        <div className="mt-2 grid gap-2">
          <input
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            placeholder="@handle or name (e.g. @carytown)"
            className="min-h-10 w-full rounded-xl bg-cream px-3 text-sm text-ink placeholder:text-ink-soft"
          />
          <input
            value={shelfInput}
            onChange={(e) => setShelfInput(e.target.value)}
            placeholder="Optional k+32hex shelf code"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            className="min-h-10 w-full rounded-xl bg-cream px-3 font-mono text-xs text-ink placeholder:font-sans placeholder:text-ink-soft"
          />
          <button
            type="submit"
            className="min-h-10 rounded-xl bg-tomato font-display text-sm text-paper"
          >
            Connect friend
          </button>
        </div>
        {note && <p className="mt-2 text-xs text-ink-soft">{note}</p>}
      </form>

      {pending.length > 0 && (
        <section aria-label="Pending requests" className="space-y-2">
          <p className="px-1 font-display text-xs tracking-wide text-ink-soft uppercase">
            Friend Requests ({pending.length})
          </p>
          {pending.map((friend) => (
            <div key={friend.id} className="flex items-center gap-3 rounded-2xl bg-paper px-3 py-2.5">
              <img src={friend.avatarSrc} alt="" className="size-11 shrink-0 rounded-xl bg-cream object-contain p-1" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-base leading-tight text-ink">{friend.displayName}</p>
                <p className="truncate text-xs text-ink-soft">{friend.handle} · {friend.statusText}</p>
              </div>
              <button
                type="button"
                onClick={() => acceptFriend(friend.id)}
                className="flex min-h-9 items-center gap-1 rounded-xl bg-sage px-2.5 text-xs font-semibold text-paper"
              >
                <Check className="size-3.5" />
                Accept
              </button>
              <button
                type="button"
                onClick={() => removeFriend(friend.id)}
                aria-label={`Decline ${friend.displayName}`}
                className="flex size-9 items-center justify-center rounded-xl bg-cream text-ink-soft"
              >
                <X className="size-4" />
              </button>
            </div>
          ))}
        </section>
      )}

      <section aria-label="Your crew" className="space-y-2">
        <p className="flex items-center gap-1.5 px-1 font-display text-xs tracking-wide text-ink-soft uppercase">
          <Users className="size-3.5" aria-hidden />
          Your Crew ({accepted.length})
        </p>
        {accepted.map((friend) => (
          <div key={friend.id} className="rounded-2xl bg-paper px-3 py-3">
            <div className="flex items-center gap-3">
              <div className="relative shrink-0">
                <img src={friend.avatarSrc} alt="" className="size-12 rounded-xl bg-cream object-contain p-1" />
                {friend.online && (
                  <span
                    className="absolute -right-0.5 -bottom-0.5 size-3 rounded-full border-2 border-paper bg-sage"
                    aria-label="Online"
                  />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-base leading-tight text-ink">{friend.displayName}</p>
                <p className="truncate text-xs text-ink-soft">{friend.handle}</p>
                <p className="mt-0.5 truncate text-xs text-ink">{friend.statusText}</p>
              </div>
            </div>
            <div className="mt-2.5 grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => viewFriendProfile(friend.id)}
                className="min-h-9 rounded-xl bg-cream text-xs font-semibold text-ink"
              >
                MySpace
              </button>
              <button
                type="button"
                onClick={() => openDmWithFriend(friend.id)}
                className="flex min-h-9 items-center justify-center gap-1 rounded-xl bg-cream text-xs font-semibold text-ink"
              >
                <MessageCircle className="size-3.5 text-tomato" />
                Message
              </button>
              <button
                type="button"
                onClick={() => {
                  sendVisitWave(friend.id);
                  onReturnToStage();
                }}
                className="flex min-h-9 items-center justify-center gap-1 rounded-xl bg-sage-soft text-xs font-semibold text-sage"
              >
                <Sparkles className="size-3.5" />
                Wave
              </button>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
