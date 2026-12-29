import { Link } from "@tanstack/react-router";
import { formatGalleryDate, sharePath } from "@/lib/gallery/catalog";
import type { GalleryImage } from "@/lib/gallery/types";
import { ShareButton } from "./ShareButton";

export function GalleryCard({ image, showDate = true }: { image: GalleryImage; showDate?: boolean }) {
  return (
    <article className="overflow-hidden rounded-[1.5rem] bg-paper shadow-sm">
      <Link to="/gallery/d/$date/$slug" params={{ date: image.date, slug: image.slug }} className="block">
        <img
          src={image.src}
          alt={`${image.name} on ${image.date}`}
          width={image.width}
          height={image.height}
          className="aspect-square w-full bg-cream-2 object-cover"
        />
      </Link>
      <div className="flex items-start justify-between gap-3 px-4 py-3">
        <div className="min-w-0">
          <Link
            to="/gallery/h/$homieId"
            params={{ homieId: image.homieId }}
            className="font-display text-xl leading-tight text-ink"
          >
            {image.name}
          </Link>
          {showDate ? <p className="mt-1 text-sm text-ink-soft">{formatGalleryDate(image.date)}</p> : null}
        </div>
        <ShareButton path={sharePath(image)} label={`${image.name} · ${image.date}`} />
      </div>
    </article>
  );
}
