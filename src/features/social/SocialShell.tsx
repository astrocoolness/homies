import { useEffect } from "react";
import { MessageCircle, ShieldCheck, Sparkles, UserRound, Users } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { readKeeperId } from "@/game/keeper";
import { ClaimHomiePanel } from "./ClaimHomiePanel";
import { FriendsPanel } from "./FriendsPanel";
import { MessengerPanel } from "./MessengerPanel";
import { MySpaceProfile } from "./MySpaceProfile";
import { useSocial } from "./store";
import type { SocialTab } from "./types";

const TABS: { id: SocialTab; label: string; icon: LucideIcon }[] = [
  { id: "friends", label: "Friends", icon: Users },
  { id: "messages", label: "Messages", icon: MessageCircle },
  { id: "myspace", label: "MySpace", icon: UserRound },
  { id: "claim", label: "Claim", icon: ShieldCheck },
];

export function SocialShell({ onReturnToStage }: { onReturnToStage: () => void }) {
  const tab = useSocial((s) => s.tab);
  const setTab = useSocial((s) => s.setTab);
  const hydrate = useSocial((s) => s.hydrate);
  const snapshot = useSocial((s) => s.snapshot);

  useEffect(() => {
    hydrate(readKeeperId());
  }, [hydrate]);

  const unreadMessages = snapshot.threads.reduce((sum, t) => sum + t.unread, 0);
  const pendingFriends = snapshot.friends.filter((f) => f.status === "pending_in").length;

  return (
    <div className="mt-3 flex min-h-0 flex-1 flex-col">
      <div className="mb-2 flex items-center justify-between rounded-2xl bg-paper px-3 py-2">
        <div className="flex items-center gap-2">
          <Sparkles className="size-4 text-tomato" aria-hidden />
          <span className="font-display text-sm text-ink">HOMIES² Social</span>
        </div>
        <span className="rounded-full bg-cream px-2 py-0.5 text-[11px] font-semibold text-ink-soft">
          {snapshot.syncMode === "supabase" ? "Cloud Synced" : "Shelf Local"}
        </span>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {tab === "friends" && <FriendsPanel onReturnToStage={onReturnToStage} />}
        {tab === "messages" && <MessengerPanel />}
        {tab === "myspace" && <MySpaceProfile />}
        {tab === "claim" && <ClaimHomiePanel />}
      </div>

      <nav className="mt-2 grid grid-cols-4 gap-1" aria-label="Social sections">
        {TABS.map((item) => {
          const Icon = item.icon;
          const on = tab === item.id;
          const badge =
            item.id === "messages" ? unreadMessages : item.id === "friends" ? pendingFriends : 0;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={
                on
                  ? "relative flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-2xl bg-paper text-tomato"
                  : "relative flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-2xl text-ink-soft"
              }
            >
              <Icon className="size-5" aria-hidden />
              <span className="font-display text-xs leading-none">{item.label}</span>
              {badge > 0 && (
                <span className="absolute top-1 right-2 rounded-full bg-tomato px-1.5 text-[10px] font-bold text-paper">
                  {badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
