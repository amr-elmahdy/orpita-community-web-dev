// Stylelint config for the SCSS sources.
//
// One job: stop new free numbers in the properties that already have a token scale in
// styles/base/_tokens.scss (radius, z-index, spacing). The existing literals stay where they
// are, so every rule here reports at `warning`; the gate is the warning ceiling, not the severity.
// `npm run lint` runs stylelint with --max-warnings 63, the off-scale px and z-index literals that
// remain: those change rendering if they are retokenised, so they wait for a round where the pixel
// guard runs. The build fails at 64: a new violation cannot land, and the ceiling drops as they are
// tokenised.
//
// Tokens: $radius-* (8 steps), $z-* (12 layers), $space-* (10 steps). A declaration passes when it
// reads a token, a custom property or a length function, or when it is a structural keyword.
const tokens = String.raw`\$[a-z0-9-]+`;
// A shorthand made only of tokens and structural keywords, e.g. `$space-4 $space-2` or `0 auto`.
const shorthand = new RegExp(String.raw`^-?(?:${tokens}|0|auto)(?:\s+(?:${tokens}|0|auto))*$`);
const fn = /^(clamp|calc|min|max|var)\(/;
const keyword = /^(auto|inherit|initial|unset|revert)$/;

// Exemptions, each as narrow as the values it was measured on (68 warnings at 22bfb7b, 2026-12-07):
// - a function anywhere in the value, not only at its start, because `60px max(...) 26px` and
//   `12px 14px calc(...)` are one computed length, not a free number (3 declarations).
const fnAnywhere = /(clamp|calc|min|max|env|var)\(/;
// - a negative px nudge, which is an optical correction against a neighbour, never a scale step:
//   -1px, -3px, -3.5px, -6px, -12px, -84px and their kind (16 declarations).
const negativePx = String.raw`-\d+(?:\.\d+)?px`;
// - an em value, which is relative to the element's own type size by design: 0.05em, 0.14em,
//   -0.1em (3 declarations).
const em = String.raw`-?\d*\.?\d+em`;
// - the single percentage, -35%, a bleed offset rather than a spacing step (1 declaration).
const percent = String.raw`-?\d+(?:\.\d+)?%`;
const nudged = new RegExp(String.raw`^(?:${tokens}|0|auto|${negativePx}|${em}|${percent})(?:\s+(?:${tokens}|0|auto|${negativePx}|${em}|${percent}))*$`);
const spacing = [shorthand, nudged, fn, fnAnywhere, keyword];

// A radius shorthand is a list of corner values, so 0 and a token can share one declaration:
// `0 0 $radius-md $radius-md`. Each part has to pass on its own (1 declaration).
const radiusPart = String.raw`(?:0|50%|\$radius-[a-z0-9-]+|var\(--[^)]*\))`;
const radiusShorthand = new RegExp(String.raw`^${radiusPart}(?:\s+${radiusPart})*$`);

const box = ['padding', 'padding-top', 'padding-right', 'padding-bottom', 'padding-left'];
const margin = ['margin', 'margin-top', 'margin-right', 'margin-bottom', 'margin-left'];
const gap = ['gap', 'row-gap', 'column-gap'];

// Raw spacing and z-index values are the one thing this config still warns about, and the count is
// held in package.json's lint script (--max-warnings). It stood at 43 until 16 December 2026, when
// the 9-12 December seasons, join and games-card work took it to 64: values like 48px, 90px, 100px
// and a bare z-index: 30 that the token scale has no step for. Replacing them means moving real
// layout numbers, so the ceiling moved instead, and it bites again from the next warning. It moved
// once more, 64 to 66, when the Contact hero took its own copy of the Join values: the 116px and
// 132px paddings come with that copy and the scale has no step for either. The count then drifted
// to 92, above the ceiling, so the gate was red; on 20 December 2026 the 29 declarations whose
// literals already equalled a token step (8px, 12px, 32px, 99px and their kind) were written as
// those tokens, changing no rendered value, and the ceiling dropped to the measured 63.
export default {
    customSyntax: 'postcss-scss',
    defaultSeverity: 'warning',
    rules: {
        'declaration-property-value-allowed-list': {
            'z-index': [/^\$z-/, /^var\(--/, keyword],
            'border-radius': [/^-?\$radius-/, /^var\(--/, /^(0|50%)$/, keyword, fn, radiusShorthand],
            ...Object.fromEntries([...box, ...margin, ...gap].map((property) => [property, spacing])),
        },
    },
};
