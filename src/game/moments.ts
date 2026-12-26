import { homeOf, nameOf, portraitSrc } from "./content";
import { publishReel } from "./cloud-sync";
import { moodOf } from "./mood";
import { REFERENCE_PX, fitImage } from "./photo";
import { pullReel, startReel } from "./reel";
import { dataUrlToBlob, listReels, putReel, type SavedReel } from "./reels";
import type { HomieId, HomieState } from "./types";

export const MOMENT_CAP = 3;

/** Draw this Homie in a scene and keep it. Throws with something you can show the player. */
export async function takeMoment(id: HomieId, homie: HomieState, caption: string, scene = ""): Promise<SavedReel> {
  if ((await listReels(id)).length >= MOMENT_CAP) throw new Error(`${nameOf(id)} has three photos already. Let one go in Home first.`);
  const home = homeOf(id);
  const started = await startReel({
    data: {
      portrait: await fitImage(portraitSrc(id, homie.stage), REFERENCE_PX, 0.85),
      name: nameOf(id),
      setting: `${home.title}. ${home.line}`,
      scene,
      mood: moodOf(homie),
    },
  });
  if (!started.ok) throw new Error(started.error);
  let take = "media" in started ? started : null;
  for (let i = 0; !take && i < 40; i += 1) {
    await new Promise((resolve) => window.setTimeout(resolve, 3000));
    const pulled = await pullReel({ data: { requestId: (started as { requestId: string }).requestId } });
    if (!pulled.ok) throw new Error(pulled.error);
    if (pulled.status === "done") take = { ok: true, media: pulled.media, mime: pulled.mime };
  }
  if (!take) throw new Error("The filming ran long. Try once more.");
  const reel: SavedReel = {
    id: `r${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    homieId: id,
    caption: caption.slice(0, 80),
    at: Date.now(),
    mime: take.mime,
    blob: dataUrlToBlob(take.media),
  };
  await putReel(reel);
  void publishReel(reel);
  return reel;
}
