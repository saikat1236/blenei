# Deploy Blenei (Vercel Frontend + Render Backend)

This repo is configured to deploy the **white-labeled Blenei frontend on Vercel** and the **Blenei API, worker, PostgreSQL, and Redis on Render**.

## 1. Push to your own GitHub repo

Right now `origin` still points to `twentyhq/twenty`. Push your Blenei workspace to your own repo first:

```bash
git remote set-url origin https://github.com/<your-org>/<your-blenei-repo>.git
git add -A
git commit -m "White-label as Blenei and add Vercel/Render deploy configs"
git push -u origin main
```

## 2. Deploy Backend on Render (Blueprint)

Files used: [render.yaml](render.yaml) and [packages/twenty-docker/twenty/Dockerfile.render](packages/twenty-docker/twenty/Dockerfile.render).

> `Dockerfile.render` ends at the production `twenty-server` stage because Render Blueprints always build the final stage of a Dockerfile (and the main `Dockerfile` ends at `twenty-app-dev`).

1. In Render Dashboard → **New** → **Blueprint** → select your GitHub repo.
2. Render will detect `render.yaml` and create (all on Render's **free tier**, \$0/mo):
   - `blenei-db` (PostgreSQL free — 1 GB, expires after 30 days)
   - `blenei-redis` (Key Value free — 25 MB, ephemeral)
   - `blenei-server` (Web Service free — 512 MB RAM, sleeps after 15 min idle, port `3000`, healthcheck `/healthz`, auto-runs DB init/migrations)
   - *(No `blenei-worker`: Render background workers require a paid plan, so `DISABLE_CRON_JOBS_REGISTRATION=true` is set and async background jobs/email sync won't run until a worker is added.)*
3. Set `SERVER_URL` on `blenei-server` to your Render web service URL (no trailing slash, e.g. `https://blenei-server.onrender.com`). `FRONTEND_URL` and `AUTH_COOKIE_ALLOWED_ORIGINS` are already pre-filled with `https://blenei.vercel.app`.
4. Wait for `blenei-server` to deploy and pass `/healthz`.

> **Free-tier caveat:** Blenei/Twenty server is memory-heavy — Render's 512 MB free web tier can run out of memory during heavy migrations or traffic. For reliable zero-cost hosting, consider free **Neon** (Postgres without 30-day expiry) + **Upstash** (Redis) + a free **Oracle Cloud Always Free** ARM VM (24 GB RAM) running Docker Compose.

> **File storage note:** `STORAGE_TYPE` defaults to `local`, which is ephemeral on Render restarts/redeploys. For persistent avatars, attachments, and exports in production, switch to `STORAGE_TYPE=s3` and configure `STORAGE_S3_REGION`, `STORAGE_S3_NAME`, `STORAGE_S3_ENDPOINT`, `STORAGE_S3_ACCESS_KEY_ID`, and `STORAGE_S3_SECRET_ACCESS_KEY` on both `blenei-server` and `blenei-worker`.

## 3. Deploy Frontend on Vercel

File used: [vercel.json](vercel.json).

1. In Vercel Dashboard → **Add New** → **Project** → import the same GitHub repo.
2. Keep the **Root Directory** as `.` (repo root — required for Nx monorepo workspace resolution).
3. Add environment variable:
   - `REACT_APP_SERVER_BASE_URL`: your Render `SERVER_URL`, no trailing slash (e.g. `https://blenei-server.onrender.com`)
4. Deploy. `vercel.json` builds `twenty-front` and runs `packages/twenty-front/scripts/inject-runtime-env.sh` to inject `window._env_.REACT_APP_SERVER_BASE_URL` into `build/index.html`.
5. Once Vercel gives you your live URL (or after attaching a custom domain), update `FRONTEND_URL` and `AUTH_COOKIE_ALLOWED_ORIGINS` on Render to match it exactly, then redeploy `blenei-server`.

## 4. Optional production env vars (Render)

Set directly in Render's env panel as needed:
- **Email (SMTP)**: `EMAIL_DRIVER=smtp`, `EMAIL_FROM_ADDRESS`, `EMAIL_FROM_NAME=Blenei`, `EMAIL_SMTP_HOST`, `EMAIL_SMTP_PORT`, `EMAIL_SMTP_USER`, `EMAIL_SMTP_PASSWORD`
- **Google OAuth / Gmail / Calendar**: `AUTH_GOOGLE_ENABLED`, `AUTH_GOOGLE_CLIENT_ID`, `AUTH_GOOGLE_CLIENT_SECRET`, `AUTH_GOOGLE_CALLBACK_URL`, `AUTH_GOOGLE_APIS_CALLBACK_URL`
- **Custom domains**: use the same apex/parent domain (e.g. `app.blenei.com` on Vercel + `api.blenei.com` on Render) for smoothest cookie behavior.
