# Qubix

The project is maintained in `D:\Qubix`.

## Hosting

- Requested production hostname — https://qubix.vercel.app (currently serves a different app and is not assigned to this project).
- Repository — https://github.com/diday-11b/QBIX
- Vercel builds the repository root on pushes to `main` and serves `frontend/dist/`.

## Folders

- `frontend/` contains the pages, games, browser assets, authentication UI, frontend tests, and build scripts.
- `backend/supabase/` contains Supabase configuration, database migrations, and SQL tests.
- The repository root contains Git, npm workspace, CI, and Vercel configuration.

## Architecture

Qubix is a static, feature-oriented frontend with a Supabase data boundary:

- `frontend/` — public HTML routes, shared assets/components, and game entry pages.
- `frontend/src/components/` — canonical site shell and shared interface components.
- `frontend/src/games/shared/` — shared game lifecycle, sessions, timing, bot, navigation, and settings.
- `frontend/src/games/<slug>/` — game-specific settings, questions, rendering, styles, and artwork.
- `frontend/assets/` — shared browser services, design tokens, fonts, and vendor bundles.
- `frontend/scripts/` — build, preview, route, typography, and policy checks.
- `frontend/tests/` — Node regression tests and navigation verification.
- `backend/supabase/` — migrations, RLS policies, and SQL tests; no schema changes are made by the static frontend build.

There is one shared site shell/header implementation and one shared game runtime. New games should register their catalog entry, add a feature folder under `frontend/src/games/`, and reuse the shared settings/access/session lifecycle rather than copying another game's engine. New teacher tools should follow the existing availability configuration and shared Teacher Tools shell.

## Local development

From `D:\Qubix`:

```powershell
npm ci --ignore-scripts
npm run build
npm run preview
```

The preview serves `frontend/dist/` at `http://127.0.0.1:8002`. For local browser data access, copy `frontend/.env.example` to the local environment used by the build and provide only `SUPABASE_URL` and the public `SUPABASE_PUBLISHABLE_KEY`. Never use a service-role key or OAuth secret in frontend configuration.

## Docker

Docker is an optional production-like static preview. The existing single-service Compose definition is the canonical container architecture; it builds the root `Dockerfile`, serves port 8080, runs read-only, drops capabilities, and exposes `/healthz` for its healthcheck.

```powershell
docker compose config --quiet
docker compose up --build
```

Set `QUBIX_PORT`, `QUBIX_BIND_ADDRESS`, `QUBIX_IMAGE`, `QUBIX_CPUS`, and `QUBIX_MEMORY_LIMIT` only when needed. Do not add a second web service or database container; Supabase remains the separately managed data service.

## Supabase

Supabase setup, migration order, RLS boundaries, local start/test commands, and environment-variable guidance are maintained in [backend/supabase/README.md](backend/supabase/README.md). The safe sequence is `supabase start`, `supabase test db`, review, then `supabase db push` only with explicit authorization. This checkout currently has no verified live Supabase CLI link, so database health and hosted auth must be treated as unverified until the CLI/project is configured.

## Testing and troubleshooting

Run the targeted gates before a change is considered complete:

```powershell
npm run check
npm run build
python frontend/tests/verify_navigation.py --http --base-url http://127.0.0.1:8002
npm audit --omit=dev --audit-level=high
```

If a route is missing, inspect `frontend/scripts/build.mjs`, `vercel.json`, and the shared navigation/catalog registration before adding a new page. If a game flashes unstyled content, verify its shared stylesheet is loaded through the game style loader and check the build output for the route and imported artwork. If account data is empty, confirm public Supabase configuration, Auth redirect URLs, RLS, and migration parity; do not substitute demo records for a backend failure.

## Phase 02 verification — 18 December 2026

- Canonical Docker files verified: root `Dockerfile` and root `docker-compose.yml`. No additional Docker files were created or changed.
- `docker compose config --quiet` parsed the Compose definition. Docker Desktop/daemon is not installed or running in this environment, so container health and persistence were not verified.
- Supabase configuration and public browser config are present, with no tracked secret environment files. The Supabase CLI is unavailable, so Auth, RLS, storage, persistence, and guest/student/teacher account workflows remain unverified.
- `npm run check --workspace frontend`: 120/120 passed.
- `npm run build --workspace frontend`: 344 public files and 194 route rules passed.
- `python frontend/tests/verify_navigation.py --http --base-url http://127.0.0.1:8002`: 51 pages, 27 destinations, 0 failures.
- `npm audit --omit=dev --audit-level=high`: 0 vulnerabilities.
- No duplicate or unused item was removed because the worktree contains pre-existing owner changes and no candidate met the safe-removal threshold during this pass.

## Phase 02 continuation — 18 December 2026

- Confirmed the only Docker configuration files are the approved root `Dockerfile` and `docker-compose.yml`; no duplicate Compose or Dockerfile was added.
- Docker Desktop was present and launch was requested, but the engine remained inaccessible through `docker_engine` (permission/API-pipe failure). Container health and persistence therefore remain blocked.
- Removed 26 confirmed temporary QA browser-profile/tool directories (`.qa-*`, `.tmp-chrome-tools*`) and one audit-only Docker config directory from the repository root. No source, route, asset, migration, or test file was removed.
- Supabase CLI remains unavailable; no database, Auth, RLS, storage, migration, or volume operation was attempted.
- Regression/build/security gates remained green: 120/120 checks, 344 build files, 194 route rules, 51 pages/27 destinations (rerun after the build completed), and 0 high-severity npm audit findings.

## Run and verify

Run these commands from the repository root.

```powershell
npm ci --ignore-scripts
npm run check
python frontend/tests/verify_navigation.py
npm run build
npm run preview
```

The built site is served at `http://127.0.0.1:8002`. The build output is `frontend/dist/`.

The frontend connects directly to the existing Supabase backend through its browser client. The local public configuration is `frontend/assets/supabase-config.js`, which is ignored by Git. The environment-variable template is `frontend/.env.example`.

See [deployment instructions](DEPLOYMENT.md) and [backend setup](backend/supabase/README.md). Backend database changes are managed separately from the frontend deployment.

## Game matches

The source retains seven games: Alien Spelling Shuttle, Ship Battle, Rabbit Racing, Claw Machine Toy Drop, Potion Lab Alchemy, Balloon Pop Math Sprint, and Wheel Spin Carnival. Five are enabled for the current release: Alien Spelling Shuttle, Ship Battle, Rabbit Racing, Balloon Pop Math Sprint, and Wheel Spin Carnival. Claw Machine Toy Drop and Potion Lab Alchemy remain marked Coming Soon; their source and assets are preserved for future release approval. The enabled competitive games use the shared bot engine in frontend/assets/qubix-bot-engine.js; Wheel Spin Carnival is a local name picker with no competitors.

Guests can finish matches without signing in. Signed-in players save private bot-practice summaries through the existing Supabase client. These summaries live in practice_game_results and do not award verified classroom progress or rewards. A failed account save keeps the local result and offers a retry. Online Player vs Player remains unavailable.

Game regression coverage is in frontend/tests/bot-competition.test.cjs, frontend/tests/practice-results.test.cjs, and frontend/tests/rabbit-racing.test.cjs. Database ownership checks are in backend/supabase/tests/bot_practice_results.test.sql.

## Project task tracker

This section is the canonical engineering task tracker. Exported client spreadsheets are dated snapshots.

### BRAND-001 — Rename the project brand to Qubix

- Date: 30 November 2026.
- Stage: 10 — Production readiness; local implementation and verification complete, release pending approval.
- Dependencies: existing static frontend, Supabase integration, shared design system, and Vercel routing.
- Acceptance criteria: Qubix visible branding; matching package and asset names; valid internal links; legacy URL redirects; existing practice history retained; desktop and mobile layouts preserved.
- Implementation: complete locally. Renamed 91 frontend files/directories and updated branding in HTML, JavaScript, SVG, styles, documentation, package metadata, and build/test references. Reused the vector mascot with the text wordmark as the shared active logo.
- Modified files: frontend pages, assets, components, scripts, tests, design documents; root package.json/package-lock.json, vercel.json, README.md, DEPLOYMENT.md; backend/supabase/README.md. No database migrations changed.
- Duplication/code review: no duplicate implementation copies; 88 routing aliases preserve old public URLs. Existing saved-practice storage key retained for compatibility.
- UI/UX review: homepage, game catalog, and game library passed desktop (1440 px) and mobile (390 px) checks, image decoding, and horizontal-overflow checks.
- Security review: no authentication, RLS, credentials, or backend schema changes; existing build credential checks passed.
- Checks: node frontend/scripts/check.mjs — 95 JavaScript files checked, 80/80 tests passed; python frontend/tests/verify_navigation.py — 48 pages, 26 destinations, zero failures; node frontend/scripts/build.mjs — 275 public files built and verified; temporary Playwright/Chrome checks — 88 redirects and six page/viewport combinations passed.
- Remaining issues: existing Node MODULE_TYPELESS_PACKAGE_JSON warning remains. The D:\QBIX folder, GitHub repository slug, hosting project/domain, and legacy storage identifiers remain operational identifiers. Historical prototype raster screenshots are retained. Production is unchanged until a release is approved.
- Recommended next task: approve a commit and production deployment of the Qubix rebrand.

### VERIFY-001 — Recheck the local Qubix site

- Date: 30 November 2026.
- Stage: 9 — Quality assurance; complete locally.
- Objective and dependencies: verify the Qubix rebrand against the built local preview and existing navigation/game components.
- Acceptance criteria: reachable preview on port 8002, correct brand, valid legacy links, seven catalog entries, working search and wheel selection, no mobile horizontal overflow.
- Implementation: restored the stopped local preview on port 8002. Fixed Alien Spelling's aspect-ratio/minimum-height overflow by explicitly constraining its scene width to its container.
- Modified files: frontend/games/alien-spelling/mission.css and this tracker. No duplicate implementations or dependencies added; no authentication, credentials, permissions, or database changes.
- Checks executed: node frontend/scripts/check.mjs (80/80 tests passed); python frontend/tests/verify_navigation.py (48 pages and 26 destinations, zero failures); node frontend/scripts/build.mjs (275 public files verified); git diff --check (passed). Temporary Playwright/Chrome scripts checked 88 redirects, 20 desktop/mobile views with Qubix branding and decoded images, seven catalog cards and search filtering, three distinct no-repeat wheel winners, roster/history persistence after reload, and initialization of four shared gameplay screens.
- UI/UX review: Alien Spelling initially overflowed to 622 px at a 390 px viewport. After the CSS fix, document widths match viewports at 320, 375, 390, and 768 px. Final 390 px screenshot reviewed. All 20 page/viewport checks passed after the fix.
- Remaining issues and limits: live signed-in account/database workflows and full completion of every game were not exercised in this recheck. Existing Node module-type warning remains. No commit or deployment performed.
- Recommended next task: approve the rebrand release, or perform signed-in acceptance testing before release.

### BRAND-002 — Replace the site logo with the supplied owl

- Date: 30 November 2026.
- Objective: use the owner's supplied owl artwork as the Qubix site logo.
- Stage/status: UI refinement and quality assurance complete locally; release pending approval.
- Dependencies: shared header/footer, homepage, authentication pages, dashboard logo references, build verification and Vercel routing.
- Acceptance criteria: original owl artwork preserved; one canonical logo asset; full owl visible in logo containers; accessible owl descriptions; old logo URLs remain valid; responsive layouts preserved.
- Implementation/files: replaced the lion asset with frontend/assets/brand/qubix-owl-mark.svg; updated logo references in homepage, teacher dashboard, question manager, roster, sign-in, auth callback/onboarding, shared site-shell/site-interface, shared design-system, and build verifier. Updated logo fitting in site-shell.css and qubix-design-system.css and logo redirects in vercel.json.
- Duplication/code review: one canonical owl asset, original embedded image bytes unchanged, no new dependencies. Historical illustrative lion artwork remains separate from the brand logo.
- Security review: supplied SVG contains no scripts, event attributes, or external image URLs. No account, database, credential, or permission changes.
- Checks executed: node frontend/scripts/check.mjs (80/80 tests passed); python frontend/tests/verify_navigation.py (48 pages, 26 destinations, zero failures); node frontend/scripts/build.mjs (275 public files verified); git diff --check passed. Temporary Playwright/Chrome checks passed for eight page/viewport combinations at 1440 and 390 px, decoded owl images, no horizontal overflow or local request errors, and three legacy logo URL redirects. Mobile screenshot reviewed. Embedded image payload compared byte-for-byte with supplied source.
- Remaining issues: source SVG embeds a raster image and is approximately 1.77 MB. Artwork is preserved as supplied. No production deployment performed.
- Recommended next task: approve the accumulated Qubix branding release.

### HOME-001 — Replace the homepage waving lion with the supplied owl animation

- Date: 30 November 2026.
- Objective/stage: homepage mascot replacement; implementation and quality assurance complete locally.
- Dependencies: existing Lottie Light vendor player, homepage layout, Qubix owl logo fallback, English/Khmer interface labels, build verifier.
- Acceptance criteria: supplied owl animation replaces the hero lion, works on desktop/mobile, plays automatically without a visible animation control, honors reduced-motion preferences, and preserves a visible static fallback on load failure.
- Files: added frontend/assets/animations/qubix-homepage-owl.json and frontend/assets/qubix-homepage-owl.js; modified homepage code.html, qubix-homepage-refresh.css, site-interface.js, verify-build.mjs, and this tracker.
- Implementation: reused the existing Lottie player with the supplied two-second, 512-by-512 animation. Configured automatic playback without a pause button, page-visibility pausing, a reduced-motion first frame, and the existing owl logo as a loading/error fallback. Updated the hero's accessible English/Khmer description.
- Duplication/code quality: one animation asset and one scoped initializer, no new dependency or duplicate player. Supplied JSON is byte-for-byte unchanged.
- Security: no external image paths in supplied animation assets; no credentials, account, permission, or backend changes.
- Checks executed: node frontend/scripts/check.mjs (80/80 tests passed); python frontend/tests/verify_navigation.py (48 pages, 26 destinations, zero failures); node frontend/scripts/build.mjs (277 public files verified); git diff --check passed. Temporary Playwright/Chrome checks passed at 1440 and 390 px for animation frame advancement, no horizontal overflow, absence of old hero image, and English/Khmer labels. Final follow-up checks passed at both widths for autoplay with no animation button and live reduced-motion changes. The updated initializer also passed node --check. Reduced-motion mode stays paused at frame zero. Aborted JSON load shows a decoded static owl fallback and no animation control. Mobile screenshot reviewed.
- Remaining issues: changes are local and await an approved release. No commit or deployment performed.
- Recommended next task: review and approve the Qubix branding release.

### CLEAN-001 — Codebase cleanup and DevOps audit

- Date: 1–2 December 2026.
- Objective/stage: inspect existing source, classify candidates, preserve owner changes, apply low-risk consolidation and verification improvements; local implementation and QA complete, release readiness conditional.
- Dependencies: current static frontend, Supabase source/history, Vercel compatibility routes, existing npm workspace, and CI.
- Acceptance criteria: no UI redesign or business-logic change; recoverable cleanup; old URLs preserved; no uncertain or roadmap deletion; seven games retained; actual before/after verification and rollback report.
- Implementation: consolidated 17 identical images and one equivalent page-loader script behind compatibility redirects; shared the vocabulary generator; canonicalized email callback construction; repaired configurable HTTP navigation verification; excluded developer-only files from public output; strengthened build/route checks and CI runtime controls. Existing local Auth callback entries and site_url were preserved, with port-8002 canonical callbacks added in source.
- Modified files/testing/evidence: see [CODEBASE_CLEANUP_REPORT.md](docs/CODEBASE_CLEANUP_REPORT.md), [reference map](docs/CODEBASE_REFERENCE_MAP.json), and [candidate ledger](docs/CODEBASE_CLEANUP_CANDIDATES.json).
- Actual checks: 90/90 JavaScript tests, 178/178 isolated SQL assertions, all seven guest game flows, 28 viewport checks, mocked signup/reset callbacks, 193 functional route rules, 48 direct HTML pages, 26 HTTP navigation destinations, 404 behavior, build and diff checks passed. Source migrations and game mechanics were retained unchanged.
- Remaining issues: the running local stack still records 26/27 migrations and lacks private practice history; hosted account/provider checks and full independent security attack-surface verification remain unperformed; documentation-only /qb_kids wildcard retained as INVESTIGATE; floating browser dependencies and Node mixed-module warning retained for controlled follow-up.
- Recommended next task: reconcile the missing local migration under approval, validate real account workflows, and resolve the docs-only route before approving a commit/release. No commit, push, or production deployment performed.

### RACE-001 — Rabbit Racing illustrated UI/UX redesign

- Date: 2 December 2026.
- Objective/stage/status: redesign Rabbit Racing's four existing screens; stages 2–9 implemented and verified locally, stage 10 release preparation documented. Production release remains pending approval.
- Dependencies: existing static route, Qubix design tokens/approved Luckiest Guy face and owl, unchanged race core, shared MatchClock/MatchBot, existing private practice-results/account APIs.
- Acceptance criteria: illustrated introduction → garage → real 3–2–1–GO starting line → separate four-answer challenge; original characters/difficulty/scoring/bot; two-second automatic correct-answer feedback; retry without advancement; effects-only sound; pause/restart/fullscreen/exit; responsive and reduced-motion behavior; actual browser screenshots and checks.
- Implementation: original layered rabbit-expression, chassis, wheel, scenery, mountain and environment assets; independently animated presentation; local approved font with license; real Web Audio effects with persisted mute; strict authorized saved-set adapter with explicit local fallback; fullscreen state/Escape handling and safe persisted-page restoration.
- Files modified: frontend/games/rabbit-racing/app.js, styles.css, index.html, README.md; this tracker. Created art.js, sound.js, questions.js, eight files under that game's assets/, and frontend/tests/rabbit-presentation.test.cjs. Removed the unused voice.js and unused runtime imports. No Home, other game, Smart Literacy, shared backend or migration source was changed by this task.
- Duplication/code review: one game route, one race state machine, shared bot/timing/results reused; one presentation factory per car/scenery layer, no animation dependency; original core hash verified unchanged. Prior uncommitted owner work retained.
- UI/UX review: four-screen desktop and mobile screenshots reviewed; initial answer-font inheritance and lane-label overlap corrected. All four screens passed at 1440, 768, 390 and 320 px; answers meet 44 px touch target and at least 20 px text. Original generated scenery draft was rejected for edge artifacts; only the cleaned final atlas is shipped.
- Security review: content uses textContent; saved IDs/choice shape validated; existing authorized question APIs and RLS retained; no new credentials, permissions, backend endpoints or production data operations. No verified classroom rewards implied by private practice summaries.
- Commands/results: node frontend/scripts/check.mjs — 98 JavaScript files checked, 95/95 tests passed; python frontend/tests/verify_navigation.py --http --base-url http://127.0.0.1:8002 — 48 pages, 26 destinations, zero failures; node frontend/scripts/build.mjs — 268 public files, 194 routing rules verified; git -c core.safecrlf=false diff --check — passed after file-ending cleanup. Final Rabbit-specific rerun: node --test frontend/tests/rabbit-racing.test.cjs frontend/tests/rabbit-presentation.test.cjs — 16/16 passed.
- Browser evidence: 17 grouped Playwright/Chrome checks passed, including complete player and independent Dash wins, pause/countdown/feedback timing, keyboard input, no double awards, mute persistence and zero speech, restart/retry, native/fallback fullscreen, exit and saved-content API fixtures/denial. Six final art/motion checks and three final control/restoration checks also passed. Six WebP assets decoded. No uncaught page errors or failed local HTTP responses in the full browser run.
- Performance: 120 real RAF intervals averaged approximately 59.98 FPS at desktop 1440 and mobile-sized 390 px in headless desktop Chrome; p95 17.2/17.8 ms. Physical phones were not benchmarked.
- Evidence location: external Codex output folder rabbit-redesign-20261202, containing review.html, before-after-review.png, four original and four redesigned desktop screenshots, mobile/result screenshots, browser-report.json, final-art-review.json and final-controls-report.json. Detailed maintenance notes are in frontend/games/rabbit-racing/README.md.
- Remaining limits: saved sets must fit the unchanged 30-question, four-answer, text-only contract; incompatible sets are rejected honestly. Real signed-in hosted reads/saves, physical-device performance/audio and production deployment remain unverified. Existing mixed-module and docs-only legacy wildcard warnings are unchanged. No commit, push or deployment performed.
- Recommended next task: owner review of the four Rabbit Racing screens and signed-in acceptance with a compatible saved set before approving release or extending the design to other games.

### HOME-002 — Homepage redesign reverted at owner request

- Date: 2 December 2026.
- Objective/stage/status: restore the previous homepage following the owner's instruction “Use my old one”; restoration and local QA complete.
- Dependencies/acceptance: original pre-redesign source backups; original layout, owl animation, English/Khmer menus and navigation.
- Files: restored frontend/01._qubix_public_homepage/code.html, frontend/assets/qubix-homepage-refresh.css and frontend/assets/qubix-homepage-owl.js byte-for-byte. Removed only the redesign additions qubix-homepage.js, game-art/homepage-audiences.webp and game-art/homepage-owl-still.svg, preserving external backups.
- Review: all three restored hashes match their originals; no duplicate homepage or replacement route retained. Original six-card homepage restored. No game, Smart Literacy, auth, role, permission or database changes.
- Verification: build verified 268 public files and 194 routing rules; HTTP navigation verified 48 pages and 26 destinations with zero failures; restored owl JavaScript syntax passed. Browser checks at 1440 and 390 px passed for original cards, owl playback, menus, English/Khmer switching, no horizontal overflow and no uncaught page errors.
- Evidence: external home-redesign-20261202/restore-report.json and restore-browser-report.json, restored screenshots and rejected-version source backup.
- Remaining issues: no restoration blocker. Earlier font-change questions and redesign previews are superseded by the restoration request. Existing project warnings remain. No commit, push or deployment performed.
- Recommended next task: review the restored original homepage locally; make further UI changes only from a new brief.

### TYPE-001 — Global principal font standardization

- Dates: 2–3 December 2026 (Asia/Bangkok).
- Objective/stage/status: standardize the approved Luckiest Guy principal throughout Qubix; stages 1–10 completed locally, release pending approval.
- Dependencies: approved existing face, Noto Sans Khmer fallback, shared styles, static build/routing, existing guest game flows.
- Acceptance criteria: one canonical token and font resource set; seven games consistent; Rabbit artwork/layout/mechanics and Smart Literacy source preserved; permanent instructions, CI gate, real browser font/glyph/overflow evidence and audit report.
- Implementation/files: shared font CSS/resources; 76 inventoried existing text files; canvas bridge; dependency-free policy/checker with ten tests; two legacy font redirects; AGENTS.md and docs/DESIGN_SYSTEM.md. Full file inventory and review: [GLOBAL_TYPOGRAPHY_AUDIT.md](docs/GLOBAL_TYPOGRAPHY_AUDIT.md).
- Duplication/code quality: 37 redundant external text-font references and 15 duplicate icon references removed; 18 theme configurations unified; one principal token and one canvas bridge; no new package dependencies. Exact protected artwork/vendor/language exceptions are hash-checked.
- UI/UX: 48 HTML entries visited at 1440/390 px; actual Chrome principal/Khmer font use confirmed; seven games and 40 state/viewport checks passed; Rabbit four-screen geometry matches original. Six pre-existing legacy overflow entries remain unchanged and documented.
- Security: no credentials, permissions, database changes or production data writes; font/license bytes pinned; signed-in hosted functionality not exercised.
- Commands/results: node frontend/scripts/check.mjs — 100 JS files, 105/105 tests, zero typography failures; node frontend/scripts/build.mjs — 271 public files, 196 route rules; python frontend/tests/verify_navigation.py --http --base-url http://127.0.0.1:8002 — 48 pages/26 destinations, zero failures; git -c core.safecrlf=false diff --check — passed. ASCII/Khmer glyph inspection found zero missing characters.
- Remaining issues: no typography blocker; protected Smart Literacy retains its import; principal has only real weight 400 and intrinsic uppercase-style glyphs; legacy overflow, Node mixed-module and docs-only wildcard warnings remain. No commit, push or deployment.
- Recommended next task: owner typography review locally; handle legacy responsive debt or release only as a separate authorized task.

### ALIEN-001 — Alien Spelling Shuttle premium space transformation

- Date: 3 December 2026.
- Objective/stage/status: professional illustrated seven-stage preparation/game/results presentation; discovery through local production-readiness QA complete, release pending approval.
- Dependencies: approved Luckiest Guy/Qubix colors, existing 60-word banks/Round, pausable clock, independent MatchBot and account practice-results API.
- Acceptance: actual level/category selection/back persistence; sequential countdown; ten four-choice challenges; original 10/5 points and 1/0.5 boosts; separate animated race; accurate result/retry/Home exit; functional controls; five responsive sizes; protected Rabbit/Home/Smart Literacy; screenshots/report.
- Implementation/files: modified frontend/games/alien-spelling/index.html, app.js and mission.css; added game-local art.js, seven original WebP assets/asset notes, frontend/tests/alien-presentation.test.cjs and docs/ALIEN_SPELLING_SHUTTLE_FINAL_REPORT.md. This README remains the sole task tracker.
- Duplication/code review: reused original bank, clock, bot, fonts, header/confetti and persistence; removed the active legacy stylesheet import, inline/emoji presentation, unavailable placeholder cards and superseded CSS prototypes. No new dependency or duplicate engine/route.
- UI/UX: inspected design board before implementation; eight screens at five requested widths (40 samples), all 44px targets, no overflow/overlap, principal font retained; screenshot review corrected atlas gutter, blink quality, race-label placement and phone ship containment.
- Security/integration: textContent rendering, phase guards, one result record, original ownership APIs; 29 protected Home/Rabbit/Smart Literacy/account/question/bot files hash-identical. No credentials, backend/database/permission or production data changes.
- Actual tests: node frontend/scripts/check.mjs — 101 JS syntax checks, 107/107 tests, zero typography failures; node frontend/scripts/build.mjs — 279 files/196 route rules; python frontend/tests/verify_navigation.py --http --base-url http://127.0.0.1:8002 — 48 pages/26 destinations, zero failures; git -c core.safecrlf=false diff --check — passed. Complete ten-challenge player and independent bot win flows; retries, pause timing, mute, speech failure, fullscreen/restart/exit and account contract fixtures passed. Real race RAF samples averaged 16.67ms at 1440 and 390px on desktop Chrome.
- Remaining issues: no known local game blocker. Live signed-in account/reward saves, physical hardware/voice and cross-browser acceptance remain NOT TESTED. Linked arbitrary question sets remain a clearly disclosed pre-existing unsupported adapter. Existing module/wildcard warnings remain. No commit, push or deployment.
- Evidence/recommended next task: see [final report](docs/ALIEN_SPELLING_SHUTTLE_FINAL_REPORT.md) and external alien-premium-20261203 gallery; owner visual acceptance and live signed-in acceptance before a separately approved release.

### BALLOON-001 — Balloon Pop Math Sprint festival transformation

- Date: 3 December 2026.
- Objective/stage/status: complete unique illustrated balloon festival UI and real question → feedback → pop flow; discovery through local readiness verification complete, release pending approval.
- Dependencies: existing Luckiest Guy/Qubix tokens, arithmetic generator, Session/shuffle/efficientPoints, shared clock/bot, settings and practice-results APIs.
- Acceptance: supported Easy/Medium addition and Hard multiplication; ten four-choice questions; actual speed-bonus/attempt points; independent Math Bot; sequential countdown; separate math/pop screens; safe duplicate/pause guards; true results/retry/Home exit; five viewport sizes; protected games and account behavior preserved.
- Files: new frontend/games/balloon-pop-math-sprint/{index.html,app.js,round.js,art.js,styles.css,assets/}; seven new tests in frontend/tests/balloon-presentation.test.cjs; Balloon-only dispatch condition in frontend/src/games/index.js; corrected own catalog metadata; docs/BALLOON_POP_MATH_SPRINT_FINAL_REPORT.md and this existing tracker.
- Duplication/code review: shared rules/generator/bot/account logic reused; one active flow, no new dependency/font/database/API. Legacy modules retained for compatibility; no uncertain destructive cleanup.
- UI/UX review: design board inspected before implementation; nine states × five viewports (45 checks), no horizontal overflow/overlapping buttons/wrong principal or targets below 44 px. Original art, independently animated layers/ribbons/fragments, actual score pulses and reduced motion. Actual pop-field RAF samples averaged 16.67 ms at 1440/390 px on desktop Chrome.
- Security/integration: native textContent, schema normalization and Session phase/paused guards; correct pop required before scoring; original owner/save APIs retained. Hash guard confirms all other inventoried frontend files, including Rabbit/Alien/Home/Smart Literacy/shared rules/account source, unchanged. No production writes, credentials or permissions added.
- Commands/results: node frontend/scripts/check.mjs — 104 JS syntax checks,114/114 tests,zero font-policy failures; node frontend/scripts/build.mjs —287 files / 196 route rules; python frontend/tests/verify_navigation.py --http --base-url http://127.0.0.1:8002 —49 pages / 26 destinations,zero failures; git -c core.safecrlf=false diff --check —passed. Full Hard player win198/0 and expiry/retry-heavy Easy bot win80/200; advanced modes/preferences, audio failure, paused pop/timer, account contract fixture and six regression routes passed.
- Remaining limits: no known local blocker; hosted signed-in save/rewards, physical-phone/voice output and cross-browser/device acceptance NOT TESTED. Saved arbitrary question sets remain a disclosed preview/built-in-bank boundary. Existing module/wildcard warnings unchanged. No commit/push/deployment.
- Evidence/next task: [final report](docs/BALLOON_POP_MATH_SPRINT_FINAL_REPORT.md), external balloon-premium-20261203 gallery. Owner visual acceptance and live signed-in acceptance before a separately approved release.

### RELEASE-001 — Use one Qubix production hostname

- Date: 4 December 2026.
- Stage/status: local release preparation verified. Production cutover is blocked because the requested hostname serves a different application.
- Objective and dependencies: use one production hostname under the Qubix name. The cutover requires a hostname the project controls, GitHub write access, and the existing Vercel and authentication configuration.
- Acceptance criteria: the maintained game-library route loads with its question selection, the two retired spellings return 404, and the verified production hostname serves the release.
- Files changed: vercel.json, DEPLOYMENT.md, and this tracker. Removed two aliases to the same game-library implementation. No application code, credentials, or auth settings changed.
- Checks passed: npm run check (114 tests), npm run build (287 public files and 194 route rules), HTTP navigation (49 pages and 26 destinations), and targeted HTTP checks (canonical URL 200, both retired URLs 404).
- Remaining issues: GitHub remote access could not be verified from this environment. Hosted authentication and the production cutover still require verification. Older hosted addresses are still active.

### DEVOPS-001 — Verify local production readiness

- Date: 4 December 2026.
- Stage and acceptance: local release verification completed. An approved hostname, hosted authentication, CI gates, and production promotion still require verification.
- Changes: connected shared and Questions navigation to existing routes, corrected the Khmer owl label, reused the owl favicon, retired the mock classroom from the public build and removed the empty legacy rewrite, shipped one pinned Supabase browser bundle, and hardened GitHub validation.
- Files: public frontend routes, shared components and styles, build and Vercel routing, CI workflow, vendor SDK and MIT license, and existing deployment documentation.
- Checks: 114 Node tests, 49 pages and 26 navigation destinations, 287 files and 194 route rules, 60 browser page/viewport checks, 27 disposable migration steps, and 178 pgTAP assertions passed. Targeted credential patterns returned no matches. npm audit reported zero npm-lockfile findings.
- Remaining: the requested hostname serves a different app. Confirm control of the intended hostname and validate hosted account flows, production migration parity, and required remote CI checks. Full independent security coverage and signed-in acceptance are pending.

## Current canonical project reference (2026-12-19)

This section supersedes older dated tracker entries above when they conflict with the current checkout.

### Source of truth

- Root documentation for developers: this `README.md`.
- Root instructions for coding agents: `AGENTS.md`.
- Frontend source: `frontend/`; backend source: `backend/supabase/`.
- Approved root container files: `Dockerfile` and `docker-compose.yml` only.
- Canonical shared game runtime: `frontend/src/games/`; compatibility routes remain until their callers are migrated and verified.
- Canonical shared site shell: `frontend/assets/qubix-design-system.js`, `frontend/assets/qubix-design-system.css`, and shared component modules.

### Route ownership map

| Public route family | Current owner | Compatibility note |
|---|---|---|
| `/games/` and registry-backed query games | `frontend/src/games/` plus `frontend/games/index.html` | Shared settings/access/play lifecycle is canonical. |
| `/games/rabbit-racing/`, `/games/wheel-spin-carnival/`, `/games/alien-spelling/`, `/games/balloon-pop-math-sprint/` | Existing standalone game folders under `frontend/games/` | These routes remain public and are covered by dedicated tests. |
| `/game-player.html` | Classroom activity adapter | Still referenced by classroom, assignment and progress modules; do not remove yet. |
| Numbered prototype routes | Existing compatibility pages and Vercel rules | Retain until a reference-complete migration and redirect test are approved. |

### Development and release gates

```powershell
npm ci --ignore-scripts
npm run check
npm run check:fonts --workspace frontend
npm run build
python frontend/tests/verify_navigation.py --http --base-url http://127.0.0.1:8002
npm audit --omit=dev --audit-level=high
```

Run browser checks against the built preview at `http://127.0.0.1:8002`. Do not report authenticated, RLS, storage, OAuth, or complete game acceptance as passed unless it was exercised against the target Supabase instance.

### Verified Phase 3 remediation

- Guarded the optional footer translation node in `frontend/src/components/site-interface.js`.
- Fixed the local public catalog RPC transport in `frontend/assets/qubix-supabase.js` without weakening RLS.
- Centralized Claw Machine and Potion Lab availability in `frontend/src/games/shared/availability.js`; removed the duplicate catalog deny-list.
- Current local gates: frontend checks 120/120, typography 0 failures, build 349 public files/194 route rules, navigation 51 pages/27 destinations, and production dependency audit 0 high-severity vulnerabilities.
- Docker Engine and core local Supabase services were verified separately; stopped analytics/vector services remain optional logging infrastructure.

### Documentation policy

Audit reports and dated design notes are historical evidence, not competing project instructions. New developer setup, architecture, security, testing, cleanup, and release guidance belongs in this README; new agent behavior belongs in `AGENTS.md`. Subsystem documentation such as `backend/supabase/README.md` and required third-party/license files remains where it is needed by that subsystem.

### Safety boundaries

Never reset databases, delete volumes, expose Docker TCP 2375, weaken RLS, print credentials, or remove routes/assets without verified references and explicit owner approval. Preserve uncommitted owner changes. Do not push or deploy from this checkout without approval.

### Reward rules security decision pending approval

The local database reports `public.reward_rules` with RLS disabled, but direct table grants are limited to `postgres` and `service_role`; `anon` and `authenticated` have no table privileges or policies. Reward issuance reads the table only from trusted server-side `SECURITY DEFINER` functions, while `get_student_rewards()` exposes only the caller's derived reward summary. The least-privilege migration proposal is to enable RLS on `public.reward_rules`, keep direct grants revoked for `anon`/`authenticated`, and retain trusted server-side access without `FORCE ROW LEVEL SECURITY`. Do not apply this migration until its policy behavior is approved and reward SQL tests pass.
