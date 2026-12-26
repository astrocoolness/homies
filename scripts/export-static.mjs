/**
 * Turns a HOMIES_BASE build into plain files that any site can host in that
 * folder: `node scripts/export-static.mjs <output folder>`. Build with
 * VITE_HOMIES_STATIC=1 so the controls that need a server stay hidden. AI drawing, cloud
 * saves and friend links need the server build; everything else plays the same.
 */
import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const target = process.argv[2];
const base = `/${(process.env.HOMIES_BASE ?? "").replace(/^\/+|\/+$/g, "")}`;
if (!target || base === "/") throw new Error("Usage: HOMIES_BASE=/folder node scripts/export-static.mjs <output folder>");

const out = resolve(".vercel/output");
const { default: server } = await import(pathToFileURL(join(out, "functions/__server.func/index.mjs")).href);
const get = async (path) => {
  const res = await server.fetch(new Request(`https://${process.env.VITE_PUBLIC_HOSTNAME ?? "localhost"}${base}${path}`, { headers: { accept: "text/html" } }), { waitUntil() {} });
  if (!res.ok) throw new Error(`${path || "/"} answered ${res.status}`);
  return res.text();
};

rmSync(target, { recursive: true, force: true });
mkdirSync(target, { recursive: true });
cpSync(join(out, "static", base), target, { recursive: true });
// Another site's page shouldn't run the app builder's script.
const html = (await get("")).replace(/<script src="https:\/\/grok\.com\/[^"]*"[^>]*><\/script>/g, "");
writeFileSync(join(target, "index.html"), html);
writeFileSync(join(target, "__grok/manifest.webmanifest"), await get("/__grok/manifest.webmanifest"));
process.exit(0);
