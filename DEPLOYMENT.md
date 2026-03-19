# Deployment Notes

## Current blocker

The target VPS at `85.9.218.73` is currently rejecting password login and the available local SSH key was also rejected, so deployment could not be completed from this machine yet.

## Backend deployment target

- App path: `/opt/ai-debate`
- API service: `systemd`
- Reverse proxy: `nginx`
- API port: `4000`

## Required server software

- Node.js 25 or 22 LTS
- npm
- PostgreSQL
- nginx

## Required server files

- `/opt/ai-debate/.env`
- `/etc/systemd/system/api.service`
- nginx site config based on `ops/nginx.conf`

## Minimal remote steps once SSH works

1. Install Node.js, npm, PostgreSQL, and nginx.
2. Create the app directory:
   `mkdir -p /opt/ai-debate`
3. Copy the repo to `/opt/ai-debate`.
4. Add production `.env` with:
   - `DATABASE_URL`
   - `GEMINI_API_KEY`
   - `API_HOST=127.0.0.1`
   - `API_PORT=4000`
   - `WEB_BASE_URL`
   - `NEXT_PUBLIC_API_BASE_URL`
5. Run:
   `npm install`
6. Run migrations:
   `npm run db:migrate`
7. Seed personas:
   `npm run db:seed`
8. Install `ops/api.service` into systemd and start it.
9. Install `ops/nginx.conf` into nginx and reload nginx.

## Local deploy helper

Once SSH access is fixed, this helper can be adapted:

`./scripts/deploy-backend.sh`
