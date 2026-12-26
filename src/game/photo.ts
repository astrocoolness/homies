/** Browser-side picture work. */

const CREAM = "#f6efe4";

async function open(src: string): Promise<HTMLImageElement> {
  const img = new Image();
  img.crossOrigin = "anonymous";
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error("photo"));
    img.src = src;
  });
  return img;
}

/** Fit inside a square and flatten to JPEG. See-through pictures land on cream, not black. */
export async function fitImage(src: string, max: number, quality: number): Promise<string> {
  const img = await open(src);
  const scale = Math.min(1, max / Math.max(img.width, img.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(img.width * scale));
  canvas.height = Math.max(1, Math.round(img.height * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("photo");
  ctx.fillStyle = CREAM;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", quality);
}

export async function fitFile(file: File, max: number, quality: number) {
  const url = URL.createObjectURL(file);
  try {
    return await fitImage(url, max, quality);
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** The image model takes pictures under 512 px a side. */
export const REFERENCE_PX = 500;

function wrap(ctx: CanvasRenderingContext2D, text: string, width: number) {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > width && line) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

/** A card worth sending someone: the picture, what happened, and nothing else. */
export async function storyCard(input: { image: string; title: string; story: string[]; text: string; homie: string; whole?: boolean }): Promise<Blob> {
  await document.fonts?.ready;
  const img = await open(input.image);
  const W = 1080;
  const pad = 64;
  const shotH = 720;
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("card");
  const body = `500 40px Nunito, ui-rounded, system-ui, sans-serif`;
  const head = `600 64px Fredoka, ui-rounded, system-ui, sans-serif`;
  ctx.font = body;
  const parts = [...input.story, input.text].map((part) => wrap(ctx, part, W - pad * 2));
  const count = parts.reduce((sum, part) => sum + part.length, 0);
  ctx.font = head;
  const titles = wrap(ctx, input.title, W - pad * 2);
  canvas.width = W;
  canvas.height = pad + shotH + 56 + titles.length * 72 + 20 + count * 56 + (parts.length - 1) * 24 + 110;
  ctx.fillStyle = "#fffaf3";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const w = W - pad * 2;
  // A photo fills the frame. A portrait has to fit in it, hair and all.
  const scale = input.whole ? Math.min(w / img.width, shotH / img.height) * 0.94 : Math.max(w / img.width, shotH / img.height);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(pad, pad, w, shotH, 40);
  ctx.clip();
  ctx.fillStyle = CREAM;
  ctx.fillRect(pad, pad, w, shotH);
  ctx.drawImage(img, pad + (w - img.width * scale) / 2, pad + (shotH - img.height * scale) / 2, img.width * scale, img.height * scale);
  ctx.restore();
  let y = pad + shotH + 56 + 50;
  ctx.fillStyle = "#2a2118";
  ctx.font = head;
  for (const line of titles) {
    ctx.fillText(line, pad, y);
    y += 72;
  }
  y += 4;
  ctx.font = body;
  for (const part of parts) {
    for (const line of part) {
      ctx.fillText(line, pad, y);
      y += 56;
    }
    y += 24;
  }
  y -= 24;
  ctx.fillStyle = "#6d5e4e";
  ctx.font = `600 30px Fredoka, ui-rounded, system-ui, sans-serif`;
  ctx.fillText(`${input.homie} · HOMIES`, pad, y + 26);
  return new Promise((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("card"))), "image/jpeg", 0.9));
}

export async function sendCard(blob: Blob, name: string) {
  const file = new File([blob], `${name.replace(/[^A-Za-z0-9]+/g, "-").toLowerCase()}.jpg`, { type: "image/jpeg" });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return;
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") return;
    }
  }
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = file.name;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
