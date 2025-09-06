# Repository Guidelines

## Project Structure & Module Organization

- apps/api: Hono HTTP + GraphQL (`src/routes`, `src/graphql`, `src/services`).
- apps/web: Vite + React (`src/components`, `src/hooks`, `src/graphql`).
- apps/worker: Discord gateway worker (`src/services`, `src/handlers`, `src/scripts`).
- packages/db: Prisma schema/client (`prisma/schema.prisma`, migrations).
- packages/redis: Redis helpers; packages/data: shared types/adapters; packages/config: TS configs.

## Build, Test, and Development Commands

- Install: `pnpm i` (Node 20, pnpm 10+).
- Dev (all): `pnpm dev` → Web `:4783`, API `:4784`, Worker logs.
- Per‑package dev: `pnpm --filter @roundhouse/web dev` (or `api`, `worker`).
- Build: `pnpm build`; Codegen (Prisma + web GraphQL types): `pnpm codegen`.
- Test: `pnpm test` or `pnpm --filter @roundhouse/api test`.
- Lint/format: `pnpm biome:check` / `pnpm biome:fix`; Types: `pnpm typecheck`.

## Coding Style & Naming Conventions

- Language: TypeScript (strict). Path alias: `@/* → src/*`.
- Formatting/Linting: Biome (spaces, no trailing commas, sorted imports/keys).
- React: components `PascalCase` in `components/` (flat structure; no atoms/molecules/organisms). Use feature or `pages/`, `stores/` subfolders as needed.
- Utilities/stores: `camelCase` for files and exports (e.g., `utils.ts`, `eventsStore.ts`).

## Testing Guidelines

- Framework: Vitest (see example `apps/api/src/utils/constants.test.ts`).
- Naming: colocate tests as `*.test.ts[x]` near the source.
- Scope: cover handlers, adapters, GraphQL resolvers, and critical UI logic.
- Run: `pnpm test` or filter by package.

## Commit & Pull Request Guidelines

- History shows no fixed convention; use Conventional Commits.
  - Examples: `feat(api): add thread query`, `fix(web): correct cache update`, `chore(db): migration`.
  - Scopes: `api`, `web`, `worker`, `db`, `redis`, `data`.
- PRs: clear description, linked issues, screenshots for UI, notes for env/DB changes.
- Before opening: run `pnpm biome:fix && pnpm typecheck && pnpm test`.

## Security & Configuration Tips

- Env files: copy `*.env.example` to `.env` in each package (`apps/api`, `apps/web`, `apps/worker`, `packages/db`, `packages/redis`). Never commit secrets.
- Required keys include `DATABASE_URL`, `REDIS_URL`, `DISCORD_TOKEN`, `VITE_API_URL`.
- DB: `pnpm codegen` then `pnpm --filter @roundhouse/db prisma:migrate`.
- Worker scripts (seed/backfill) write to Discord; use a test guild.
