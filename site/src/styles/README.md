# Styles

Plain CSS, no preprocessor and no scoped styles. Files load in this order, so each layer can override the one before:

| File / folder | Holds                                                                                     |
| ------------- | ----------------------------------------------------------------------------------------- |
| `fonts.css`   | Self-hosted fonts (Fontsource): Space Grotesk, Space Mono, DM Mono, Noto Sans Devanagari  |
| `tokens.css`  | Every colour, font, space and easing as a custom property; dark theme; Hindi font stacks  |
| `base.css`    | Reset, element defaults, utilities (`.visually-hidden`, `.skip-link`, `.fine-print`, ...) |
| `layout.css`  | The page grid and its columns, section headers, display headings, body text, buttons      |
| `motion.css`  | The reveal system (`data-reveal`) and page-to-page transitions                            |
| `site/`       | Components on every page: header, footer, Humans / Robots switch, odometer                |
| `landing/`    | One file per home page section, named after its component                                 |
| `pages/`      | Styles for a single page: legal, 404                                                      |

`BaseLayout.astro` imports the first five; each component imports its own file at the top.

## Rules

- **Tokens, not values.** Colours, fonts and spacing come from `tokens.css` (`var(--color-ink)`, `var(--space-2)`). A new colour is a new token.
- **The grid.** `.page-grid` is 4 columns on phones and 12 from 900px. Children span the full width unless they take a column class (`.column-side`, `.column-main`, `.column-half`) or set `grid-column` in their component's CSS.
- **Breakpoints.** 600px (large phones), 900px (tablets and up). Mobile styles come first.
- **Motion lives with its component**, inside `@media (prefers-reduced-motion: no-preference)` and behind `.has-js`, so without JavaScript or with reduced motion the page is complete and still.
- **Hindi.** Devanagari has no capitals and breaks under letter-spacing, so anything set in uppercase or tracked has a `:lang(hi)` rule that turns that off. Put it after the rule it overrides.
- **Drawn paper** (the SVG objects) uses the `--object-*` tokens, which stay the same in the dark theme: the paper is a physical thing.
