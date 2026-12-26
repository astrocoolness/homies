import type { Arc, Choice, Mark } from "./types";

type Extra = Partial<Pick<Choice, "gives" | "drops" | "needs">>;
export type Row = [label: string, mark: Mark, text: string, shot: string, extra?: Extra];

/** One situation, short enough to read as a script. */
export function arc(
  id: string,
  title: string,
  setup: string,
  shot: string,
  choices: Row[],
  alone: string,
  extra: Partial<Pick<Arc, "aloneGives" | "duo" | "grown">> = {},
): Arc {
  return {
    id,
    title,
    setup: [setup],
    shot,
    choices: choices.map(([label, mark, text, picture, more]) => ({ label, mark, text, shot: picture, ...more })),
    alone,
    ...extra,
  };
}
