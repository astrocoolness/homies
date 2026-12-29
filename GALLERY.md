# Homies daily gallery and public feed

The evening routine draws Homies with the Cloudflare worker and saves each day to Google Drive under `DailyImages/YYYY-MM-DD/`. This repo publishes the pictures that are flagged `ready_for_deploy`.

## Add a day's batch

1. Download that day's Drive folder. It should contain `manifest.json` plus the image files named in the manifest (`tony.png`, `moxie-moonwire.png`, and so on).
2. From the repo root, run:

```bash
node scripts/ingest-gallery-day.mjs --date 2026-12-28 --from /path/to/DailyImages/2026-12-28
```

3. The script keeps only `ready_for_deploy` (or `flagged_for_deploy`) images, writes web-sized WebP files to `public/gallery/YYYY-MM-DD/`, and updates:
   - `public/gallery/manifest.json` — static catalog the gallery pages read
   - `src/lib/gallery/manifest.json` — the same catalog, bundled for the JSON feed
   - `src/lib/gallery/roster.json` — names, bios, and portrait paths
4. Commit those files. Re-running the same date replaces that day.

`ffmpeg` must be on `PATH`. Images are scaled so the long edge is at most 768px.

Gallery pages:

- `/gallery` — newest day first
- `/gallery/h/<homieId>` — one Homie's history
- `/gallery/d/<YYYY-MM-DD>/<slug>` — share link for one picture

## Public JSON feed

`GET /api/homies`

Optional: `GET /api/homies?id=tony` returns the same envelope with one Homie.

CORS allows browser reads from `https://rva.guru` and `https://www.rva.guru`. Other origins still get the JSON; they just do not receive `Access-Control-Allow-Origin`.

```json
{
  "homies": [
    {
      "id": "tony",
      "name": "Tony",
      "bio": "Lazy, social, impulsive. Will want pancakes.",
      "portrait": "https://homies1.vercel.app/homies/tony-adult.png",
      "latestImage": "https://homies1.vercel.app/gallery/2026-12-28/tony.webp"
    }
  ]
}
```

`portrait` is an absolute URL: the built-in adult sprite when one exists, otherwise the latest gallery picture. `latestImage` is an absolute URL, or `null` until that Homie has a ready gallery image. Homies with neither picture are omitted.

Carytown RPG walk-up characters read `id`, `name`, `bio`, `portrait`, and `latestImage`.
