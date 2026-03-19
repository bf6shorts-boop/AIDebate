# AI Persona Debate Platform V2

Monorepo with:

- `apps/web`: Next.js frontend
- `apps/api`: Fastify + TypeScript backend
- `packages/shared`: shared types and validation schemas

## Quick start

1. Copy `.env.example` to `.env` and fill in real values.
2. Install dependencies with `npm install`.
3. Generate migrations with `npm run db:generate`.
4. Run migrations with `npm run db:migrate`.
5. Seed personas with `npm run db:seed`.
6. Start the API with `npm run dev:api`.
7. Start the web app with `npm run dev:web`.

## Adding more personas later

1. Add a new root `.txt` file that contains a JSON object with:
   - `name`
   - `bio`
   - `personality`
   - `speaking_style`
   - `tone`
   - `beliefs`
   - `argument_style`
   - `common_patterns`
   - `rules`
   - `example_phrases`
2. Add the matching avatar asset under `apps/web/public/avatars` using the slugified persona name, for example `ada-lovelace.svg`.
3. Run `npm run db:seed`.

`npm run db:seed` now regenerates `personas.seed.json` from the root persona files and then upserts by `slug`, so re-running it safely updates existing personas without creating duplicates. Personas missing from the current root research set are automatically marked inactive.
