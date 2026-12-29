import { createFileRoute, Link } from "@tanstack/react-router";
import { GalleryCard } from "@/components/gallery/GalleryCard";
import { GalleryShell } from "@/components/gallery/GalleryShell";
import { imagesForHomie, rosterHomie } from "@/lib/gallery/catalog";

export const Route = createFileRoute("/gallery/h/$homieId")({
  component: HomieHistoryPage,
});

function HomieHistoryPage() {
  const { homieId } = Route.useParams();
  const images = imagesForHomie(homieId);
  const homie = rosterHomie(homieId);
  const name = homie?.name ?? images[0]?.name ?? homieId;

  return (
    <GalleryShell kicker="Homie history" title={name}>
      <section className="rounded-[2rem] bg-cream px-5 py-5">
        {homie?.bio ? <p className="max-w-2xl text-pretty text-ink">{homie.bio}</p> : null}
        <p className="mt-2 text-sm text-ink-soft">
          {images.length === 0 ? "No gallery pictures yet." : `${images.length} daily picture${images.length === 1 ? "" : "s"}, newest first.`}
        </p>
        <Link to="/gallery" className="mt-4 inline-flex min-h-11 items-center font-display text-tomato">
          Back to every day
        </Link>
      </section>
      {images.length > 0 ? (
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {images.map((image) => (
            <GalleryCard key={image.id} image={image} />
          ))}
        </div>
      ) : null}
    </GalleryShell>
  );
}
