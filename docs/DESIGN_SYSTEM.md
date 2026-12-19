# Qubix design system — typography authority

The approved principal family is **Luckiest Guy**. Keep the existing Qubix colors, branding, artwork and layouts. This document governs typography; it does not authorize a site or game redesign.

## Approved shared navigation

`qb-site-header` is the single shared header implementation. Its desktop row is approximately 86.7px tall with zero outer radius, a standalone proportional Qubix logo on the left, independently centered content-sized navigation (approximately 580px at a 1536px viewport), and a 140–160px content-sized Get Started control on the right. Navigation hover and active states retain their existing per-item pastel colors and route-derived highlighting. Page or game CSS must not redefine these dimensions. The simplified Home header and fullscreen activity layouts remain separate approved variants.

The shared header uses Luckiest Guy with Noto Sans Khmer fallback, 16px base text, weight 400, normal line-height and `#253247` text. Text selection uses `#F2E8FF`.

## Single source of truth

- Runtime CSS: `frontend/assets/qubix-font.css`.
- Principal token: `--font-primary`.
- Compatibility alias: `--qb-font: var(--font-primary)` for existing components.
- Canvas bridge: `frontend/assets/qubix-typography.js`.
- Enforced policy and explicit exceptions: `frontend/scripts/font-policy.json`.
- Mandatory future-work instructions: project-root `AGENTS.md`.

Load the canonical CSS once in every document:

~~~html
<link rel="stylesheet" href="/assets/qubix-font.css?v=20261202-typography">
~~~

In component styles use `font-family: var(--font-primary)`, or inherit it. Do not redeclare the token, embed local font faces, add independent text-font imports, or introduce unrelated system/decorative families. Existing CSS imports in `src/styles/fonts.css` form a compatibility entry for cached pages only; new pages use the canonical URL directly.

## Fonts and legitimate fallback boundaries

`assets/fonts/luckiest-guy.ttf` is the same reviewed 73,320-byte principal file previously used by Rabbit Racing. It was relocated without altering its bytes; the old font and license URLs redirect to their canonical shared paths. Its Apache 2.0 license is retained beside it.

The principal file has one real weight, 400, and cannot supply Khmer glyphs. `assets/fonts/noto-sans-khmer.ttf` is the existing approved **Noto Sans Khmer** language fallback, now self-hosted with its complete SIL Open Font License. It supports variable weights 100–900. Its source is [Google Fonts' Noto Sans Khmer directory](https://github.com/google/fonts/tree/main/ofl/notosanskhmer).

`--font-khmer` preserves explicit Khmer-language handling. Material Symbols, symbol characters and emoji use `--font-icons`, `--font-symbols` and `--font-emoji` only in their narrowly scoped icon selectors. These are glyph-coverage exceptions, not alternate UI text styles.

Approved font-bearing SVG artwork and the existing third-party Lottie renderer are immutable exceptions. Smart Literacy's existing source declarations/imports are also protected under the owner's explicit no-modification instruction. The policy records exact files, reasons and hashes; no broad directory exemption is used.

## Reusable hierarchy

| Role | Size token | Supporting token |
| --- | --- | --- |
| Hero/display | `--font-size-display` | `--font-line-display` |
| Page heading | `--font-size-page` | `--font-line-heading` |
| Section heading | `--font-size-section` | `--font-line-heading` |
| Card title | `--font-size-card` | `--font-line-heading` |
| Body | `--font-size-body` | `--font-line-body` |
| Description | `--font-size-description` | `--font-line-body` |
| Button | `--font-size-button` | `--font-line-control` |
| Form label | `--font-size-label` | `--font-line-control` |
| Caption | `--font-size-caption` | `--font-line-body` |
| Game question | `--font-size-question` | `--font-line-heading` |
| Answer choice | `--font-size-answer` | `--font-line-control` |
| Score | `--font-size-score` | `--font-line-control` |

Opt-in `.qb-type-display`, `.qb-type-page`, `.qb-type-section`, `.qb-type-card`, `.qb-type-body`, `.qb-type-description`, `.qb-type-button`, `.qb-type-label`, `.qb-type-caption`, `.qb-type-question`, `.qb-type-answer` and `.qb-type-score` classes implement these roles.

New roles use the supported regular weight 400 without synthetic bolding. Use sizes, line heights, spacing and contrast for hierarchy. Existing game-specific sizes, weights and layout constraints remain intact to avoid flattening their identity or changing Rabbit Racing's approved presentation. A legacy numeric weight declaration does not create a new real font weight; no extra principal weight files exist. Body glyphs remain inherently playful/heavy because this is the owner's selected display face. Do not silently substitute another body family to hide that limitation.

## Canvas text

Load `/assets/qubix-typography.js` before a canvas renderer. It resolves the same CSS tokens:

~~~js
ctx.font = QBTypography.canvasFont(18, canvas);
void QBTypography.ready(canvas).then(redraw, handleFontFailure);
~~~

The name wheel and classroom tool keep their existing selection and fairness rules. Their only changes are font-family resolution, supported canvas weight and a redraw after local fonts load.

## Quality gate

`npm run check` invokes the font-policy checker and regression tests through the existing CI workflow. A focused command is:

~~~powershell
npm run check:fonts --workspace frontend
~~~

The check detects conflicting token/face definitions, unauthorized families/shorthands, canvas/runtime bypasses, unrelated theme families, duplicate or missing page loaders, decorative external font imports, new unapproved font files, and changes to protected artwork/language/vendor exceptions. Required font and license bytes are pinned.

This is a dependency-free source policy check, not a general CSS parser or substitute for browser review. Computed browser styles, actual font loading, missing glyphs, shadow-root text, canvas redraw, English/Khmer and responsive overflow must also be checked. Signed-in behavior must be reported as untested if the necessary account was not exercised.

