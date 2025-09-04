# Roundhouse

Real-time support portal that mirrors Discord forum threads into a fast web UI with live updates and the ability to reply as the bot.

## What’s Inside

- apps/api: Hono HTTP API + GraphQL Yoga (WS at `/graphql`, port 4784)
- apps/web: Vite + React + Apollo Client (port 4783)
- apps/worker: Discord gateway → Postgres + Redis
- packages/db, packages/redis, packages/data, packages/config

## Quick Start

Prereqs: Node 20 (`.nvmrc`), pnpm 10+, Postgres, Redis.

1) Install: `pnpm i`
2) Env: copy `*.env.example` → `.env` in `apps/api`, `apps/web`, `apps/worker`, `packages/db`, `packages/redis`.
   - Set: `DATABASE_URL`, `DISCORD_TOKEN`, `AUTH_SECRET`, `DISCORD_CLIENT_ID`, `DISCORD_CLIENT_SECRET`, `DISCORD_REDIRECT_URI`, `VITE_API_URL` (defaults to `http://localhost:4784`), `REDIS_URL`.
3) Generate clients: `pnpm codegen` (Prisma + web GraphQL types)
4) Dev: `pnpm dev`
   - Web: <http://localhost:4783>
   - API: <http://localhost:4784>
   - Worker: headless; logs events and persistence

## Useful Commands

- Per‑package dev: `pnpm --filter @roundhouse/web dev` (or `api`, `worker`)
- Tests (Vitest): `pnpm test` or `pnpm --filter @roundhouse/api test`
- Lint/format: `pnpm biome:check` / `pnpm biome:fix`
- Types: `pnpm typecheck`
- Prisma: `pnpm --filter @roundhouse/db prisma:migrate`
- Worker data tools (writes to Discord):
  - `pnpm --filter @roundhouse/worker seed`
  - `pnpm --filter @roundhouse/worker backfill`

## GraphQL

- Endpoint: `/graphql`
- Queries: `threads`, `messages`, `me`
- Mutations: `sendMessage`, `deleteMessage`
- Subscription: `appEvent` (via `graphql-ws`)

CI hooks run Biome and typecheck on commit. Railway configs exist per app in `apps/*/railway.json`.
