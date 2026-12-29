import { createFileRoute, Link } from "@tanstack/react-router";
import { GalleryShell } from "@/components/gallery/GalleryShell";
import { ShareButton } from "@/components/gallery/ShareButton";
import { findImage, formatGalleryDate, rosterHomie, sharePath } from "@/lib/gallery/catalog";

export const Route = createFileRoute("/gallery/d/$date/$slug")({
  component: GallerySharePage,
});

function GallerySharePage() {
  const { date, slug } = Route.useParams();
  const image = findImage(date, slug);
  const homie = image ? rosterHomie(image.homieId) : undefined;

  if (!image) {
    return (
      <GalleryShell kicker="Share" title="Picture not found">
        <section className="rounded-[2rem] bg-cream px-5 py-8">
          <p className="text-ink">That gallery picture is not in the catalog.</p>
          <Link to="/gallery" className="mt-4 inline-flex min-h-11 items-center font-display text-tomato">
            Open the gallery
          </Link>
        </section>
      </GalleryShell>
    );
  }

  return (
    <GalleryShell kicker={formatGalleryDate(image.date)} title={image.name}>
      <article className="overflow-hidden rounded-[2rem] bg-cream">
        <img
          src={image.src}
          alt={`${image.name} on ${image.date}`}
          width={image.width}
          height={image.height}
          className="mx-auto max-h-[80dvh] w-full bg-cream-2 object-contain"
        />
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
          <div>
            <p className="text-sm text-ink-soft">{image.date}</p>
            {homie?.bio ? <p className="mt-1 max-w-xl text-pretty text-ink">{homie.bio}</p> : null}
          </div>
          <div className="flex flex-wrap gap-2">
            <ShareButton path={sharePath(image)} label={`${image.name} · ${image.date}`} />
            <Link
              to="/gallery/h/$homieId"
              params={{ homieId: image.homieId }}
              className="inline-flex min-h-11 items-center rounded-full bg-paper px-3 font-display text-sm text-ink"
            >
              All of {image.name}
            </Link>
          </div>
        </div>
      </article>
    </GalleryShell>
  );
}
