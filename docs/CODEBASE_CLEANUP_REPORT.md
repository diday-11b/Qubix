# Qubix codebase cleanup and DevOps audit

**Started:** 1 December 2026. **Completed local verification:** 2 December 2026 (Asia/Bangkok).
**Repository:** `D:\Qubix`. **Branch:** `cleanup/codebase-audit-20261201`.
**HEAD:** `b416c2faee9498f7af68279cd7aa3249cdb6d971` plus the owner's preserved uncommitted work and this cleanup.

## 1. Result and deployment status

The classified low-risk cleanup is implemented and verified locally. No UI redesign, framework rebuild, deployment, database migration on the running stack, production resource change, commit, push, or history rewrite occurred.

Release readiness is **conditional**. The local Qubix database records 26 of 27 source migrations and still lacks `20261120110834_bot_practice_results.sql`. Hosted Auth/provider settings and real signed-in workflows were not exercised. One historical documentation-only rewrite remains an explicit warning. The source and local fixture checks do not establish complete production security assurance.

## 2. Skills discovered and used

Installed guidance read: `security-audit`, `supabase`, `vercel:deployments-cicd`, and `vercel:verification`. The global SES v1.0 instructions were read from `C:\Users\MSI\.codex\AGENTS.md`; no project-level AGENTS.md was found. Existing global rules were retained without duplication.

The security work included independent read-only Auth, database, and DevOps source reviews plus a final independent critique of the changes. No penetration test against hosted services ran. The full security skill's threat-class coverage/exploit workflow is not claimed complete; external evidence and full independent attack-surface validation remain outside this bounded cleanup. Findings are separated from unverified operational assumptions.

## 3. Initial condition and recovery point

The earlier `D:\QBIX` path no longer existed. The Git remote and source identified `D:\Qubix` as the same project. The worktree contained a substantial uncommitted Qubix rename, owl branding/animation, and game work. None was reset, stashed, committed, or replaced with HEAD.

A source snapshot, binary Git diff, original Git status, hashes, and reference inventory were saved outside the repository. Credentials, `.env` values, ignored browser configuration, Git internals, dependency folders, and generated build directories were excluded from the source archive. On resume, changes to the root README, backend README, and local Supabase config were saved in a second archive before cleanup.

Recovery directory: `C:\Users\MSI\.codex\visualizations\2026\11\18\01a1ed3b-faf5-7f43-9fda-29259bb7a37d\outputs\qubix-cleanup-20261201`.
- `pre-cleanup-source.zip`, `pre-cleanup.patch`, `pre-cleanup-git-status.txt`.
- `resumed-user-changes-20261202.zip`, `resumed-baseline-manifest.json`.
- Classified candidates and before/after verification evidence.

Baseline: 80/80 JavaScript tests, 48 HTML pages and 26 navigation destinations, offline dependency installation, and a 277-file public build passed. An initial attempt used an absent bundled npm CLI path; rerunning the installed npm CLI with the bundled Node runtime succeeded. This was a tool-path failure, not a project install failure.

## 4. Architecture, dependencies, and inspected files

The frontend is a static HTML/CSS/JavaScript application, with CommonJS-compatible state modules used by tests and ES modules used by shared game players. The backend remains Supabase Auth, Postgres RPCs/RLS, and private Storage. This audit did not migrate the frontend to Next.js or introduce a server framework.

The root npm workspace owns `frontend`; both package manifests have **zero third-party npm dependencies**. The lockfile contains only the workspace link. Existing browser dependencies remain separate from npm: vendored Lottie Light 5.12.2, Supabase CDN scripts, legacy Tailwind CDN scripts, and Google Fonts. There was no unnecessary npm package to remove and no broad dependency upgrade.

The complete file inventory and source hashes are in [CODEBASE_REFERENCE_MAP.json](CODEBASE_REFERENCE_MAP.json). The map contains 650 heuristic browser-reference edges, static/dynamic references, all routing rules, 34 distinct browser RPC names linked to SQL definitions, source table/function/reference inventories, runtime dependency notes, and environment **names only**. All 34 RPC names have source definitions. Source history contains 27 migration files, 31 public tables, 57 distinct function names, 43 policy declarations, and 9 trigger declarations. These are source counts, not asserted hosted counts.

Every source file was inventoried. Text-source/reference scans read maintained HTML, JS, CSS, scripts, JSON, docs, SQL, TOML, and YAML; binary assets received existence/hash/reference inspection. Independent reviewers read the auth/client code, all 27 migrations, all 15 SQL test files, CI/build/preview configuration, and relevant consumers. Static graph absence alone was never used as deletion proof.

## 5. Candidate classifications and uncertain usage

The itemized classification and removal-impact analysis is in [CODEBASE_CLEANUP_CANDIDATES.json](CODEBASE_CLEANUP_CANDIDATES.json).

- **KEEP:** active pages and both catalog entry points, all migration history, compatibility RPCs, generated public configuration, role/ownership controls, private answer keys, roadmap/Coming Soon features, all seven games and their bot rules.
- **REMOVE:** 17 verified duplicate image files plus one text-identical page-loader implementation. Old public URLs remain compatibility redirects.
- **REFACTOR:** one shared vocabulary factory, canonical email callbacks, public output hygiene, stronger verification and bounded CI.
- **RECONNECT:** HTTP navigation audit defaults to the actual preview port and accepts an explicit base URL; source local Auth redirects now include both port-8002 origins and canonical callbacks.
- **INVESTIGATE:** unreferenced legacy scripts/CSS/prototypes, floating browser dependency versions, and the historical docs-only route. No uncertain file was deleted.

The catalog pages are byte-identical but deliberately retained as distinct supported entry points. Compatibility question-module re-exports remain distinct public import/API owners while delegating business logic to one implementation. These small adapters are intentional, not duplicate question generation.

## 6. Files removed and reference preservation

For every image below, bytes matched the retained canonical file before deletion. The page-loader's JavaScript text matched after its image URL was normalized; its fail-open timeout, duplicate guard, and bfcache behavior remain unchanged. Active consumers and exact route destinations were updated. All 18 old file URLs have permanent redirects to their canonical content, preserving query strings in the preview tests.

| Removed duplicate | Retained canonical file | Evidence / reason | Risk |
|---|---|---|---|
| `frontend/04._qubix_teacher_dashboard/screen.png` | `frontend/01._qubix_public_homepage/screen.png` | Byte-identical image; canonical SHA-256 verified | Low |
| `frontend/10._qubix_student_welcome_pin_entry/screen.png` | `frontend/01._qubix_public_homepage/screen.png` | Byte-identical image; canonical SHA-256 verified | Low |
| `frontend/11._qubix_student_game_selection_arena/screen.png` | `frontend/01._qubix_public_homepage/screen.png` | Byte-identical image; canonical SHA-256 verified | Low |
| `frontend/12b._qubix_student_learning_moment_gentle_clue_retry/screen.png` | `frontend/01._qubix_public_homepage/screen.png` | Byte-identical image; canonical SHA-256 verified | Low |
| `frontend/src/games/shared/content/images/boat.svg` | `frontend/assets/game-art/alien-word-boat.svg` | Byte-identical image; canonical SHA-256 verified | Low |
| `frontend/src/games/shared/content/images/cat.svg` | `frontend/assets/game-art/alien-word-cat.svg` | Byte-identical image; canonical SHA-256 verified | Low |
| `frontend/src/games/shared/content/images/dog.svg` | `frontend/assets/game-art/alien-word-dog.svg` | Byte-identical image; canonical SHA-256 verified | Low |
| `frontend/src/games/shared/content/images/fish.svg` | `frontend/assets/game-art/alien-word-fish.svg` | Byte-identical image; canonical SHA-256 verified | Low |
| `frontend/src/games/shared/content/images/sun.svg` | `frontend/assets/game-art/alien-word-sun.svg` | Byte-identical image; canonical SHA-256 verified | Low |
| `frontend/assets/game-art/homepage-lion-statue-v1.png` | `frontend/public/assets/illustrations/lion-mascot.png` | Byte-identical image; canonical SHA-256 verified | Low |
| `frontend/public/assets/illustrations/home-background.svg` | `frontend/assets/game-art/homepage-world-background.svg` | Byte-identical image; canonical SHA-256 verified | Low |
| `frontend/src/games/ship-battle/assets/hero.svg` | `frontend/assets/game-art/ocean-adventure-hero.svg` | Byte-identical image; canonical SHA-256 verified | Low |
| `frontend/src/games/ship-battle/assets/captain-ship.svg` | `frontend/assets/game-art/ocean-captain-ship.svg` | Byte-identical image; canonical SHA-256 verified | Low |
| `frontend/src/games/ship-battle/assets/environment.svg` | `frontend/assets/game-art/ocean-game-environment.svg` | Byte-identical image; canonical SHA-256 verified | Low |
| `frontend/public/assets/loading/page-loader-still.svg` | `frontend/assets/qubix-page-loading-still.svg` | Byte-identical image; canonical SHA-256 verified | Low |
| `frontend/public/assets/loading/page-loader.svg` | `frontend/assets/qubix-page-loading.svg` | Byte-identical image; canonical SHA-256 verified | Low |
| `frontend/qubix_learning_kits_lion_mascot_logo/screen.png` | `frontend/public/assets/branding/qubix-logo.png` | Byte-identical image; canonical SHA-256 verified | Low |
| `frontend/src/components/page-loader.js` | `frontend/assets/qubix-page-loader.js` | Identical JavaScript text after image-path normalization | Low |

No database records, SQL files, unique artwork, environment configuration, or uncertain roadmap files were removed. Source archives retain every removed duplicate for rollback.

## 7. Refactoring and repaired connections

- `frontend/src/games/shared/content/vocabulary.js` now owns the previously identical Claw/Potion question generator. Both existing game-specific `questions.js` files re-export its named APIs. Word banks, difficulty, choices, scoring, and gameplay are unchanged.
- The shared page loader has one implementation in `assets/qubix-page-loader.js`; games/questions pages use it and the old component URL redirects.
- Email confirmation/password-reset callbacks use existing `QBAuthFlow.LOGIN`, keeping the canonical Qubix login name and existing query parameters. Prior aliases remain valid.
- `verify_navigation.py --http --base-url ...` replaces hardcoded port 8000. Default matches preview port 8002.
- Source `backend/supabase/config.toml` adds canonical callbacks for both `localhost:8002` and `127.0.0.1:8002`. Existing `site_url` and all prior redirect entries were preserved. This does not mean the running Auth service reloaded the file or hosted settings changed.

Modified/new non-report code and configuration:
- `.github/workflows/validate.yml`
- `DEPLOYMENT.md`
- `README.md`
- `backend/supabase/README.md`
- `backend/supabase/config.toml`
- `frontend/assets/qubix-auth-ui.js`
- `frontend/games/index.html`
- `frontend/questions/index.html`
- `frontend/scripts/build.mjs`
- `frontend/scripts/verify-build.mjs`
- `frontend/src/games/claw-machine-toy-drop/questions.js`
- `frontend/src/games/potion-lab-alchemy/questions.js`
- `frontend/src/games/shared/content/words.js`
- `frontend/src/games/ship-battle/index.js`
- `frontend/src/games/ship-battle/play.js`
- `frontend/src/games/ship-battle/settings.js`
- `frontend/src/styles/home.css`
- `frontend/tests/verify_navigation.py`
- `vercel.json`
- `frontend/src/games/shared/content/vocabulary.js`
- `frontend/tests/build-verification.test.cjs`

## 8. Build, CI, and dependency improvements

The build retains `frontend/package.json` and `assets/supabase-config.example.js` in source but excludes them from the public artifact. Generated, allowlisted `assets/supabase-config.js` and animation JSON remain available.

Static verification now checks literal static/dynamic JS imports, re-exports, recognizable JS-created local asset URLs, exact route destinations, duplicate route sources, redirect cycles, and case-sensitive output paths in addition to HTML/CSS. The unused filesystem `stat` import was removed. Ten new regression tests cover the safeguards, including physical-file redirect precedence and `/` normalization identified by independent review.

CI retains Node 24, Python 3.12, npm caching, read-only repository permissions, normal tests/navigation/build, and adds a ten-minute timeout, cancellation of superseded runs, bounded preview readiness, HTTP navigation verification, and preview process cleanup. No release token or automatic production deployment was added. The updated workflow was inspected locally, not executed by GitHub Actions during this task.

There is no dedicated lint script or TypeScript type-check script. The supported syntax checker and unit suite ran; unavailable checks were not reported as passed. No lockfile churn or third-party package removal was needed. `npm audit` would not validate CDN/vendor libraries, so no blanket dependency-vulnerability clearance is claimed.

## 9. Security review

Source-visible safeguards retained: verified-user/profile-role routing, allowlisted redirect intent, signup without user-selected role grants, profile safe-column updates, owner-scoped private practice inserts/selects, anonymous-session exclusion, separate verified classroom rewards, private answer keys, and private learning-media policies. Public browser configuration still rejects service/secret/legacy elevated credentials.

No source-proven privilege escalation, cross-user practice-result write, or arbitrary OAuth redirect was established in this bounded review. This is not a claim that the application is vulnerability-free. The isolated ownership/privacy/reward fixture assertions passed, including cross-user checks, under the copied schema conditions described below.

`reward_rules` lacks an explicit RLS-enable statement in source, but all browser-role privileges are revoked. This is a defense-in-depth review item, not a demonstrated browser exposure. No migration or privilege change was made.

Remaining security/operational validation: hosted applied migrations and grants, current provider/redirect settings, live token/session behavior, real account authorization/media signing, current external dependency advisories, and deployed header/cache behavior. Local preview binds to loopback and uses no-store; it does not reproduce production caching/header precedence.

## 10. Before/after metrics

Comparable source metrics exclude the newly requested audit documents and ignored/generated/dependency folders. Public metrics include the generated allowlisted browser config.

| Metric | Before | After |
|---|---:|---:|
| Maintained source/asset files | 361 | 345 |
| Maintained source/asset bytes | 34,480,752 | 31,771,163 |
| Public build files | 277 | 258 |
| Public build bytes | 33,951,112 | 31,224,246 |
| Unique supported HTML pages | 48 | 48 |
| JavaScript unit/regression tests | 80 passing | 90 passing |
| Third-party npm dependencies | 0 | 0 |
| SQL migration source files | 27 | 27 unchanged |
| Removed duplicate physical files | 0 | 18 |

Duplicate physical storage removed: **2,726,574 bytes**, without changing the canonical image contents. All seven games remain available.

## 11. Commands and actual verification results

Commands used the installed/bundled executables rather than relying on an unavailable npm path.

| Check actually executed | Result |
|---|---|
| `npm ci --ignore-scripts --offline --no-audit --fund=false` via installed npm CLI | Passed; workspace link installed without network/package lifecycle scripts |
| `node frontend/scripts/check.mjs` | 90/90 tests passed after each relevant batch; JS syntax checked |
| `python frontend/tests/verify_navigation.py` | 48 pages / 26 destinations / zero failures |
| `node frontend/scripts/build.mjs` | 258 public files verified; JavaScript and 194 route rules checked |
| `python frontend/tests/verify_navigation.py --http --base-url http://127.0.0.1:8012` | Passed, zero failures |
| Temporary HTTP route audit against port 8012 | 193 rules reached HTTP 200 with query preservation; 48 direct HTML URLs passed; missing route returned 404 |
| Temporary Playwright/Chrome suite, external requests blocked | Full matches/missions of six competitive games, wheel selection, pause/retry, and 28 desktop/mobile combinations passed; zero page JavaScript errors |
| Mocked auth UI browser checks | Signup/reset arguments use canonical callbacks; no real emails/provider requests sent |
| Shared-loader post-consolidation browser smoke checks | Games and questions pages initialized without JS errors |
| Isolated Postgres pgTAP suite | 178/178 assertions across 15 files passed |
| `git diff --check` and local TOML parse | Passed |
| Security-skill `validate-findings.cjs` / `validate-coverage-ledger.cjs` | Blocked: required OS no-follow/nonblocking input protection unavailable on this Windows host; not reported as passed |

Browser coverage: Ship Battle complete match/retry/pause, Claw complete ten-round match including an incorrect-answer retry and aiming, Potion complete ten recipes, Balloon complete ten questions, Rabbit Racing complete race/results/retry/pause, Alien ten-question mission/results/retry, and Wheel three distinct no-repeat winners with roster/history persistence. Wheel has no competitor scoreboard/bot. Mobile and desktop checks used 390 px and 1440 px. External fonts/providers were blocked in these bounded checks; this does not validate external delivery availability.

The database fixture used a separate cached Supabase Postgres image/container with no network, no exposed ports, CPU/memory/process limits, and read-only root filesystem with disposable database tmpfs. Only schema definitions came from the existing local stack. Its missing practice migration was applied solely inside the fixture. No user records or live credentials were copied. Required starter catalog/reward data came only from source SQL. Initial fixture failures were caused by omitted seed rows after the schema-only copy; loading source-owned seed statements and the existing answer-key backfill fixed the fixture, after which all 178 assertions passed. This was **not** a clean replay of every migration from an empty Supabase installation, nor a production test.

Temporary browser harness corrections (async Retry timing, Balloon's genuine countdown, and query-string matching for the mocked SDK loader) were test fixes, not hidden application regressions. Independent review also found two issues in the newly written verifier; both were repaired and covered before final checks.

## 12. Remaining issues and explicit limits

1. Local database migration reconciliation: `20261120110834_bot_practice_results.sql` is not recorded on the running local stack. The fixture pass did not apply it there. Resolve under separate approval before validating private practice saving against that stack.
2. `/qb_kids/:path*` rewrites to a documentation-only directory without public content. Kept as INVESTIGATE; it is not counted as a passing functional route. Do not invent or delete a roadmap page without a decision.
3. Current hosted account/provider/RLS/storage and real student/teacher/parent flows need authorized acceptance testing. Mock/unit tests do not establish deployed provider configuration.
4. Mixed pinned/floating browser SDK/CDN dependencies need a controlled reproducibility/advisory review. No automatic framework or dependency upgrade occurred.
5. The mixed UMD/CommonJS/ES-module project still emits the existing Node typeless-package warning. Setting `type: module` globally would break CommonJS-required state modules, so it was deliberately retained.
6. Static regex references cannot prove every constructed/escaped URL or every unused function/CSS selector. Uncertain files and intentionally unfinished features remain in the candidate ledger.
7. GitHub workflow execution, branch protection/deployment checks, production headers/caching, and full empty-stack migration replay were not performed.
8. The security skill’s formal record validators require OS no-follow/nonblocking input protection unavailable on this Windows host. The formal security run is recorded incomplete; empty findings/coverage arrays do not assert complete coverage or vulnerability absence. Standard JSON parsing succeeded, but that is not a substitute for those validators.

Final resource cleanup: the uniquely identified disposable audit container and audit-only port-8012 preview were removed/stopped. The existing local Supabase stack remained running and its recorded migration count stayed 26. No hosted resource was touched.

## 13. Rollback procedure

Do not use `git reset --hard`, `git clean`, blanket checkout, or archive extraction over the whole project. HEAD does not contain the owner's uncommitted rebrand and owl work.

1. Stop only the temporary cleanup preview/test container if still running.
2. Use `CODEBASE_CLEANUP_CANDIDATES.json` and the change lists above to select only audit-owned paths.
3. Restore removed/modified source files from `pre-cleanup-source.zip`. For the root README, backend README and Supabase config, restore their newer copies from `resumed-user-changes-20261202.zip` instead of older snapshot copies. Verify resolved destination paths stay within `D:\Qubix`.
4. Remove only the audit-created shared vocabulary module/test/report files if reverting this audit; preserve all owner-created untracked Qubix files. Restore original game-specific question modules and loader before removing their new shared implementation/redirects.
5. Restore pre-audit Vercel/CI/build files from the snapshot and rerun the baseline commands. Existing database/hosted state needs no rollback because it was not changed.
6. Keep the cleanup branch and archives until the owner has reviewed the result; no commit or remote history was changed by the audit.

## 14. Maintenance and recommended next actions

Reconcile the missing local migration through an approved database workflow, then perform real signed-in acceptance tests and resolve the docs-only route. Review floating browser dependencies as a separate controlled change. Once those gates pass, approve a commit and deployment of the accumulated owner changes and cleanup. No production deployment is authorized by this report.

The existing README task tracker remains the single engineering tracker; this report and its JSON files are evidence/classification artifacts, not a replacement task tracker.

## 15. Documentation references

- [Vercel static configuration](https://vercel.com/docs/project-configuration/vercel-json)
- [Supabase changelog](https://supabase.com/changelog.md)
- [Supabase Auth redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls)
- [Supabase row level security](https://supabase.com/docs/guides/database/postgres/row-level-security)

Documentation was consulted for compatibility context. No runtime success claim in this report comes from documentation alone.
