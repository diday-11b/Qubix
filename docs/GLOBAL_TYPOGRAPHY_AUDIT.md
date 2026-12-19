# Qubix global typography audit

Started 2 December 2026; completed locally 3 December 2026 (Asia/Bangkok).

## Outcome and scope

Qubix retains **Luckiest Guy** as its approved principal family. Existing Noto Sans Khmer is the necessary language fallback. Central CSS, DOM and canvas now resolve the same tokens. No principal font selection, page redesign, game mechanic, color-system change, dependency addition, database operation, commit, push or production deployment was performed.

The existing global SES instructions remain at C:/Users/MSI/.codex/AGENTS.md. Permanent project instructions were created at D:/Qubix/AGENTS.md. The single engineering task tracker remains the root README; this is the requested audit artifact, not a second tracker.

## Discovery and corrections

- The principal was already declared in the global stylesheet and Rabbit Racing; no new decorative family was selected.
- Competing references included Nunito, Nunito Sans, Quicksand, Trebuchet MS, cursive and independent system-ui canvas strings. Eighteen legacy Tailwind fontFamily configurations now reference the central token.
- Font-bearing CSS, HTML, inline styles, JavaScript UI/styles, themes, SVGs and canvas were inventoried. There is no applicable TSX component migration in this static frontend.
- Seventy-six existing inventoried text files changed during standardization, plus the resources, new checker/helper/tests and documentation listed below. This count comes from before/after hashes, rather than the incremental mutation-script log. Existing unrelated uncommitted changes were preserved.
- External Google font references fell from 71 to 19: 37 text-font references and 15 duplicate icon references were removed. The remaining 18 are required Material Symbols imports; the one text-font URL belongs to protected Smart Literacy. Imports are not network-request counts.
- Removed redundant family definitions/overrides and four competing --qb-font definitions. The shared --qb-font alias now resolves --font-primary. The legacy src/styles/fonts.css URL remains a compatibility loader, not a second configuration.
- The original font audit found one physical local font. There were no independently verified unused local font faces to delete. Its old game-local file and license were relocated to shared ownership; old URLs redirect to the canonical resources.

## Retained resources and hierarchy

| Resource under frontend/assets/fonts | Status |
| --- | --- |
| luckiest-guy.ttf | Original 73,320 bytes, unchanged; SHA-256 cfbdd68a039f92df51cf3721506af6242e64594c6325fe0bedbeff3fe385d980 |
| luckiest-guy.LICENSE.css | Complete original Apache 2.0 license/attribution retained |
| noto-sans-khmer.ttf | Existing approved fallback self-hosted, 359,788 bytes; full hash pinned in font-policy.json |
| noto-sans-khmer.LICENSE.css | Complete SIL Open Font License retained as a public-build CSS comment |

The old games/rabbit-racing/assets/luckiest-guy.ttf and license paths now return the shared resources through redirects. Browser requests followed both to HTTP 200. No branding/image asset was removed or modified for typography.

Runtime authority: frontend/assets/qubix-font.css. Policy authority: frontend/scripts/font-policy.json. Maintenance guidance: docs/DESIGN_SYSTEM.md and project-root AGENTS.md.

Tokens cover --font-primary, --font-khmer, icons, symbols, emoji and the compatibility alias; 12 size roles (display, page, section, card, body, description, button, label, caption, question, answer, score), supported weights, line heights and spacing. Opt-in qb-type-* classes reuse those values. Existing game sizes and layout-specific weights are retained to avoid redesigning approved views.

Luckiest Guy has one real weight, 400, no variable axis and intrinsically uppercase-style display glyphs. New role classes use weight 400 and no synthetic bold. Existing text casing was not rewritten. This approved face still looks heavy in body copy; achieving a different visual character would require an explicitly approved font policy change. Noto Sans Khmer supplies Khmer glyphs and real variable weights 100–900.

Canvas renderers use QBTypography.canvasFont and wait for local font readiness before redraw. Three canvas font assignments (wheel one, classroom tools two) were corrected without changing selection/fairness logic.

## Automated enforcement and review

- New dependency-free frontend/scripts/check-typography.mjs audits 231 source files and 47 editable HTML entries, with 14 exact hash-protected exceptions. It checks hardcoded families/shorthands, SVG/runtime/canvas bypasses, conflicting tokens/faces/themes, missing/duplicate loaders, Google decorative imports, font resources and licenses.
- New frontend/tests/typography-policy.test.cjs contains ten meaningful tests covering valid inheritance, forbidden families, imports, themes, canvas behavior, protected exceptions and script load order.
- frontend/scripts/check.mjs invokes the policy before the existing tests. Existing CI runs npm run check, so this gate is enforced without a separate duplicate workflow. npm run check:fonts --workspace frontend is available for focused use.
- Browser testing found QBTypography loading after its consumers. The helper now loads first, and a regression test checks the ordering.
- Source review confirmed Rabbit's only stylesheet changes remove the redundant local font face/family rule. All other Rabbit layout CSS and all Rabbit JavaScript/gameplay/art are unchanged from the task baseline.
- Security review: no new credentials, account permissions, endpoints, dependencies or data writes. Public font bytes/licenses are hash-pinned. Browser account workflows were limited to genuine guest/auth-gated rendering; this is not a hosted authorization audit.

## Actual checks

| Check executed | Result |
| --- | --- |
| node frontend/scripts/check.mjs | 100 JavaScript files syntax checked; 105/105 tests passed; typography gate zero failures |
| node frontend/scripts/build.mjs | 271 public files built; 196 routing rules verified; public configuration guard passed |
| python frontend/tests/verify_navigation.py --http --base-url http://127.0.0.1:8002 | 48 pages, 26 unique local destinations, zero failures |
| git -c core.safecrlf=false diff --check | Passed after removing six whitespace-only lines introduced by import cleanup |
| Actual Chrome/Playwright font inspection | 48 HTML entries visited; visible DOM and shadow-root font inspection; 1440/390 px; zero issue groups or uncaught page errors |
| Chrome platform font inspection | English actually rendered with custom Luckiest Guy; Khmer actually rendered with custom Noto Sans Khmer |
| TTF cmap inspection | 95 printable ASCII codepoints and 71 Khmer codepoints used in source; zero missing glyphs |
| Seven-game browser QA | Seven flows passed, 40 state/viewport checks, zero uncaught page errors |
| Rabbit preservation | Four screen layouts/labels exactly match original stylesheet replay at desktop; before/after desktop and mobile states checked |

Browser test details: existing Tailwind and Material Symbols provider responses were faithfully cached outside the project for deterministic legacy page rendering. No hosted account or database writes were made. Auth-gated pages were inspected in their real logged-out state; inaccessible signed-in content is not claimed to have passed. Physical phones, hosted save/read flows and production deployment were not exercised.

The Rabbit geometry harness initially sampled a pending responsive resize and reported inconsistent rectangles; the difference reversed between runs. Waiting for viewport layout to settle produced exact matching intro, setup, ready and question geometry, without an application layout change. Alien's continuously animated category button required the test to bypass Playwright's motion-stability wait; game interaction and outcomes were still checked. These were test-harness fixes, not gameplay fixes.

## Games reviewed

| Game | Actual browser evidence |
| --- | --- |
| Ship Battle | Full match, pause/resume, results and retry |
| Claw Machine Toy Drop | Full match, wrong-answer retry, claw interaction, pause/resume, results/retry |
| Potion Lab Alchemy | Full match, actual ingredient/mix interaction, pause/resume, results/retry |
| Balloon Pop Math Sprint | Full match, correct balloon interaction, pause/resume, results/retry |
| Rabbit Racing | Original four-screen geometry; Poppy selection, frozen countdown on pause, full race, results/retry |
| Alien Spelling Shuttle | Full ten-question mission, question/results responsive fonts and retry |
| Wheel Spin Carnival | Three unique winners, persisted names, English/Khmer canvas text, responsive view; no bot introduced |

## Existing responsive limits

The main pages and all tested game states have no new horizontal document overflow. Six legacy entries overflow at 390 px; controlled replay of original source produced the same overflow before and after:

| Legacy entry | Extra width, px, before = after |
| --- | --- |
| qubix_interactive_learning_kits_logo/code.html | 52,518 |
| qubix_learning_kits_lion_mascot_logo/code.html | 81,968 |
| qubix_live_classroom_game_host_arena/code.html | 118 |
| qubix_project_presentation_client_showcase/code.html | 16 |
| qubix_teacher_studio_question_editor/code.html | 58 |
| qubix_teacher_studio_question_engine/code.html | 204 |

The first two are historical headless raw base64/SVG fragments, not application screens. Their artwork payload was preserved. The other four are existing desktop prototype layouts; structural redesign is outside the font brief. These limitations remain open and are not described as passing responsive layouts.

The existing Node mixed-module warning and docs-only /qb_kids wildcard build warning remain. Neither was created by typography work. No critical typography blocker remains; a future task can address the legacy layout debt separately.

## Explicit preserved exceptions

All exceptions below are exact files with verified hashes, not folder-wide exclusions. Smart Literacy source remains byte-identical to this task's baseline. Approved artwork and third-party implementation remain untouched.

| Frontend path | Reason |
| --- | --- |
| literacy.html | Owner forbids Smart Literacy modifications; retain its existing approved language/font declarations without changing source. |
| assets/qubix-literacy.css | Owner forbids Smart Literacy modifications; retain its existing approved language/font declarations without changing source. |
| assets/qubix-literacy.js | Owner forbids Smart Literacy modifications; retain its existing approved language/font declarations without changing source. |
| assets/game-art/alien-spelling.svg | Existing illustrated game/subject artwork; preserve original SVG text and layout. |
| assets/game-art/balloon-pop-math-sprint.svg | Existing illustrated game/subject artwork; preserve original SVG text and layout. |
| assets/game-art/claw-machine-toy-drop.svg | Existing illustrated game/subject artwork; preserve original SVG text and layout. |
| assets/game-art/potion-lab-alchemy.svg | Existing illustrated game/subject artwork; preserve original SVG text and layout. |
| assets/game-art/subject-khmer.svg | Existing illustrated game/subject artwork; preserve original SVG text and layout. |
| assets/game-art/wheel-spin-carnival.svg | Existing illustrated game/subject artwork; preserve original SVG text and layout. |
| src/games/alien-spelling/assets/thumbnail.svg | Existing illustrated game/subject artwork; preserve original SVG text and layout. |
| src/games/balloon-pop-math-sprint/assets/thumbnail.svg | Existing illustrated game/subject artwork; preserve original SVG text and layout. |
| src/games/claw-machine-toy-drop/assets/thumbnail.svg | Existing illustrated game/subject artwork; preserve original SVG text and layout. |
| src/games/potion-lab-alchemy/assets/thumbnail.svg | Existing illustrated game/subject artwork; preserve original SVG text and layout. |
| assets/vendor/lottie-light-5.12.2.min.js | Existing pinned third-party SVG animation renderer; font handling is library implementation, not an application face selection. |

## Files created, relocated and modified

Created: AGENTS.md; docs/DESIGN_SYSTEM.md; this report; frontend/assets/qubix-typography.js; frontend/scripts/check-typography.mjs; frontend/scripts/font-policy.json; frontend/tests/typography-policy.test.cjs; the shared resources above. Modified the existing design-system pointer, Rabbit maintenance notes and root README tracker. vercel.json adds two compatibility redirects. No backend source change was made.

Existing inventoried text files changed by this task (76; full source paths):

- frontend/01._qubix_public_homepage/code.html
- frontend/02._qubix_explore_games_catalog/code.html
- frontend/03._qubix_game_details_ship_battle/code.html
- frontend/04._qubix_teacher_dashboard/code.html
- frontend/05._qubix_question_sets_manager/code.html
- frontend/06._qubix_create_edit_question_set/code.html
- frontend/07._qubix_game_library_arena_selection/code.html
- frontend/08._qubix_play_game_setup_live_host_lobby/code.html
- frontend/09._qubix_results_progress_analytics/code.html
- frontend/10._qubix_student_welcome_pin_entry/code.html
- frontend/11._qubix_student_game_selection_arena/code.html
- frontend/12b._qubix_student_learning_moment_gentle_clue_retry/code.html
- frontend/14._qubix_parent_dashboard_weekly_digest/code.html
- frontend/15._qubix_child_progress_learning_analytics/code.html
- frontend/16._qubix_unified_sign_in_sign_up/code.html
- frontend/17._qubix_classroom_student_roster_manager/code.html
- frontend/18._qubix_user_profile_system_preferences/code.html
- frontend/19._qubix_student_gameplay_alien_spelling_shuttle/code.html
- frontend/20._qubix_teacher_classroom_utility_suite/code.html
- frontend/21._qubix_plans_pricing_district_licensing/code.html
- frontend/22._qubix_learning_kits_student_avatar_locker_quest_badge_showcase/code.html
- frontend/assets/alien-spelling.css
- frontend/assets/ocean-adventure.css
- frontend/assets/qubix-activity-consistency.css
- frontend/assets/qubix-adventure-setup.css
- frontend/assets/qubix-auth-callback.css
- frontend/assets/qubix-child-dashboard.js
- frontend/assets/qubix-classroom-tools.css
- frontend/assets/qubix-classroom-tools.js
- frontend/assets/qubix-design-system.css
- frontend/assets/qubix-font.css
- frontend/assets/qubix-game-flow.css
- frontend/assets/qubix-game-library.css
- frontend/assets/qubix-game-picker.css
- frontend/assets/qubix-homepage-refresh.css
- frontend/assets/qubix-page-loader.js
- frontend/assets/qubix-progress-report.css
- frontend/assets/qubix-question-reference.css
- frontend/assets/qubix-reading-library.css
- frontend/assets/teacher-dashboard.css
- frontend/auth/callback.html
- frontend/auth/onboarding.html
- frontend/css/hub.css
- frontend/explore-questions.html
- frontend/game-player.html
- frontend/games/alien-spelling/index.html
- frontend/games/index.html
- frontend/games/rabbit-racing/index.html
- frontend/games/rabbit-racing/styles.css
- frontend/games/wheel-spin-carnival/app.js
- frontend/games/wheel-spin-carnival/index.html
- frontend/games/wheel-spin-carnival/styles.css
- frontend/index.html
- frontend/media-library.html
- frontend/package.json
- frontend/qubix_gameplay_action_cannon_blast_splash_impact/code.html
- frontend/qubix_gameplay_action_victory_treasure_chest_reward/code.html
- frontend/qubix_interactive_learning_kits_logo/code.html
- frontend/qubix_interactive_learning_platform/code.html
- frontend/qubix_learning_kits_lion_mascot_logo/code.html
- frontend/qubix_live_classroom_game_host_arena/code.html
- frontend/qubix_master_interactive_demo_prototype_showcase/code.html
- frontend/qubix_project_presentation_client_showcase/code.html
- frontend/qubix_responsive_multi_device_learning_platform_1/code.html
- frontend/qubix_responsive_multi_device_learning_platform_2/code.html
- frontend/qubix_student_gameplay_ship_battle_arena/code.html
- frontend/qubix_student_game_hub_rewards_arena/code.html
- frontend/qubix_teacher_studio_question_editor/code.html
- frontend/qubix_teacher_studio_question_engine/code.html
- frontend/questions/index.html
- frontend/reading-library.html
- frontend/scripts/check.mjs
- frontend/src/styles/fonts.css
- frontend/src/styles/home.css
- frontend/src/styles/shared.css
- frontend/src/styles/site-shell.css

## Page inventory and evidence

All HTML entry URLs visited are listed below. Redirected entries were inspected at their actual destinations. Account screens were subject to the logged-out boundary described above.

- /02._qubix_explore_games_catalog/code.html
- /04._qubix_teacher_dashboard/code.html
- /03._qubix_game_details_ship_battle/code.html
- /01._qubix_public_homepage/code.html
- /06._qubix_create_edit_question_set/code.html
- /07._qubix_game_library_arena_selection/code.html
- /05._qubix_question_sets_manager/code.html
- /08._qubix_play_game_setup_live_host_lobby/code.html
- /10._qubix_student_welcome_pin_entry/code.html
- /12b._qubix_student_learning_moment_gentle_clue_retry/code.html
- /09._qubix_results_progress_analytics/code.html
- /11._qubix_student_game_selection_arena/code.html
- /14._qubix_parent_dashboard_weekly_digest/code.html
- /17._qubix_classroom_student_roster_manager/code.html
- /16._qubix_unified_sign_in_sign_up/code.html
- /15._qubix_child_progress_learning_analytics/code.html
- /18._qubix_user_profile_system_preferences/code.html
- /20._qubix_teacher_classroom_utility_suite/code.html
- /19._qubix_student_gameplay_alien_spelling_shuttle/code.html
- /21._qubix_plans_pricing_district_licensing/code.html
- /auth/callback.html
- /auth/onboarding.html
- /explore-questions.html
- /22._qubix_learning_kits_student_avatar_locker_quest_badge_showcase/code.html
- /game-player.html
- /games/rabbit-racing/index.html
- /games/alien-spelling/index.html
- /games/index.html
- /literacy.html
- /media-library.html
- /index.html
- /games/wheel-spin-carnival/index.html
- /qubix_interactive_learning_kits_logo/code.html
- /qubix_interactive_learning_platform/code.html
- /qubix_gameplay_action_victory_treasure_chest_reward/code.html
- /qubix_gameplay_action_cannon_blast_splash_impact/code.html
- /qubix_learning_kits_lion_mascot_logo/code.html
- /qubix_live_classroom_game_host_arena/code.html
- /qubix_project_presentation_client_showcase/code.html
- /qubix_master_interactive_demo_prototype_showcase/code.html
- /qubix_student_game_hub_rewards_arena/code.html
- /qubix_responsive_multi_device_learning_platform_2/code.html
- /qubix_responsive_multi_device_learning_platform_1/code.html
- /qubix_student_gameplay_ship_battle_arena/code.html
- /reading-library.html
- /questions/index.html
- /qubix_teacher_studio_question_editor/code.html
- /qubix_teacher_studio_question_engine/code.html

External evidence folder (outside the repository):
C:/Users/MSI/.codex/visualizations/2026/11/18/01a1ed3b-faf5-7f43-9fda-29259bb7a37d/outputs/typography-20261202

Includes inventory-before.json and preserved before-source, change-stats.json, pages-after.json, overflow-before-after.json, glyph-coverage.json, game-font-results.json, original and updated home/library/auth/wheel screenshots, four Rabbit screen screenshots, and review.html. Temporary test scripts/caches are not shipped in the project.

Recommended next task: review the local updated typography and then authorize any separate legacy responsive cleanup or production release. The current typography work is complete locally, with the limitations above recorded.
