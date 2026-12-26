// The game modules import each other without file extensions, the way Vite
// resolves them, so bundle the test once before running it.
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { build } from "vite";

const root = fileURLToPath(new URL("..", import.meta.url));

test("game: clocks, saves, sharing and situations", async () => {
  const out = mkdtempSync(join(tmpdir(), "homies-game-"));
  try {
    await build({
      root,
      configFile: false,
      logLevel: "error",
      resolve: { alias: { "@": join(root, "src") } },
      build: { ssr: join(root, "src/game/game.test.ts"), outDir: out, emptyOutDir: true, rollupOptions: { output: { entryFileNames: "game.test.mjs" } } },
    });
    execFileSync(process.execPath, ["--test", join(out, "game.test.mjs")], { stdio: ["ignore", "inherit", "inherit"], env: { ...process.env, NODE_TEST_CONTEXT: "" } });
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});
