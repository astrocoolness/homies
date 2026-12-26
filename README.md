# HOMIES

A cozy virtual-pet life sim. Hatch two Homies, keep them fed, rested and happy, and deal with whatever they've gotten into now.

- **Real days or fast days.** Settings switches between a day that matches yours and one that takes 24 minutes.
- **Situations.** Things happen to them, you decide what to do, and it comes back later. 315 of them, in `src/game/situations/`: a ladder of 100 that each Homie climbs in order (`ladder.ts`), ten stories in ten parts each (`sagas.ts`), some that only happen at a certain hour or date (`moments.ts`), some that only happen to one kind of person (`personas.ts`), and the ones that remember (`arcs.ts`).
- **Homies of real people.** Make one from a photo and send them the link. They claim it, describe themselves, and connect their FlySpace page.
- **One house, any phone.** Progress is kept on the device and, once the backend is set up, under a shelf code.

Backend: `BACKEND_SETUP.md`. Before a pull request: `npm run check`.

## Running under a folder

Build with `HOMIES_BASE=/thehomies` and the app lives in that folder. Leave it unset and it sits at the root of its own site.

rva.guru/thehomies is a copy with no server. Homies, chat, situations and saves all run on the device; AI drawing, cloud saves and friend links are hidden. To refresh it:

```
export HOMIES_BASE=/thehomies VITE_HOMIES_STATIC=1 VITE_PUBLIC_HOSTNAME=rva.guru
npm run build
node scripts/export-static.mjs ../rva-guru-full-stack-platform/public/thehomies
```
