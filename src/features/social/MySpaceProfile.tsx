import { useState } from "react";
import { ArrowLeft, ExternalLink, Heart, Music, Palette, Pencil, Plus, ShieldCheck, Trash2 } from "lucide-react";
import { EGG_SRC, nameOf, portraitSrc, STAGE_LABEL } from "@/game/content";
import { idsOf } from "@/game/logic";
import { useHomies } from "@/game/store";
import { shortShelf } from "./storage";
import { useSocial } from "./store";
import type { ProfileLink, ProfileThemeId } from "./types";

const THEMES: Record<ProfileThemeId, { label: string; card: string; accent: string; chip: string }> = {
  cream: {
    label: "Warm Cream",
    card: "bg-paper text-ink border-line",
    accent: "text-tomato",
    chip: "bg-cream text-ink",
  },
  vinyl: {
    label: "Midnight Vinyl",
    card: "bg-[#1f1916] text-[#f6efe4] border-[#3d312a]",
    accent: "text-[#ff7a59]",
    chip: "bg-[#312823] text-[#f6efe4]",
  },
  carytown: {
    label: "Carytown Neon",
    card: "bg-[#221734] text-[#fdf4ff] border-[#4f327a]",
    accent: "text-[#f472b6]",
    chip: "bg-[#352254] text-[#fdf4ff]",
  },
  mint: {
    label: "CRT Mint",
    card: "bg-[#122620] text-[#e6fff4] border-[#254d40]",
    accent: "text-[#5eead4]",
    chip: "bg-[#1b3a30] text-[#e6fff4]",
  },
};

export function MySpaceProfile() {
  const save = useHomies((s) => s.save);
  const snapshot = useSocial((s) => s.snapshot);
  const viewingFriendId = useSocial((s) => s.viewingFriendId);
  const viewFriendProfile = useSocial((s) => s.viewFriendProfile);
  const updateProfile = useSocial((s) => s.updateProfile);
  const addProfileLink = useSocial((s) => s.addProfileLink);
  const removeProfileLink = useSocial((s) => s.removeProfileLink);
  const toggleTopFriend = useSocial((s) => s.toggleTopFriend);
  const postWallComment = useSocial((s) => s.postWallComment);
  const openDmWithFriend = useSocial((s) => s.openDmWithFriend);

  const [editing, setEditing] = useState(false);
  const [wallInput, setWallInput] = useState("");
  const [linkLabel, setLinkLabel] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [linkPlatform, setLinkPlatform] = useState<ProfileLink["platform"]>("instagram");

  const viewingFriend = viewingFriendId
    ? snapshot.friends.find((f) => f.id === viewingFriendId) ?? null
    : null;

  const activeTheme = THEMES[viewingFriend ? viewingFriend.theme : snapshot.profile.theme];
  const roster = idsOf(save);
  const acceptedFriends = snapshot.friends.filter((f) => f.status === "accepted");
  const topFriends = acceptedFriends.filter((f) => snapshot.profile.topFriendIds.includes(f.id));

  const heroAvatar = viewingFriend
    ? viewingFriend.avatarSrc
    : snapshot.profile.claim?.portrait || portraitSrc(save.activeId, save.homies[save.activeId]?.stage ?? "adult");

  function handleWallSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!wallInput.trim()) return;
    postWallComment(wallInput);
    setWallInput("");
  }

  function handleAddLink(event: React.FormEvent) {
    event.preventDefault();
    if (!linkUrl.trim()) return;
    addProfileLink(linkPlatform, linkLabel || linkPlatform, linkUrl);
    setLinkLabel("");
    setLinkUrl("");
  }

  return (
    <div className="space-y-3 pb-2">
      {viewingFriend && (
        <button
          type="button"
          onClick={() => viewFriendProfile(null)}
          className="flex items-center gap-1.5 rounded-xl bg-paper px-3 py-2 text-xs font-semibold text-ink"
        >
          <ArrowLeft className="size-3.5" />
          Back to my MySpace page
        </button>
      )}

      <article className={`rounded-3xl border p-4 shadow-sm transition-colors ${activeTheme.card}`}>
        <div className="flex items-start gap-3">
          <img
            src={heroAvatar}
            alt=""
            className="homie-bob size-20 shrink-0 rounded-2xl bg-black/10 object-contain p-1.5"
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <h2 className="truncate font-display text-2xl leading-tight">
                {viewingFriend ? viewingFriend.displayName : snapshot.profile.displayName}
              </h2>
              {!viewingFriend && (
                <button
                  type="button"
                  onClick={() => setEditing((v) => !v)}
                  className={`flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold ${activeTheme.chip}`}
                >
                  <Pencil className="size-3" />
                  {editing ? "Done" : "Edit"}
                </button>
              )}
            </div>
            <p className="text-xs opacity-75">
              {viewingFriend ? viewingFriend.handle : snapshot.profile.handle} ·{" "}
              <span className="font-mono">{shortShelf(viewingFriend ? viewingFriend.shelfCode : snapshot.keeperId)}</span>
            </p>
            <p className={`mt-1.5 text-xs font-semibold ${activeTheme.accent}`}>
              “{viewingFriend ? viewingFriend.statusText : snapshot.profile.statusText}”
            </p>
            {!viewingFriend && snapshot.profile.claim && (
              <p className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-sage-soft px-2 py-0.5 text-[11px] font-semibold text-sage">
                <ShieldCheck className="size-3" />
                Claimed: {snapshot.profile.claim.homieName} ({snapshot.profile.claim.claimCode})
              </p>
            )}
          </div>
        </div>

        <p className="mt-3 text-sm leading-relaxed opacity-90">
          {viewingFriend ? viewingFriend.bio : snapshot.profile.bio}
        </p>

        {!viewingFriend && (
          <div className={`mt-3 flex items-center gap-2 rounded-xl px-3 py-2 text-xs ${activeTheme.chip}`}>
            <Music className={`size-3.5 shrink-0 ${activeTheme.accent}`} />
            <span className="truncate font-medium">{snapshot.profile.songVibe}</span>
          </div>
        )}

        {viewingFriend && (
          <button
            type="button"
            onClick={() => openDmWithFriend(viewingFriend.id)}
            className="mt-3 min-h-10 w-full rounded-xl bg-tomato font-display text-sm text-paper"
          >
            Message {viewingFriend.displayName}
          </button>
        )}

        {!viewingFriend && snapshot.profile.links.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {snapshot.profile.links.map((link) => (
              <a
                key={link.id}
                href={link.url}
                target="_blank"
                rel="noreferrer"
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${activeTheme.chip}`}
              >
                {link.label}
                <ExternalLink className="size-3 opacity-70" />
              </a>
            ))}
          </div>
        )}
      </article>

      {!viewingFriend && editing && (
        <section className="space-y-3 rounded-2xl bg-paper p-3.5">
          <p className="flex items-center gap-1.5 font-display text-base text-ink">
            <Palette className="size-4 text-tomato" />
            Customize MySpace
          </p>
          <div className="grid grid-cols-2 gap-1.5">
            {(Object.keys(THEMES) as ProfileThemeId[]).map((tid) => (
              <button
                key={tid}
                type="button"
                onClick={() => updateProfile({ theme: tid })}
                className={
                  snapshot.profile.theme === tid
                    ? "min-h-9 rounded-xl bg-tomato text-xs font-semibold text-paper"
                    : "min-h-9 rounded-xl bg-cream text-xs font-semibold text-ink"
                }
              >
                {THEMES[tid].label}
              </button>
            ))}
          </div>
          <div className="grid gap-2">
            <input
              value={snapshot.profile.displayName}
              onChange={(e) => updateProfile({ displayName: e.target.value })}
              placeholder="Display name"
              className="min-h-10 rounded-xl bg-cream px-3 text-sm text-ink"
            />
            <input
              value={snapshot.profile.handle}
              onChange={(e) => updateProfile({ handle: e.target.value })}
              placeholder="@handle"
              className="min-h-10 rounded-xl bg-cream px-3 text-sm text-ink"
            />
            <input
              value={snapshot.profile.statusText}
              onChange={(e) => updateProfile({ statusText: e.target.value })}
              placeholder="Current mood / status"
              className="min-h-10 rounded-xl bg-cream px-3 text-sm text-ink"
            />
            <input
              value={snapshot.profile.songVibe}
              onChange={(e) => updateProfile({ songVibe: e.target.value })}
              placeholder="Profile song / station vibe"
              className="min-h-10 rounded-xl bg-cream px-3 text-sm text-ink"
            />
            <textarea
              value={snapshot.profile.bio}
              onChange={(e) => updateProfile({ bio: e.target.value })}
              rows={2}
              placeholder="About you & your Homies shelf..."
              className="rounded-xl bg-cream px-3 py-2 text-sm text-ink"
            />
          </div>

          <form onSubmit={handleAddLink} className="space-y-1.5 border-t border-line pt-2.5">
            <p className="text-xs font-semibold text-ink-soft">Profile Links</p>
            <div className="flex gap-1.5">
              <select
                value={linkPlatform}
                onChange={(e) => setLinkPlatform(e.target.value as ProfileLink["platform"])}
                className="min-h-9 rounded-xl bg-cream px-2 text-xs text-ink"
              >
                <option value="instagram">Instagram</option>
                <option value="tiktok">TikTok</option>
                <option value="discord">Discord</option>
                <option value="spotify">Spotify</option>
                <option value="web">Website</option>
              </select>
              <input
                value={linkLabel}
                onChange={(e) => setLinkLabel(e.target.value)}
                placeholder="Label"
                className="min-h-9 w-24 rounded-xl bg-cream px-2 text-xs text-ink"
              />
              <input
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                placeholder="https://..."
                className="min-h-9 min-w-0 flex-1 rounded-xl bg-cream px-2 text-xs text-ink"
              />
              <button type="submit" aria-label="Add link" className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-tomato text-paper">
                <Plus className="size-4" />
              </button>
            </div>
            {snapshot.profile.links.map((link) => (
              <div key={link.id} className="flex items-center justify-between rounded-xl bg-cream px-2.5 py-1.5 text-xs">
                <span className="truncate text-ink">{link.label} ({link.url})</span>
                <button type="button" onClick={() => removeProfileLink(link.id)} aria-label={`Remove ${link.label}`} className="text-ink-soft">
                  <Trash2 className="size-3.5" />
                </button>
              </div>
            ))}
          </form>
        </section>
      )}

      {!viewingFriend && (
        <section className="rounded-2xl bg-paper p-3.5">
          <p className="font-display text-base text-ink">Live Shelf Showcase ({roster.length})</p>
          <p className="text-xs text-ink-soft">Real sprites & custom photo Homies synced from your stage.</p>
          <div className="mt-2.5 grid grid-cols-3 gap-2">
            {roster.map((hid) => {
              const homie = save.homies[hid];
              const hatched = homie.hatchedAt != null;
              return (
                <div key={hid} className="flex flex-col items-center rounded-xl bg-cream p-2 text-center">
                  <img
                    src={hatched ? portraitSrc(hid, homie.stage) : EGG_SRC}
                    alt=""
                    className="size-12 object-contain"
                  />
                  <span className="mt-1 w-full truncate font-display text-xs text-ink">{nameOf(hid)}</span>
                  <span className="text-[10px] text-ink-soft">{hatched ? STAGE_LABEL[homie.stage] : "Egg"}</span>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {!viewingFriend && (
        <section className="rounded-2xl bg-paper p-3.5">
          <div className="flex items-center justify-between">
            <p className="flex items-center gap-1.5 font-display text-base text-ink">
              <Heart className="size-4 text-tomato" />
              Top Friends ({topFriends.length})
            </p>
          </div>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {acceptedFriends.map((friend) => {
              const inTop = snapshot.profile.topFriendIds.includes(friend.id);
              return (
                <div key={friend.id} className="flex flex-col items-center rounded-xl bg-cream p-2 text-center">
                  <button type="button" onClick={() => viewFriendProfile(friend.id)} className="flex flex-col items-center">
                    <img src={friend.avatarSrc} alt="" className="size-11 object-contain" />
                    <span className="mt-1 w-full truncate font-display text-xs text-ink">{friend.displayName}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleTopFriend(friend.id)}
                    className="mt-1 text-[10px] font-semibold text-ink-soft underline decoration-line"
                  >
                    {inTop ? "In Top" : "+ Top"}
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {!viewingFriend && (
        <section className="rounded-2xl bg-paper p-3.5">
          <p className="font-display text-base text-ink">Guestbook Wall</p>
          <form onSubmit={handleWallSubmit} className="mt-2 flex gap-1.5">
            <input
              value={wallInput}
              onChange={(e) => setWallInput(e.target.value)}
              placeholder="Sign your wall or leave a note..."
              className="min-h-10 min-w-0 flex-1 rounded-xl bg-cream px-3 text-sm text-ink"
            />
            <button type="submit" className="min-h-10 rounded-xl bg-tomato px-3 font-display text-xs text-paper">
              Sign
            </button>
          </form>
          <ul className="mt-2.5 space-y-2">
            {snapshot.wall.map((entry) => (
              <li key={entry.id} className="rounded-xl bg-cream px-3 py-2">
                <p className="text-xs font-semibold text-ink">
                  {entry.authorName} <span className="font-normal text-ink-soft">{entry.authorHandle}</span>
                </p>
                <p className="mt-0.5 text-sm text-pretty text-ink">{entry.body}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
