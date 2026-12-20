import { useState } from "react";
import { Send, Sparkles } from "lucide-react";
import { nameOf, portraitSrc, STAGE_LABEL } from "@/game/content";
import { describe } from "@/game/logic";
import { useHomies } from "@/game/store";
import { useSocial } from "./store";

export function MessengerPanel() {
  const save = useHomies((s) => s.save);
  const snapshot = useSocial((s) => s.snapshot);
  const activeThreadId = useSocial((s) => s.activeThreadId);
  const openThread = useSocial((s) => s.openThread);
  const sendMessage = useSocial((s) => s.sendMessage);

  const [draft, setDraft] = useState("");

  const activeThread = snapshot.threads.find((t) => t.id === activeThreadId) ?? snapshot.threads[0];
  const msgs = activeThread ? snapshot.messages[activeThread.id] ?? [] : [];

  const activeHomieId = save.activeId;
  const activeHomie = save.homies[activeHomieId];
  const activeInfo = describe(save, activeHomieId);

  function handleSend(event: React.FormEvent) {
    event.preventDefault();
    if (!activeThread || !draft.trim()) return;
    sendMessage(activeThread.id, draft);
    setDraft("");
  }

  function handleShareHomie() {
    if (!activeThread || !activeHomie) return;
    const hName = nameOf(activeHomieId);
    sendMessage(activeThread.id, draft.trim() || `Checking in with ${hName}!`, {
      homieId: activeHomieId,
      name: hName,
      stage: STAGE_LABEL[activeHomie.stage],
      portrait: portraitSrc(activeHomieId, activeHomie.stage),
      moodLine: activeInfo.line,
    });
    setDraft("");
  }

  return (
    <div className="flex h-full min-h-0 flex-col gap-2">
      <div className="flex gap-1.5 overflow-x-auto pb-0.5">
        {snapshot.threads.map((thread) => {
          const on = thread.id === activeThread?.id;
          return (
            <button
              key={thread.id}
              type="button"
              onClick={() => openThread(thread.id)}
              className={
                on
                  ? "flex shrink-0 items-center gap-1.5 rounded-full bg-tomato px-3 py-1.5 font-display text-xs text-paper"
                  : "flex shrink-0 items-center gap-1.5 rounded-full bg-paper px-3 py-1.5 font-display text-xs text-ink"
              }
            >
              <span>{thread.kind === "group" ? `# ${thread.title}` : thread.title}</span>
              {thread.unread > 0 && (
                <span className="rounded-full bg-paper px-1.5 text-[10px] font-bold text-tomato">
                  {thread.unread}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="min-h-0 flex-1 space-y-2 overflow-y-auto rounded-2xl bg-paper p-3">
        {msgs.length === 0 ? (
          <p className="py-8 text-center text-sm text-ink-soft">
            Say hi or drop your active Homie card into the chat.
          </p>
        ) : (
          msgs.map((msg) => {
            const mine = msg.senderId === "me";
            return (
              <div key={msg.id} className={mine ? "flex flex-col items-end" : "flex flex-col items-start"}>
                <span className="mb-0.5 px-1 text-[11px] font-semibold text-ink-soft">{msg.senderName}</span>
                <div
                  className={
                    mine
                      ? "max-w-[85%] rounded-2xl rounded-tr-sm bg-tomato px-3 py-2 text-sm text-paper"
                      : "max-w-[85%] rounded-2xl rounded-tl-sm bg-cream px-3 py-2 text-sm text-ink"
                  }
                >
                  <p className="text-pretty">{msg.body}</p>
                  {msg.homieCard && (
                    <div className="mt-2 flex items-center gap-2 rounded-xl bg-paper/95 p-2 text-ink">
                      <img src={msg.homieCard.portrait} alt="" className="size-10 shrink-0 object-contain" />
                      <div className="min-w-0">
                        <p className="truncate font-display text-sm leading-tight">{msg.homieCard.name}</p>
                        <p className="truncate text-[11px] text-ink-soft">
                          {msg.homieCard.stage} · {msg.homieCard.moodLine}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      <form onSubmit={handleSend} className="shrink-0 space-y-1.5">
        <div className="flex gap-1.5">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={activeThread ? `Message ${activeThread.title}...` : "Write a message..."}
            className="min-h-11 min-w-0 flex-1 rounded-2xl bg-paper px-3 text-sm text-ink placeholder:text-ink-soft"
          />
          <button
            type="button"
            onClick={handleShareHomie}
            title="Drop your active Homie card into chat"
            aria-label="Share active Homie card"
            className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-sage-soft text-sage"
          >
            <Sparkles className="size-4" />
          </button>
          <button
            type="submit"
            aria-label="Send message"
            className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-tomato text-paper"
          >
            <Send className="size-4" />
          </button>
        </div>
      </form>
    </div>
  );
}
