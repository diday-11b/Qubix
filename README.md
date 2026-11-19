# QBIX

The project is maintained in `D:\QBIX`.

## Hosting

- Production site — https://qbix-pi.vercel.app
- Repository — https://github.com/diday-11b/QBIX
- Vercel builds the repository root on pushes to `main` and serves `frontend/dist/`.

## Folders

- `frontend/` contains the pages, games, browser assets, authentication UI, frontend tests, and build scripts.
- `backend/supabase/` contains Supabase configuration, database migrations, and SQL tests.
- The repository root contains Git, npm workspace, CI, and Vercel configuration.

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
