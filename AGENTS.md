# Qubix engineering instructions

Follow the user's global SES v1.0 instructions. Preserve existing working features and uncommitted owner changes.

## Qubix Principal Font Policy

Qubix uses **Luckiest Guy** as its one approved principal font family throughout the application.

Every future review, revision, redesign, bug fix, UI modification, new component, new page, new game and new feature must follow the existing principal font.

Developers and AI coding agents must:

- Read `frontend/assets/qubix-font.css`, `docs/DESIGN_SYSTEM.md` and `frontend/scripts/font-policy.json` before implementing UI.
- Reuse the centralized typography tokens, especially `--font-primary`; inherit the principal font and maintain its size/line-height hierarchy.
- Use only supported principal weight 400 in new typography roles. The font is a display face with intrinsic uppercase-style glyphs; do not invent missing weights or add unnecessary uppercase transformations.
- Never introduce another decorative font without explicit approval, or hardcode unrelated font families in CSS, HTML, theme configuration, inline styles, JavaScript, SVG UI text or canvas labels.
- Load the shared typography stylesheet exactly once in each new HTML document. Components and shadow hosts inherit its tokens; do not add local font faces or repeat external text-font imports.
- Use `QBTypography.canvasFont(size, canvas)` and its font-readiness boundary for canvas text. Do not use independent system-font canvas strings.
- Preserve existing approved logo and illustrated artwork. Font-bearing artwork exceptions are explicitly listed and hash-checked in the policy.
- Preserve necessary Khmer, icon, symbol, emoji and accessibility fallbacks. **Noto Sans Khmer is a required language fallback**, not an alternative decorative principal face.
- Keep the font/license resources and reviewed exception list intact. Adding an exception is an explicit policy change requiring justification; never use an exception to hide an unapproved UI font.
- Preserve Rabbit Racing's approved illustrated characters, cars, environment, colors, animation, layout, controls, flow, bot mechanics and scoring. Typography maintenance is not authorization to redesign it.
- Preserve Smart Literacy source unless the owner explicitly authorizes a change to that system. The current protected source is recorded by hash in the typography policy.
- Run `npm run check` (including font policy/tests), the relevant build/navigation checks and browser computed-font checks before completing UI work. Use `npm run check:fonts --workspace frontend` for a focused policy check.
- Check English and Khmer rendering, font loading, responsive text overflow, buttons and applicable game states before marking the task complete.

This policy is mandatory for all future Qubix development. It supplements existing instructions; an explicit owner request may authorize a reviewed policy change.

## Approved shared navigation contract

The shared `qb-site-header` in `frontend/assets/qubix-design-system.js` and `frontend/assets/qubix-design-system.css` is the canonical site header. Do not add page-specific header replacements or navigation geometry overrides. Desktop headers use an approximately 86.7px row, a content-sized independently centered navigation (approximately 580px at 1536px), a standalone proportional logo, and a content-sized 140–160px Get Started control. Typography is Luckiest Guy with Noto Sans Khmer fallback, 16px/400 with normal line height and `#253247` text; selection uses `#F2E8FF`. Preserve the route-derived active state, pastel item hover/active colors, dropdown behavior, and the simplified Home header. Any header change must be checked at 375px, 768px, 1024px, 1536px, and 1920px and must not be affected by game-specific styles.

## Canonical project documentation and cleanup policy

- `README.md` is the primary developer document. Keep architecture, setup, environment, Docker, Supabase, testing, deployment, cleanup, and release guidance there.
- `AGENTS.md` is the primary coding-agent document. Keep SES rules, Qubix UI/font/security principles, cleanup boundaries, and quality gates here.
- Supporting subsystem documentation (for example `backend/supabase/README.md`) and required licenses/third-party documentation may remain when they are required to operate or audit that subsystem.
- Dated audit reports are historical evidence only. Before removing one, search all tracked and generated references, migrate any unique guidance into `README.md` or `AGENTS.md`, and confirm that no build, test, deployment, or route process depends on it.
- Do not delete reports, routes, assets, migrations, containers, or owner changes merely because they look redundant. Present the cleanup inventory and request approval when deletion scope is material.

## Mandatory quality gates

Before reporting a task complete, inspect the affected implementation and run the smallest relevant complete set of:

1. `npm run check` and `npm run check:fonts --workspace frontend`.
2. `npm run build` and `npm run verify:build --workspace frontend`.
3. `python frontend/tests/verify_navigation.py --http --base-url http://127.0.0.1:8002` when the preview is available.
4. Browser checks for the affected route at desktop and narrow mobile widths, including page errors, overflow, assets, computed font, and the requested interaction.
5. `npm audit --omit=dev --audit-level=high` for dependency-affecting work.
6. `git diff --check` and a review of `git status`; preserve all unrelated owner changes.

Infrastructure checks must use the existing Dockerfile, docker-compose.yml, and `backend/supabase/config.toml`. Never expose Docker port 2375, reset Supabase, delete volumes, weaken RLS, or print keys. Report blocked authenticated/hosted checks honestly.
