// Builds public/game-metrics.json from the verified numbers in content/games/<slug>/facts.ts.
//
//   node content/games/emit-metrics.mjs          writes public/game-metrics.json
//   node content/games/emit-metrics.mjs --check   exits 1 when the file is out of date
//
// facts.ts is the only place a number is written down; this script holds none of its own.
// The site still requests the file over the network, so it has to exist in public/ as well.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, "../..");
const out = path.join(repo, "public/game-metrics.json");
const ts = createRequire(import.meta.url)("typescript");

/** The order the games page draws the games in: content/games/index.ts, gameFacts. */
const SLUGS = ["final-notice", "catastrophe", "the-last-lantern", "rewind", "one-more-day"];

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "game-metrics-"));

/** Transpile one TypeScript file to an importable module, rewriting its local imports. */
function emit(from, to, rewrites = {}) {
  let js = ts.transpileModule(fs.readFileSync(from, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  for (const [spec, next] of Object.entries(rewrites)) js = js.replaceAll(`"${spec}"`, `"${next}"`);
  fs.writeFileSync(to, js);
}

// helpers.ts now also imports ../news (the article manifest, which loads five JSON files that a
// plain Node module cannot import). This check only needs the numbers in facts.ts, so that import
// is pointed at a stub: newsCard() would throw if it were ever called here, and nothing calls it.
const stub = path.join(tmp, "news-stub.mjs");
fs.writeFileSync(stub, "export const articleCardMeta = {};\nexport const getArticle = () => undefined;\n");
emit(path.join(here, "helpers.ts"), path.join(tmp, "helpers.mjs"), { "../news": "./news-stub.mjs" });

const games = [];
for (const slug of SLUGS) {
  const file = path.join(tmp, `${slug}.mjs`);
  emit(path.join(here, slug, "facts.ts"), file, { "../helpers": "./helpers.mjs" });
  const { facts } = await import(pathToFileURL(file).href);
  if (facts.slug !== slug) throw new Error(`${slug}/facts.ts is for "${facts.slug}"`);
  games.push({ id: facts.gameId, slug: facts.slug, playCount: facts.playCount, rating: facts.rating });
}
fs.rmSync(tmp, { recursive: true, force: true });

const text = `${JSON.stringify({ schema: 1, games }, null, 2)}\n`;
const current = fs.existsSync(out) ? fs.readFileSync(out, "utf8") : "";

if (process.argv.includes("--check")) {
  if (current !== text) {
    console.error("public/game-metrics.json does not match content/games/*/facts.ts");
    console.error("run: node content/games/emit-metrics.mjs");
    process.exit(1);
  }
  console.log(`public/game-metrics.json matches content/games/*/facts.ts (${games.length} games)`);
} else if (current === text) {
  console.log(`public/game-metrics.json already current (${games.length} games)`);
} else {
  fs.writeFileSync(out, text);
  console.log(`wrote public/game-metrics.json (${games.length} games)`);
}
