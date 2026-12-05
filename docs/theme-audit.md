# Theme audit

> Historical snapshot, kept as written. Arabic was removed from the site on 5 Dec 2026; anything
> below that mentions `/ar/`, `i18n/ar.ts`, `dir="rtl"` or two languages describes the state before
> that change.

The goal: every page should look like the home page. This audit says what each page uses today, so
the gaps are concrete before anything is changed.

**Method.** Static analysis of the SCSS that applies to each route: `styles/base/`, `styles/pages/_shell.scss`
and `styles/identity/` (shared by every page) plus that page's own files. The Arabic pages share the
same files and add `styles/base/_rtl.scss`. This is not a rendering comparison; it counts what the
CSS declares, which is what a fix has to change.

## The pages

Twelve routes, each reviewed in English and Arabic:

| Page | English | Arabic |
| --- | --- | --- |
| Home | `/en/` | `/ar/` |
| About | `/en/about/` | `/ar/about/` |
| Join | `/en/join/` | `/ar/join/` |
| Games | `/en/games/` | `/ar/games/` |
| Game detail | `/en/games/<slug>/` (5 games) | `/ar/games/<slug>/` |
| News | `/en/news/` | `/ar/news/` |
| Article | `/en/news/<slug>/` | `/ar/news/<slug>/` |
| Seasons | `/en/seasons/` | `/ar/seasons/` |
| Components gallery | `/en/components/` | English only |
| Contact | `/en/contact/` | `/ar/contact/` |
| Privacy | `/en/privacy/` | `/ar/privacy/` |
| Under construction | `/en/under-construction/` | English only |
| 404 | `/404.html` | shared |

## What each page declares

| Page | Font sizes | Letter-spacings | Weights | Radii | Padding values | Border values | Gaps |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Home | 53 | 24 | 7 | 24 | 91 | 46 | 18 |
| About | 17 | 12 | 7 | 18 | 44 | 14 | 15 |
| Join | 20 | 13 | 6 | 19 | 58 | 14 | 16 |
| Games | 21 | 11 | 6 | 18 | 51 | 17 | 17 |
| Game detail | 22 | 17 | 6 | 20 | 56 | 24 | 17 |
| News | 15 | 9 | 6 | 18 | 44 | 14 | 13 |
| Article | 22 | 15 | 6 | 18 | 59 | 18 | 14 |
| Seasons | 18 | 13 | 7 | 18 | 52 | 14 | 14 |
| Components | 15 | 14 | 6 | 18 | 45 | 14 | 15 |
| Contact | 16 | 9 | 6 | 18 | 43 | 14 | 14 |
| Privacy | 14 | 9 | 6 | 18 | 41 | 14 | 13 |
| 404 | 15 | 10 | 6 | 18 | 43 | 15 | 16 |

Home is the outlier on every row: 53 font sizes against 14 to 22 elsewhere, 24 letter-spacings
against 9 to 17, 91 padding values against 41 to 59. That is the identity layer's home overrides
stacked on top of the home partials, and it is the file the other pages are supposed to match.

## Findings

### 1. Dividers use five different alphas of the same colour

`rgba(201, 184, 255, ...)` is the accent border. It is declared at five opacities:

| Value | Uses |
| --- | --- |
| `1px solid rgba(201, 184, 255, 0.45)` | 12 |
| `1px solid rgba(201, 184, 255, 0.4)` | 24 |
| `1px solid rgba(201, 184, 255, 0.3)` | 24 |
| `1px solid rgba(201, 184, 255, 0.25)` | 24 |
| `1px solid rgba(201, 184, 255, 0.22)` | 12 |

Plus `#ffffff33` (17), `#ffffff1f` (14), `#ffffff14` (14), `var(--line)` (14) and
`color(line)` (12) for the neutral divider. 56 distinct `border` shorthands in total. A unified
theme needs two: a neutral line and an accent line.

### 2. Radii are written three ways

`32px` appears as a raw literal on every page and is the same value as `$radius-xl`, so the token
exists but is bypassed. `30px` appears only on game pages. `999px` (7 uses) and `50%` (38 uses) sit
beside `$radius-pill` (25 uses) for the same visual result.

### 3. Letter-spacing has eight shared values

`-0.005em !important`, `-0.01em`, `-0.02em`, `-0.03em`, `-0.035em`, `-0.04em`, `-0.045em`,
`0 !important`, `0.01em`, plus page-only ones (`0.03em` on seasons, `0.06em` on news, contact and
privacy, `-0.06em` on 404). Display type wants one tight value; body wants one normal value.

### 4. Spacing is mostly tokens, with px holes

Most padding goes through `$space-*`, which is good. The holes are whole-section paddings written
in raw px:

- About: `64px 0 48px`
- Games: `104px 0 24px`
- Game detail: `24px 20px 46px`
- 404: `90px 20px 48px`

Those are the section rhythm of each page, and each page invented its own.

### 5. Weights

`400, 500, 600, 700, 800` are everywhere, `650` only on home and seasons, and `600 !important` is
used across every page. Five weights are enough; six plus an override is not.

### 6. Shadows

125 distinct `box-shadow` values, with `none !important` used 216 times to switch them off. The
glow family repeats the same shape at different alphas (`rgba(106,70,184,0.8)`, `#6a4cffdd`,
`#000a`, `#0009`).

### 7. Icon sizes

Icons come from `components/page/Icons.tsx`, `components/shared/` and `components/page/game/AvatarGlyphs.tsx`,
sized through CSS in raw px with no size token: 13, 14, 15, 16, 18, 20, 22 and 24px all appear as
`width` and `height` on icon-sized elements, so the same kind of icon can be three different sizes
depending on the page.

## What a unified theme would fix, in order

1. **Dividers.** One neutral line token and one accent line token; replace 56 border shorthands with
   two tokens plus the dash variant.
2. **Radii.** Delete the raw `32px`, `30px`, `999px` literals; keep the six radius tokens.
3. **Type scale.** Keep the home scale (it is the reference) and delete the near-duplicates:
   `0.42em`, `0.48em`, `0.55em`, `0.58em` and the `!important` font-size variants become the nearest
   token step.
4. **Letter-spacing.** Two values, tight and normal.
5. **Section rhythm.** One section padding token pair (top and bottom) for every page, replacing the
   four raw px paddings.
6. **Weights.** Five, and no `!important` variants.
7. **Icon size.** One size token per context (inline, control, feature) instead of per-page values.

Steps 1 to 4 and 6 are also what phases 7 and 10 of `docs/refactor-plan.md` do; the theme work and
the refactor are the same work seen from two sides, so they should land together rather than as two
passes over the same files.
