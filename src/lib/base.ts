/** Where the app is mounted: "/" on its own site, "/thehomies/" on rva.guru. Set HOMIES_BASE when building. */
export const BASE: string = import.meta.env?.BASE_URL ?? "/";

/** A file from public/, wherever the app is mounted. */
export function asset(path: string) {
  return BASE + path.replace(/^\//, "");
}

/**
 * True in the copy that's only files, with no server behind it. Drawing, cloud
 * saves and friend links need one, so their controls stay out of sight.
 */
export const STATIC: boolean = import.meta.env?.VITE_HOMIES_STATIC === "1";
