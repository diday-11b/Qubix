# Qubix deployment

## Docker application runtime

Qubix is a static frontend with Supabase Auth, Data API, Storage, and PostgreSQL. The Docker build uses the existing workspace lockfile and verified frontend build. Production Compose runs the application as a single non-root service with a read-only filesystem. Its default network provides outbound HTTPS to Supabase Cloud. The application container has no database port, database volume, PostgreSQL password, or secret/service-role key.

```text
Dockerfile                            Multi-stage Node build and runtime
docker-compose.yml                    Qubix application service
.dockerignore                         Build-context exclusions
.env.example                          Public Supabase and optional app settings
frontend/scripts/{build,preview,browser-config}.mjs
backend/supabase/{config.toml,migrations/,tests/}
```

### Start a local or staging preview

From the repository root, copy `.env.example` to an ignored `.env` and fill in the target’s HTTPS Supabase URL and publishable key. For staging, use a separate ignored file such as `.env.staging` to keep the project targets distinct. On a production host, inject these two values and any optional runtime settings through the deployment environment. The container serves the validated browser configuration at runtime with `Cache-Control: no-store`. The image can be promoted between targets without rebuilding.

```sh
docker compose config --quiet
docker compose build qubix
docker compose up -d --wait qubix
docker compose ps qubix
curl -fsS http://127.0.0.1:8080/healthz
```

The default listener is `127.0.0.1:8080`. Put the application behind the approved HTTPS reverse proxy or ingress for public access. Set `QUBIX_BIND_ADDRESS` deliberately if the proxy runs on another host. The app has a configurable 0.50 CPU and 128 MiB budget. This checkout used about 18 MiB at startup and 29 MiB after a 200-request smoke test with 16 clients. Recheck the budget under the intended workload. Health reflects the local HTTP process. Use the Auth and public game-library endpoints to check the external dependency separately.

### Rehearse and apply the schema in Supabase staging

1. Capture a verified source database archive and any Storage payloads before schema or data changes. The pre-migration backup for this checkout is under the current Windows user's LocalAppData Qubix Backups directory. Keep database dumps private. This local inventory had zero Auth users, profiles, classes, memberships, or stored objects. The populated application tables contained the two game seeds, question and literacy seeds, reward definitions, and achievements. Keep managed Supabase service schemas on the target and recreate the existing app objects by replaying the ordered repository migrations. For an existing target with data, first reconcile migration versions, inventory app records, and take a target backup. Copy any additional source records only after comparing IDs, foreign keys, and destination conflicts. Auth users and Storage payloads require their documented individual migration paths if they exist. [Supabase backup and restore](https://supabase.com/docs/guides/platform/migrating-within-supabase/backup-restore)
2. Use a confirmed staging project and its Supabase connection details. Qubix itself uses HTTPS APIs and needs no database pool. For operator tooling, use the direct connection if IPv6 is available or the session pooler on port 5432 for IPv4-only networks. Require SSL with certificate verification using the target CA. Supply secrets through an approved local secret workflow, away from Compose, browser config, and Git. [Connect to Supabase Postgres](https://supabase.com/docs/guides/database/connecting-to-postgres)
3. From `backend/`, verify the target reference before applying the planned migrations. With Supabase CLI v2, the explicit linked commands are:

   ```sh
   supabase link --project-ref "$QUBIX_STAGING_PROJECT_REF"
   supabase migration list --linked
   supabase db push --linked --dry-run --skip-vault
   supabase db push --linked --skip-vault
   supabase migration list --linked
   ```

4. Set Auth callback URLs for the actual staging origin and run the container against staging using `docker compose --env-file .env.staging up -d --wait qubix`. Verify the public catalog, sign-in and logout, student and teacher roles, authorized class CRUD, Star Chart, Attendance, and account privacy with designated staging test accounts. Verify migration history, table counts, foreign keys, and RLS before any production rollout. The existing local Supabase stack provides the rehearsal database.

### Roll back the application or database

For an application rollback, set `QUBIX_IMAGE` to the recorded previous image tag, keep the matching approved environment, and run `docker compose up -d --no-build --wait qubix`. Recheck health, login, and affected routes. Keep the previous image until the newer one passes the acceptance checks.

For database recovery, first restore the verified backup into a separate recovery database or use Supabase's managed backup recovery workflow. Confirm users, records, foreign keys, migration history, and Storage consistency before moving traffic. A frontend rollback does not reverse a database migration.

### Verification and current status

- Compose validated and built an application-only image that served 290 public files and 194 route rules. Runtime checks confirmed non-root execution, a read-only filesystem, dropped capabilities, startup rejection of secret or missing configuration, and a successful restart.
- The local Supabase database now has all 28 migrations. The native suite passed all 178 assertions. The browser suite against the Docker frontend and an isolated PostgreSQL fixture exercised sign-in routing, teacher permissions, stars, attendance modes, and reloads at 390, 768, and 1280 px. Both deliberately failed saves recovered on retry.
- The existing Cloud project answered the public game-library API. The Teacher Tools function is absent from its exposed API. The intended database migration target is a new staging project. Staging sign-in and CRUD require that project and its authorized test accounts.

## Existing Git and Vercel workflow


## 1. Git repository

From the Qubix repository root, use the maintained GitHub remote and a reviewed release branch. Node.js 24.x and npm build the public artifact. Python 3.12 runs the same navigation checks as CI. Use the existing Supabase CLI and Docker engine for a local database stack.

```sh
git remote -v
git status --short
npm ci --ignore-scripts
npm run check
python frontend/tests/verify_navigation.py
npm run build
npm run verify:build
```

After reviewing and committing the intended changes, push the candidate branch with `git push -u origin HEAD`. Open a pull request and require the GitHub `validate` job before merging to the production branch. Keep local browser config, environment files, and Supabase temporary files out of Git.

## 2. Import into Vercel

Use the existing Qubix Vercel project for the pushed GitHub repository. Confirm control of the requested production hostname before changing domain assignments. Verify the homepage, game library, and authentication on the replacement hostname before retiring any active production addresses. Use:

| Setting | Value |
| --- | --- |
| Framework Preset | Other |
| Root Directory | repository root |
| Node.js Version | 24.x |
| Install Command | npm ci --ignore-scripts |
| Build Command | npm run build |
| Output Directory | frontend/dist |
| Production Branch | main |

These build/output settings are also recorded in `vercel.json`. Git pushes can use Vercel's normal Git deployment integration; the GitHub workflow validates source and the static build.

Before deploying, set both variables for the intended Preview and Production environments:

- `SUPABASE_URL`: the existing project's HTTPS URL.
- `SUPABASE_PUBLISHABLE_KEY`: its `sb_publishable_...` browser key.

Set the same values for Development if using Vercel CLI locally. This build does not automatically read `.env` files. It reads process environment variables; local builds can reuse the existing ignored `frontend/assets/supabase-config.js`. A clean local/CI checkout can build local practice with account features disabled. Vercel builds fail clearly if the public configuration is missing, rather than publishing a broken login.

The browser receives these two public values. A service-role key, Supabase secret key, Google OAuth client secret, database password, or Vercel token must never be bundled in `frontend/dist/`.

## 3. Configure authentication for the actual domain

After the real Vercel/custom hostname is known, add that exact HTTPS origin as the Supabase Auth Site URL and allow these application callbacks on that origin:

- `/auth/callback.html`
- `/16._qubix_unified_sign_in_sign_up/code.html`
- `/16._qubix_unified_sign_in_sign_up/code.html?mode=reset-password`

Keep working local callbacks if local development is needed. Google sign-in also needs the Google provider enabled in Supabase, and its OAuth client credentials configured there. Google Cloud uses the Supabase provider callback `https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback`, not the application's callback. Follow `frontend/GOOGLE_AUTH_SETUP.md` using the actual domain.

No database migrations or remote auth/provider changes are run by the Vercel build.

## 4. Before promoting the site

Check the preview URL's homepage, catalog, all game setup screens, Rabbit Racing's question/race/results/replay loop, login/signup branding, and the two `/auth/` pages. Use an authorized test account to verify email/Google login, confirmation links, password recovery, role-based access, and logout against the real backend. Check fullscreen and a mobile viewport.

The configured output directory contains public files only. SQL, tests, logs, Markdown reports, Git metadata, and environment files must not be served. Do not add an SPA catch-all rewrite: these pages and callbacks are real static files. Keep `cleanUrls: false` so registered `.html` callback paths retain their exact form.

## 5. Stage, promote, and roll back

Use the Vercel project linked to the reviewed Git commit. Verify the GitHub connection, approved production hostname, production variables, and required Deployment Checks before promotion. When Git integration manages staging, verify the deployment made from that commit. For an approved CLI release from a clean checkout, use the following commands:

```sh
vercel link
vercel deploy --prod --skip-domain
vercel inspect STAGED_DEPLOYMENT
vercel promote STAGED_DEPLOYMENT
```

Before promotion, record the previous production deployment ID and run the smoke checks in section 4 on the staged deployment. After promotion, open the same routes on the approved hostname, verify login with a test account, and review Vercel deployment logs plus Supabase Auth, API, and database logs for failures. Roll the frontend back to the recorded deployment if the release regresses:

```sh
vercel rollback PREVIOUS_PRODUCTION_DEPLOYMENT
```

In the Supabase project, check migration status with `supabase migration list` from `backend/` after linking to the intended project. Run `supabase test db` against a disposable local stack. Before any approved production database change, verify a current managed backup and the restore procedure on a separate project. A Vercel rollback changes the frontend deployment. Database recovery and Storage object recovery use their provider procedures and require separate review.

## References

- https://vercel.com/docs/builds/configure-a-build
- https://vercel.com/docs/project-configuration/vercel-json
- https://vercel.com/docs/git
- https://supabase.com/docs/guides/getting-started/api-keys
- https://supabase.com/docs/guides/auth/redirect-urls
- https://vercel.com/docs/deployment-checks
- https://vercel.com/docs/deployments/promoting-a-deployment
- https://supabase.com/docs/guides/platform/backups

## Cleanup validation and current release gates

The engineering audit is recorded in [docs/CODEBASE_CLEANUP_REPORT.md](docs/CODEBASE_CLEANUP_REPORT.md). Run the existing install/check/navigation/build commands before release. The build now validates recognizable JavaScript references and route targets, preserves compatibility aliases, and excludes developer-only metadata/example config from the public artifact.

To run HTTP navigation checks on the normal preview, start `npm run preview` and use:

```powershell
python frontend/tests/verify_navigation.py --http --base-url http://127.0.0.1:8002
```

The cleanup CI job adds bounded runtime, superseded-run cancellation and HTTP preview navigation checks. The revised workflow still requires an actual GitHub Actions run before claiming remote CI success.

## Current release gates

The 4 December release audit applied all 27 migrations to a fresh disposable Supabase Postgres and Storage fixture with the official Auth JWT helper and passed 178 pgTAP assertions. The existing database and hosted migration status remain separate checks. The browser smoke tests used local configuration and covered all seven game entry points across six viewport widths. Full signed-in and hosted role workflows still require an authorized test account and the intended staging target.

The requested `qubix.vercel.app` hostname currently serves a different application. Verify hostname ownership, GitHub write access, Vercel production configuration, and hosted account flows before approving promotion.
