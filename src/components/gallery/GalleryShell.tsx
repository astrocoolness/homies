import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, Images } from "lucide-react";

export function GalleryShell({
  title,
  kicker,
  children,
}: {
  title: string;
  kicker?: string;
  children: ReactNode;
}) {
  return (
    <main className="min-h-dvh bg-desk px-4 py-6 text-ink md:px-8">
      <div className="mx-auto w-full max-w-5xl">
        <header className="rounded-[2rem] bg-cream px-5 py-5 md:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              to="/"
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-paper px-3 font-display text-sm text-ink"
            >
              <ArrowLeft className="size-4" aria-hidden />
              HOMIES
            </Link>
            <Link
              to="/gallery"
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-paper px-3 font-display text-sm text-ink"
            >
              <Images className="size-4 text-tomato" aria-hidden />
              Daily gallery
            </Link>
          </div>
          {kicker ? <p className="mt-5 text-sm font-semibold uppercase tracking-[0.16em] text-ink-soft">{kicker}</p> : null}
          <h1 className="mt-2 font-display text-4xl leading-none text-balance text-ink md:text-5xl">{title}</h1>
        </header>
        <div className="mt-5">{children}</div>
      </div>
    </main>
  );
}
