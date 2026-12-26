import { PERSONAS, type PersonaId } from "@/game/personas";

export function PersonaPicker({ value, onPick, title, note }: { value: PersonaId | undefined; onPick: (id: PersonaId) => void; title: string; note?: string }) {
  return (
    <fieldset className="mt-4">
      <legend className="font-display text-sm text-ink">{title}</legend>
      {note && <p className="text-pretty text-sm text-ink-soft">{note}</p>}
      <div className="mt-2 grid grid-cols-2 gap-2">
        {PERSONAS.map((row) => {
          const on = value === row.id;
          return (
            <button
              key={row.id}
              type="button"
              aria-pressed={on}
              onClick={() => onPick(row.id)}
              className={`min-h-16 rounded-2xl px-3 py-2 text-left ${on ? "bg-paper ring-2 ring-tomato" : "bg-cream-2"}`}
            >
              <span className="block font-display text-ink">{row.label}</span>
              <span className="block text-pretty text-sm leading-snug text-ink-soft">{row.line}</span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
