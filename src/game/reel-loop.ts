/**
 * Build a ~10s looping GIF from a still of the same Homie. Pure JS so Vercel
 * does not need ffmpeg or other native binaries.
 */
import { decode as decodeWebp, getWebpInfo, parseRiff } from "@stacksjs/ts-webp";
import gifenc from "gifenc";
import jpeg from "jpeg-js";
import pngjs from "pngjs";

const { GIFEncoder, applyPalette, quantize } = gifenc;
const { PNG } = pngjs;

export const LOOP_NOTE = "Animated from their room scene — the video camera wasn't available.";
export const PORTRAIT_LOOP_NOTE = "Animated from their portrait — the room camera wasn't available.";

const DURATION_MS = 10_000;
const FPS = 10;
const FRAME_COUNT = 100;
const MAX_EDGE = 400;
const MAX_BYTES = 2_200_000;
const MAX_DECODE_EDGE = 2048;
const MAX_DECODE_PIXELS = 2048 * 2048;

type Raster = { width: number; height: number; data: Uint8Array };

function parseDataUrl(value: string): { mime: string; bytes: Buffer } | null {
  const match = /^data:(image\/[a-zA-Z0-9.+-]+);base64,([A-Za-z0-9+/=\s]+)$/.exec(value);
  if (!match) return null;
  return { mime: match[1].toLowerCase(), bytes: Buffer.from(match[2].replace(/\s/g, ""), "base64") };
}

function loadStill(image: string): { mime: string; bytes: Buffer } | null {
  if (!image.startsWith("data:image/")) return null;
  return parseDataUrl(image);
}

function withinDecodeLimit(width: number, height: number) {
  return width >= 2 && height >= 2 && width <= MAX_DECODE_EDGE && height <= MAX_DECODE_EDGE && width * height <= MAX_DECODE_PIXELS;
}

function pngSize(bytes: Buffer): { width: number; height: number } | null {
  if (bytes.length < 24 || bytes[0] !== 0x89 || bytes[1] !== 0x50) return null;
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
}

function jpegSize(bytes: Buffer): { width: number; height: number } | null {
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return null;
  let offset = 2;
  while (offset + 8 < bytes.length) {
    if (bytes[offset] !== 0xff) return null;
    const marker = bytes[offset + 1] ?? 0;
    const size = bytes.readUInt16BE(offset + 2);
    if (marker >= 0xc0 && marker <= 0xc3) {
      return { height: bytes.readUInt16BE(offset + 5), width: bytes.readUInt16BE(offset + 7) };
    }
    if (size < 2) return null;
    offset += 2 + size;
  }
  return null;
}

function isWebp(mime: string, bytes: Buffer) {
  return mime.includes("webp") || (bytes.length >= 12 && bytes.subarray(0, 4).toString("ascii") === "RIFF" && bytes.subarray(8, 12).toString("ascii") === "WEBP");
}

async function decodeStill(mime: string, bytes: Buffer): Promise<Raster | null> {
  try {
    if (mime.includes("png") || (bytes[0] === 0x89 && bytes[1] === 0x50)) {
      const size = pngSize(bytes);
      if (!size || !withinDecodeLimit(size.width, size.height)) return null;
      const png = PNG.sync.read(bytes);
      return { width: png.width, height: png.height, data: new Uint8Array(png.data) };
    }
    if (mime.includes("jpeg") || mime.includes("jpg") || bytes[0] === 0xff) {
      const size = jpegSize(bytes);
      if (!size || !withinDecodeLimit(size.width, size.height)) return null;
      const raw = jpeg.decode(bytes, { useTArray: true, formatAsRGBA: true, maxResolutionInMP: 4.2, maxMemoryUsageInMB: 64 });
      return { width: raw.width, height: raw.height, data: raw.data };
    }
    if (isWebp(mime, bytes)) {
      const info = getWebpInfo(parseRiff(bytes));
      if (!withinDecodeLimit(info.width, info.height)) return null;
      const raw = decodeWebp(bytes);
      return { width: raw.width, height: raw.height, data: raw.data instanceof Uint8Array ? raw.data : new Uint8Array(raw.data) };
    }
  } catch {
    return null;
  }
  return null;
}

function fitSize(width: number, height: number, maxEdge: number) {
  const scale = Math.min(1, maxEdge / Math.max(width, height));
  return {
    width: Math.max(2, Math.round(width * scale)),
    height: Math.max(2, Math.round(height * scale)),
  };
}

function sample(src: Raster, x: number, y: number): [number, number, number, number] {
  const x0 = Math.max(0, Math.min(src.width - 1, Math.floor(x)));
  const y0 = Math.max(0, Math.min(src.height - 1, Math.floor(y)));
  const x1 = Math.max(0, Math.min(src.width - 1, x0 + 1));
  const y1 = Math.max(0, Math.min(src.height - 1, y0 + 1));
  const tx = Math.max(0, Math.min(1, x - x0));
  const ty = Math.max(0, Math.min(1, y - y0));
  const i00 = (y0 * src.width + x0) * 4;
  const i10 = (y0 * src.width + x1) * 4;
  const i01 = (y1 * src.width + x0) * 4;
  const i11 = (y1 * src.width + x1) * 4;
  const mix = (a: number, b: number, t: number) => a + (b - a) * t;
  const channel = (offset: number) =>
    mix(mix(src.data[i00 + offset], src.data[i10 + offset], tx), mix(src.data[i01 + offset], src.data[i11 + offset], tx), ty);
  return [channel(0), channel(1), channel(2), channel(3)];
}

function renderFrame(src: Raster, width: number, height: number, index: number, frames: number): Uint8Array {
  const t = index / frames;
  const wave = Math.sin(t * Math.PI * 2);
  const drift = Math.sin(t * Math.PI * 2 + 0.7);
  const breath = Math.sin(t * Math.PI * 4);
  const zoom = 1.07 + 0.028 * wave + 0.008 * breath;
  const panX = 0.012 * drift;
  const panY = 0.016 * wave + 0.004 * breath;
  const out = new Uint8Array(width * height * 4);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const sx = ((x + 0.5) / width - 0.5) / zoom + 0.5 + panX;
      const sy = ((y + 0.5) / height - 0.5) / zoom + 0.5 + panY;
      const px = sx * (src.width - 1);
      const py = sy * (src.height - 1);
      const [r, g, b, a] = sample(src, px, py);
      const o = (y * width + x) * 4;
      out[o] = r;
      out[o + 1] = g;
      out[o + 2] = b;
      out[o + 3] = a;
    }
  }
  return out;
}

function paletteFromFrames(frames: Uint8Array[], colors: number) {
  const sampleCount = frames.reduce((sum, frame) => sum + frame.length, 0);
  const merged = new Uint8Array(sampleCount);
  let offset = 0;
  for (const frame of frames) {
    merged.set(frame, offset);
    offset += frame.length;
  }
  return quantize(merged, colors, { format: "rgb565" });
}

function encodeGif(src: Raster, maxEdge: number, colors: number, frames: number): Buffer | null {
  const size = fitSize(src.width, src.height, maxEdge);
  const rendered: Uint8Array[] = [];
  for (let i = 0; i < frames; i += 1) rendered.push(renderFrame(src, size.width, size.height, i, frames));
  const paletteFrames = [rendered[0]!, rendered[Math.floor(frames / 3)]!, rendered[Math.floor((frames * 2) / 3)]!];
  const palette = paletteFromFrames(paletteFrames, colors);
  const gif = GIFEncoder();
  for (const rgba of rendered) {
    const index = applyPalette(rgba, palette);
    gif.writeFrame(index, size.width, size.height, {
      palette,
      delay: Math.round(DURATION_MS / frames),
      repeat: 0,
    });
  }
  gif.finish();
  const bytes = Buffer.from(gif.bytes());
  if (bytes.length < 40 || bytes[0] !== 0x47 || bytes[1] !== 0x49 || bytes[2] !== 0x46) return null;
  return bytes;
}

export function gifDurationMs(bytes: Uint8Array): number {
  let offset = 13;
  if (bytes.length < 14 || bytes[0] !== 0x47) return 0;
  const packed = bytes[10] ?? 0;
  if (packed & 0x80) offset += 3 * 2 ** ((packed & 0x07) + 1);
  let total = 0;
  while (offset < bytes.length) {
    const marker = bytes[offset];
    if (marker === 0x3b) break;
    if (marker === 0x21) {
      const label = bytes[offset + 1];
      offset += 2;
      if (label === 0xf9 && bytes[offset] === 4) {
        total += ((bytes[offset + 2] ?? 0) | ((bytes[offset + 3] ?? 0) << 8)) * 10;
      }
      while (offset < bytes.length) {
        const size = bytes[offset] ?? 0;
        offset += 1 + size;
        if (size === 0) break;
      }
      continue;
    }
    if (marker === 0x2c) {
      const local = bytes[offset + 9] ?? 0;
      offset += 10;
      if (local & 0x80) offset += 3 * 2 ** ((local & 0x07) + 1);
      offset += 1;
      while (offset < bytes.length) {
        const size = bytes[offset] ?? 0;
        offset += 1 + size;
        if (size === 0) break;
      }
      continue;
    }
    break;
  }
  return total;
}

export async function animateStillLoop(image: string): Promise<{ mime: "image/gif"; bytes: Buffer; durationMs: number } | null> {
  const loaded = loadStill(image);
  if (!loaded) return null;
  const raster = await decodeStill(loaded.mime, loaded.bytes);
  if (!raster || raster.width < 2 || raster.height < 2) return null;
  for (const [edge, colors, frames] of [
    [MAX_EDGE, 96, 80],
    [360, 80, 80],
    [320, 64, 80],
    [320, 48, 70],
    [288, 48, 70],
    [256, 48, 60],
  ] as const) {
    const bytes = encodeGif(raster, edge, colors, frames);
    if (bytes && bytes.length <= MAX_BYTES) {
      return { mime: "image/gif", bytes, durationMs: gifDurationMs(bytes) };
    }
  }
  return null;
}

export function loopFrameCount() {
  return FRAME_COUNT;
}

export function loopFps() {
  return FPS;
}
