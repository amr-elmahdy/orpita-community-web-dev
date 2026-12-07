// Stylelint config for the SCSS sources.
//
// One job: stop new free numbers in the properties that already have a token scale in
// styles/base/_tokens.scss (radius, z-index, spacing). The existing literals stay where they
// are, so every rule here reports at `warning`; the gate is the warning ceiling, not the severity.
// `npm run lint` runs stylelint with --max-warnings 70, so the 68 known literals stay visible (the ceiling stays at 70, two above the count) and
// the build fails at 71: a new violation cannot land, and the ceiling drops as they are tokenised.
//
// Tokens: $radius-* (6 steps), $z-* (7 layers), $space-* (10 steps). A declaration passes when
// it reads a token, a custom property or a length function, or when it is a structural keyword.
const tokens = String.raw`\$[a-z0-9-]+`;
// A shorthand made only of tokens and structural keywords, e.g. `$space-4 $space-2` or `0 auto`.
const shorthand = new RegExp(String.raw`^-?(?:${tokens}|0|auto)(?:\s+(?:${tokens}|0|auto))*$`);
const fn = /^(clamp|calc|min|max|var)\(/;
const keyword = /^(auto|inherit|initial|unset|revert)$/;
const spacing = [shorthand, fn, keyword];

const box = ['padding', 'padding-top', 'padding-right', 'padding-bottom', 'padding-left'];
const margin = ['margin', 'margin-top', 'margin-right', 'margin-bottom', 'margin-left'];
const gap = ['gap', 'row-gap', 'column-gap'];

export default {
    customSyntax: 'postcss-scss',
    defaultSeverity: 'warning',
    rules: {
        'declaration-property-value-allowed-list': {
            'z-index': [/^\$z-/, /^var\(--/, keyword],
            'border-radius': [/^-?\$radius-/, /^var\(--/, /^(0|50%)$/, keyword, fn],
            ...Object.fromEntries([...box, ...margin, ...gap].map((property) => [property, spacing])),
        },
    },
};
