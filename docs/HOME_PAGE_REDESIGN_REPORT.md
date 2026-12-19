# Qubix homepage redesign — 2 December 2026

> STATUS: REVERTED on 2 December 2026 at the owner's request. The previous homepage is restored byte-for-byte. The design and font proposals below are historical, not the current site. See HOME-002 and the external restoration reports for verification.

## Outcome and remaining decision

The homepage layout, original-owl motion, seven-game showcase, audience illustrations, learning journey and final CTA are implemented and verified locally. The typography request is only partially resolved: Luckiest Guy has one heavy display weight. The proposed homepage-only use of the existing Noto Sans Khmer family for body text/buttons awaits the owner's answer. The existing principal face remains in use; no substitute body face was silently applied.

Local URL: http://localhost:8002/01._qubix_public_homepage/code.html

Global SES instructions were read from C:\Users\MSI\.codex\AGENTS.md and preserved. The current live homepage served as the design reference. A responsive browser prototype was inspected before application.

## Implementation and files

Modified:

- frontend/01._qubix_public_homepage/code.html — semantic, real HTML components; existing logo, bilingual/menu behavior and audience/auth destinations; seven practice-game entry links; separate mascot, educational objects, clouds and hills; illustrated journey; accessible skip link.
- frontend/assets/qubix-homepage-refresh.css — one homepage-owned stylesheet replacing accumulated inline/override styles. Maximum 1280 px content, 12-column hero, 88 px desktop section spacing, 24 px card gaps, 22–24 px containers, 48–52 px content buttons, three/two/one-column showcase, reduced motion and responsive menus.
- frontend/assets/qubix-homepage-owl.js — existing Lottie player reused; original data fetched and augmented in memory with independent eye/head/wing SVG groups. Original source artwork and logo bytes remain unchanged. Existing body motion retained, without bouncing the entire mascot. A working transparent static fallback is provided.
- README.md — updated the single project tracker.

Created:

- frontend/assets/qubix-homepage.js — original homepage-only menus and English/Khmer behavior extracted from inline code, extended to all seven cards/statuses and benefit indicators. English game copy is read from the original HTML rather than duplicated in a second list.
- frontend/assets/game-art/homepage-audiences.webp — original generated transparent character atlas (children, parent/child, teacher), approximately 306 KB.
- frontend/assets/game-art/homepage-owl-still.svg — approximately 29 KB, deterministic export of the supplied original blue owl's first vector frame. Used by the CTA and hero fallback.
- docs/HOME_PAGE_REDESIGN_REPORT.md — this report.

No existing file was deleted. Obsolete homepage inline CSS, repeated visual overrides, subject-tile rules, entire-image bobbing and inline runtime handlers were replaced. No second homepage route, duplicate scoring logic, animation library or package dependency was introduced.

The display face reuses the existing local Luckiest Guy file instead of duplicating its bytes. Its current asset location is inside Rabbit Racing; future shared-font relocation should preserve that game's existing public URL. No game file was modified for this reuse.

## Availability and permissions

All seven games are implemented local practice activities in the existing catalog; their corresponding entry screens were opened in the browser. Therefore all seven receive green Ready to Play status. No artificial Coming Soon game was invented to fill the layout. Orange styling is available for a future real unavailable state.

Cards use the existing catalog destinations: standalone Alien Spelling, Rabbit Racing and Wheel Spin; existing /games/?game=... players for Ship Battle, Claw Machine, Potion Lab and Balloon Pop. The former homepage sent every game card to the generic question library; individual cards now open their actual existing players. Explore Activities continues to use /explore-questions.html#question-sets.

Children, parents and teachers retain their original functional destinations. No admin role, role escalation, auth/session change, database endpoint, schema, permission or RLS change was introduced. Smart Literacy and all game mechanics were preserved.

## Visual and accessibility review

The actual application was tested at 390, 768, 1280, 1440 and 1920 px, in English and Khmer. Both locales retain the existing language preference key and keyboard-capable language menu. The header, auth menu, audience actions, showcase and final CTA remain actual controls.

Verified:

- One-column mobile, two-column tablet and three-column desktop card grids.
- Exactly 24 px card gaps, 16:9 thumbnails, equal card heights within each row, and no horizontal document overflow.
- Content button heights of at least 48 px.
- Every HTML image decoded successfully; decorative audience atlas checked in actual screenshots.
- Original brand logo and blue owl kept; transparent SVG fallback removes the visible rectangular mascot backing.
- Existing language persistence, translated titles/descriptions/statuses/buttons/benefits, menu focus and Escape behavior.
- Owl animation playback, separate blink/head/wing groups, no whole-mascot bounce, live reduced-motion preference and existing accessibility-setting behavior.
- Animation fetch failure leaves a decoded, visible blue-owl fallback.
- Real hero navigation and seven functioning game entry pages.
- Content remains visible without section-entrance enhancement; decorative layers do not intercept controls.

The display font cannot provide regular body weights or normal sentence-case glyph styling. That limitation is reported rather than simulated with unsupported font weights; font synthesis is disabled. The proposed existing Noto Sans Khmer body-face refinement is pending approval. This remains an open visual requirement.

## Checks actually executed

From D:\Qubix:

- node frontend/scripts/check.mjs — syntax checked 99 JavaScript files; 95/95 tests passed.
- python frontend/tests/verify_navigation.py --http --base-url http://127.0.0.1:8002 — 48 pages, 26 destinations, zero failures.
- node frontend/scripts/build.mjs — 271 public files and 194 routing rules verified.
- git -c core.safecrlf=false diff --check — passed.
- Temporary Playwright/Chrome harness — 11 grouped checks passed, covering ten viewport/locale views, every unique homepage destination/anchor, all seven actual player entry screens, hero routing, menus, persistence, motion, fallback and protected-source hashes.
- Byte comparison — 133 protected game/backend/literacy/brand/mascot source files unchanged.
- Final preference check — existing data-qb-reduced-motion setting disables both added CSS motion and vector playback.
- 120-frame real RAF samples — initial desktop sample 53.71 FPS at 1440 px; mobile-sized desktop sample 59.97 FPS at 390 px, p95 about 16.8 ms each. These are headless desktop-browser samples, not physical-phone benchmarks or a guaranteed frame rate.

The full browser harness reported no uncaught page errors and no failed local HTTP responses. Its remote Google Fonts CSS requests were fulfilled with empty CSS to isolate local rendering; the principal display face itself loaded from its real local file. Khmer rendering used the existing fallback stack. The intentionally failed animation request was tested separately as an expected failure.

Existing project-wide mixed-module and documentation-only /qb_kids wildcard warnings remain. No new lint/type command was invented; the project exposes JavaScript syntax/tests and build/navigation verification.

## Evidence and next step

External output folder:

C:\Users\MSI\.codex\visualizations\2026\11\18\01a1ed3b-faf5-7f43-9fda-29259bb7a37d\outputs\home-redesign-20261202

It contains five before screenshots, ten after screenshots, homepage-hero.png, desktop-comparison.png, review.html, browser-report.json, final-review.json, the reproducible temporary browser scripts and pre-change source backups.

No screenshot or generated full-page image is used as the website. The only new generated bitmap is the audience-character atlas. Its prompt requested three transparent, independently usable Southeast Asian learning vignettes in Qubix's navy/mint/coral/blue palette, with no labels, logos, buttons or UI. The original blue owl, game covers and brand remain existing assets.

Remaining work: owner decision on readable body typography, followed by a viewport recheck if that choice changes. Physical-device and hosted signed-in role acceptance remain outside this local homepage verification. No commit, push, database operation or production deployment was performed.

## HOME-AUDIENCE — Children and teachers

Local QA complete. The homepage presents two audience cards with working links to Games and Teacher Tools. Updated the audience heading, footer, metadata, and locale strings in `frontend/01._qubix_public_homepage/code.html`. The layout uses the existing typography and responsive grid. English and Khmer passed browser checks at 390, 768, and 1280 px. Repository checks passed 114 tests, production build verification, and navigation checks across 50 pages. This public homepage copy and layout change requires no authentication or database changes.
