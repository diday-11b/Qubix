# Rabbit Racing — illustrated four-screen flow

Rabbit Racing is the existing Qubix game at `/games/rabbit-racing/`. The 2 December 2026 redesign changes this game only. The owl logo, principal Luckiest Guy font, mint/coral/violet palette, original scoring state machine, shared Dash bot and private practice-result service remain in use.

## Flow and rules

Introduction → forest garage → stationary starting line (3, 2, 1, GO) → separate challenge station → two seconds of correct-answer feedback → automatic racing boost → next checkpoint.

- Clover, Poppy and Luna retain their original IDs. Dash is the independent competitor.
- Easy uses addition, Medium addition/subtraction, Hard multiplication. With a saved question set, authored questions stay unchanged and difficulty controls Dash's original reaction/accuracy profile.
- The race still accepts exactly 30 questions with four distinct answers each. First to 2,000 metres wins; a match may finish before all 30 checkpoints.
- A first-try correct answer awards 100 points and 100 metres. Each question accepts one answer. An incorrect choice awards nothing, leaves the player's rabbit in place, lets Dash resolve independently, and automatically advances to the next checkpoint.
- Dash makes one independent decision per checkpoint using the unchanged shared bot. It may finish while the player is answering. Late callbacks cannot replace final results.
- Pause holds the shared clock, bot decisions, feedback delay, vehicle travel and CSS animation. Resume continues remaining durations. Restart and exit invalidate the previous match's callbacks. A persisted browser Back/Forward restore returns to a fresh introduction.
- Native fullscreen is preferred. Denied/unsupported fullscreen uses the existing expanded-view approach, with a working Normal screen button and Escape. Native fullscreen state changes update the button.
- Sound effects only: selection, countdown, GO, correct, retry, boost and finish. No speech synthesis or voice controls. Effects initialize after user interaction, mute persists on this device, and unavailable audio is reported honestly.
- Reduced motion disables scenery/character/wheel animation and skips car travel while preserving the two-second feedback reading time.
- Guests retain local summaries. Signed-in summaries use the unchanged private practice service, with its existing failure/retry UI. These are not verified classroom rewards.

## Question sources and account boundary

Without a selection, the existing local difficulty bank is used.

An explicit `?questionSetId=<UUID>` loads an accessible saved set through the existing `QBSupabase.getQuestionSet` API. A legacy `?questionSet=<title>` resolves only an exact unique title from the existing authorized `listQuestionSets` API. Both selection parameters are retained on the game-library exit link.

The adapter validates 30 text-only questions, four nonempty distinct choices and one correct choice. Prompts, instructions, explanations, order and correct answers come from the authored set. Khmer language metadata is retained. Media-bearing or incompatible sets are rejected explicitly; they are not repeated, padded, silently truncated or replaced. Students may explicitly choose local math practice from the source selector. Catalog summary cards without stored questions cannot be presented as playable authored content.

SDK loading is lazy, only for an explicit saved-set selection, and uses the existing pinned browser SDK version and existing account client. No new backend endpoint, permission, credential, RLS policy or database migration was introduced. Real signed-in account reads and saves were not exercised in this redesign; browser fixtures verified the UI/API contract and denied-access handling.

## Source ownership

| File | Responsibility |
| --- | --- |
| `core.js` | Unchanged authoritative race state, validation, scoring and finish rules |
| `app.js` | Four-screen orchestration, real bot integration, settings, pause, fullscreen and result UI |
| `art.js` | Reusable layered rabbit/car and scenery DOM factories |
| `sound.js` | Small Web Audio effects, persisted mute and lifecycle |
| `questions.js` | Strict adapter for existing authorized saved-set APIs |
| `styles.css` | Scoped design tokens, layouts, sprites, responsive states and reduced motion |
| `index.html` | Existing route and Qubix shell; only the required game scripts |
| `clock.js` | Retained legacy timer module covered by existing tests; runtime uses the shared MatchClock |
| `assets/` | Optimized original game art, the approved font and its Apache 2.0 license |
| `../../tests/rabbit-presentation.test.cjs` | Saved-content validation, denial and sound-effect regression tests |

The unused `voice.js` was removed. Unused voice, legacy timer, adventure-setup, Lottie and answer-confetti runtime imports were removed from this game page. No second game route or duplicate scoring/bot implementation was added. Existing unrelated owner changes remain intact.

## Art assets and animation

Original bitmap artwork was generated using the built-in image-generation tool, then converted to WebP without changing its composition. No animation library or runtime package was installed. Total shipped game art/font assets are approximately 2.1 MB, including transparent sprite atlases.

| Asset | Independently rendered layers |
| --- | --- |
| `forest.webp` | Full-width forest valley backdrop |
| `mountains.webp` | Separate mountain/waterfall depth layer |
| `garage.webp` | Open-air forest garage backdrop |
| `drivers.webp` | Uniform 4 × 4 atlas: Clover, Poppy, Luna, Dash rows; neutral, celebration, supportive, blink columns |
| `vehicles.webp` | Four matching chassis and four separate wheel hubs |
| `scenery.webp` | 3 × 2 atlas: tree, cloud, flag; start gate, dust, fence |
| `/assets/fonts/luckiest-guy.ttf` | Shared existing Qubix principal face; game-local URL redirects to this canonical asset |
| `/assets/fonts/luckiest-guy.LICENSE.css` | Shared complete Apache 2.0 license and upstream attribution, included in the public build |

Driver atlas cells use percentage coordinates; vehicle chassis sample the source band beginning at y=339 in the 1254 px atlas, and wheels at y=711. Scenery has a separate DOM layer for each object. Track lanes, finish/start markings, speed streaks and tactile UI panels are native CSS/DOM, not a flattened reference screenshot.

Wheels rotate during real vehicle movement. Countdown engine anticipation never changes distance. Drivers blink and breathe; answer events select happy/supportive frames; suspension, clouds, trees, flags, dust and particles have scoped animations. Pause and reduced-motion rules apply to these layers.

Asset prompt brief: original premium 2.5D hand-painted rabbit racing art; mint/coral/lilac/gold open-cockpit cars, goggles and scarves; forest mountains/waterfall and open-air garage; transparent, separately usable drivers, chassis, wheels and scenery; no UI text or logos in generated images. The first scenery atlas was rejected for edge artifacts and replaced by a cleaned transparent version. Only the selected final assets are shipped.

Font source: Google Fonts, `apache/luckiestguy`, by Astigmatic. The complete upstream Apache license accompanies the font. No supplied reference screenshot is used as game art.

## Verification — 2 December 2026

Commands executed from the repository root:

- `node frontend/scripts/check.mjs`: 98 JavaScript files syntax checked; 95/95 tests passed.
- `python frontend/tests/verify_navigation.py --http --base-url http://127.0.0.1:8002`: 48 pages, 26 destinations, zero failures.
- `node frontend/scripts/build.mjs`: 268 public files and 194 routing rules verified.
- `git -c core.safecrlf=false diff --check`: passed.
- Temporary Playwright/Chrome browser verification: 17 grouped checks passed, including full player and bot wins, zero speech calls, retry/lock/feedback timing, keyboard selection, pause/resume, restart, native/fallback fullscreen, exit, local persistence, authored-content API fixture and denied-access fallback.
- All four views checked at 1440, 768, 390 and 320 px, with no horizontal document overflow; answer buttons meet the 44 px touch target and use at least 20 px text.
- Real 120-frame RAF samples averaged approximately 59.98 FPS at 1440 and 390 px in headless desktop Chrome; p95 frame intervals were 17.2/17.8 ms. These are desktop measurements at two viewport sizes, not physical-phone benchmarks.
- Actual before/after screenshots were captured for all four screens, plus updated mobile/result views. Visual review corrected the inherited answer-font size and lane-label overlap.
- Final targeted checks also passed for Next Level (Medium questions with retained Luna), cached-page restoration, all six image decodes, breathing/starting anticipation, paused animation and reduced motion.
- The race core SHA-256 is unchanged: `8815b2c628b511c4a577c284c03102fa032a7eb46e4dcB8e139817e5dcdc82e9` (case-insensitive).
- Browser verification recorded zero uncaught page errors and zero failed local HTTP responses. Remote Google Fonts CSS was fulfilled locally in the deterministic harness; the game face itself was loaded from its real local font file.

Limits: real hosted account access/save and physical-device audio/performance need acceptance testing. Existing project-wide mixed-module warning and docs-only legacy wildcard warning remain outside this visual change. No database operation, commit, push or production deployment was performed.

Local review URL: http://localhost:8002/games/rabbit-racing/

Screenshot/report location: the external Codex output folder `rabbit-redesign-20261202`, outside this project. The repository-root README remains the single engineering task tracker.

## Global typography consolidation — 3 December 2026

The approved font and license now live in frontend/assets/fonts, owned by frontend/assets/qubix-font.css. No Rabbit JavaScript, gameplay, artwork or layout rule changed. The two old font URLs redirect to their shared assets. The four-screen layout matches original stylesheet replay. See docs/DESIGN_SYSTEM.md and docs/GLOBAL_TYPOGRAPHY_AUDIT.md for current typography checks, exceptions and browser evidence; the earlier verification above records the original redesign.
