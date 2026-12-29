import { createFileRoute } from "@tanstack/react-router";
import { GalleryCard } from "@/components/gallery/GalleryCard";
import { GalleryShell } from "@/components/gallery/GalleryShell";
import { daysNewestFirst, formatGalleryDate, galleryManifest } from "@/lib/gallery/catalog";

export const Route = createFileRoute("/gallery/")({
  component: GalleryIndexPage,
});

function GalleryIndexPage() {
  const days = daysNewestFirst(galleryManifest);

  return (
    <GalleryShell kicker="Daily art" title="Homies gallery">
      {days.length === 0 ? (
        <section className="rounded-[2rem] bg-cream px-5 py-10 text-center">
          <p className="font-display text-2xl text-ink">No daily pictures yet</p>
          <p className="mt-2 text-ink-soft">The next evening batch will land here once it is ready.</p>
        </section>
      ) : (
        <div className="space-y-8">
          {days.map((day) => (
            <section key={day.date} className="rounded-[2rem] bg-cream px-4 py-5 md:px-6">
              <div className="mb-4 flex items-end justify-between gap-3">
                <div>
                  <p className="text-sm text-ink-soft tabular-nums">{day.date}</p>
                  <h2 className="font-display text-3xl text-ink">{formatGalleryDate(day.date)}</h2>
                </div>
                <p className="text-sm text-ink-soft">{day.images.length} Homies</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {day.images.map((image) => (
                  <GalleryCard key={image.id} image={image} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </GalleryShell>
  );
}
