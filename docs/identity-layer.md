# The identity layer

What `identity-src/` and `styles/identity/` are, what they may touch, and how to
change the site without breaking them.

Every number here was measured on `main` at `9ba5c58`, and each one names the
command that produced it, so the next reader can re-measure instead of trusting
this page.

## 1. What it is

`identity-src/` is a second TypeScript project, built separately from the Next.js
app and shipped as a static file.

- 9 TypeScript files, 522 lines (`find identity-src -name '*.ts' | wc -l`,
  `find identity-src -name '*.ts' -exec cat {} + | wc -l`). The folder also holds
  `README.md`, `identity/manifest.json` and `tsconfig.json`, which are not counted
  in that total.
- Compiled by `scripts/build-identity.mjs` through `identity-src/tsconfig.json`
  (target ES2019, `strict: true`, `noUncheckedIndexedAccess` **not** enabled).
- The output is one file, `public/identity/identity.js`: 516 lines, 18,649 bytes
  on this tree. The builder reads the 9 files in the order
  `identity-src/identity/manifest.json` lists them, strips the types from one
  file at a time with the TypeScript compiler, and joins the parts with a
  newline. `node scripts/build-identity.mjs --check` fails when the served file
  is out of date, and `tsc -p identity-src` checks the types.
- It has **0 import edges** into or out of the Next.js import graph. No file in
  `identity-src/` carries an `import` statement, and nothing in `components/`,
  `app/` or `lib/` imports it.

That isolation is deliberate: it keeps the identity scripts out of the React
bundle. It is also the reason a DOM change in `components/` produces no signal
here, only a silent selector miss. Treat the boundary as a contract, not an
oversight.

## 2. What it styles

`styles/identity/` is 11 SCSS partials (`find styles/identity -name '*.scss' | wc -l`).
It does not own components; it restyles markup that `components/` renders.

- 10 CSS custom properties are read. Eight come from
  `styles/base/foundation/_core.scss`: `--accent`, `--accent-deep`, `--bg`,
  `--ink`, `--v4`, `--v5`, `--mute`, `--line`. One is defined inside the layer:
  `--orp-sec` (`chips-spacing/_section-spacing.scss`). One is published at
  runtime by the layer's own script: `--orp-hh`, set on the document element by
  `identity-src/home/hero-height-var.ts` and read with a 700px fallback in
  `page-theme/_surfaces.scss`.
- 54 class selectors are written, 39 distinct names
  (`rg -o '\.[a-zA-Z][a-zA-Z0-9_-]*' styles/identity/`). The `globalClasses` 520
  in `styles/css-budget.json` is a site-wide count, not this layer's.
- 0 `!important` declarations in the source, since the forced-declaration sweep.
  The built stylesheet still carries 18 site-wide; none of them is written here.
- 1 `:has()` selector: `nav > a:has(> img) + .orp-word`
  (`_phone-fixes.scss`).

## 3. Rules

1. **Changing a class name in `components/` is a breaking change here.** Grep
   `styles/identity/` for the old name before you rename. The compiler will not
   catch it.
2. **New colours go through the custom properties listed above.** A hex value
   written inside `styles/identity/` will not follow a theme change and will not
   appear in `css-audit`'s token counts.
3. **No new `!important`.** There are none left to match: if a new rule needs
   one, the selector it fights is the thing to fix.
4. **`identity-src/` does not get `noUncheckedIndexedAccess` for free.** The app
   tree has it on; this project does not. Turning it on is a separate change with
   its own error count.
5. **Nothing in `components/` may import from `identity-src/`**, and the reverse
   holds too. The build is one-way: source to `public/identity/`.

## 4. How to check you did not break it

1. `node scripts/build-identity.mjs --check` passes, and
   `tsc -p identity-src` is clean.
2. The pages that load identity still load it: `app/[locale]/layout.tsx` loads
   `public/identity/identity.js`, and `tests/pages.mjs` covers every route the
   site builds (22 of them) and fails on any console error, which is what a
   broken identity script throws on the page.
3. Any renamed class appears in `styles/identity/` with the new name, or the rule
   was deleted on purpose.

## 5. What is not measured

- Which of the 39 class names still match markup that exists. This needs the
  built `out/` and a cross-reference against the 22 routes, and nothing does that
  yet.
- The cost of the layer on the wire. 18,649 bytes is the file on disk before
  compression, not what a visitor transfers.
