# Roundhouse

Real-time support portal that mirrors Discord forum threads into a fast web UI, with live updates and the ability to reply as the bot.

## What’s Inside

- apps/api: Hono HTTP API + SSE stream
- apps/web: Vite + React (TanStack Query, lightweight Tailwind)
- apps/worker: Discord gateway worker (persist + publish)
- packages/db: Prisma schema/client for Postgres
- packages/redis: Redis helpers for pub/sub
- packages/data: Shared types and adapters
- packages/config: TS configs and path aliasing (`@/*` → `src/*`)

## Architecture

- Worker: Listens to Discord via `discord.js`, normalizes events, writes to Postgres, and publishes to Redis (`roundhouse:events`).
- API: Serves REST for reads (threads/messages), exposes `/sse` that relays Redis events to browsers, and posts replies to Discord.
- Web: Fetches via REST, subscribes to `/sse`, and updates caches in place for message/thread changes.

Flow

1) Discord → Worker → Postgres + Redis
2) Browser → API `/sse` → live UI updates
3) Browser → API `POST /threads/:id/messages` → Discord → Worker persists/broadcasts → UI updates

## Monorepo Structure

- apps/api/src: `routes/threads/*`, `routes/sse/*`, and small services
- apps/web/src: `components/*`, `hooks/*` (SSE bindings), `utils/*`
- apps/worker/src: `services/*`, `handlers/*`, `scripts/*`
- packages/db: Prisma models (Author, Thread, Message)
- packages/data: shared types, event constants, adapters
- packages/redis: Redis client and publisher

## API Overview

- GET `/ping` → `{ ping: "pong" }`
- GET `/threads` → `{ threads: Thread[] }` (with `latestMessage`)
- GET `/threads/:id/messages` → `{ messages: Message[] }`
- POST `/threads/:id/messages` body `{ content: string }` → `{ message: Message }`
- GET `/sse` → Server-Sent Events of `{ type, ...payload }`

Event types: `threadCreate`, `threadDelete`, `messageCreate`, `messageUpdate`, `messageDelete` (see `packages/data/constants.ts`).

## Quick Start

Prereqs: Node 20 (see `.nvmrc`), pnpm 10.4+, Postgres, Redis.

1) Install

   pnpm i

2) Env files (copy examples, then fill values)

   cp packages/db/.env.example packages/db/.env
   cp packages/redis/.env.example packages/redis/.env
   cp apps/api/.env.example apps/api/.env
   cp apps/worker/.env.example apps/worker/.env
   cp apps/web/.env.example apps/web/.env

   Required keys
   - `DATABASE_URL` (Postgres)
   - `DISCORD_TOKEN` (bot token with read access to the parent)
   - `REDIS_URL` (required for cross-process realtime)
   - `VITE_API_URL` in `apps/web/.env` (default `http://localhost:4784`)
   - Parent channel ID: edit `packages/data/constants.ts` → `DISCORD_PARENT_CHANNEL_ID`

3) Generate Prisma + run migrations

   pnpm codegen
   pnpm --filter @roundhouse/db prisma:migrate

4) Run in dev

   pnpm dev

   - Web: <http://localhost:4783>
   - API: <http://localhost:4784>
   - Worker: headless; logs gateway + persistence

Optional data tooling (writes to your Discord guild)

   pnpm --filter @roundhouse/worker seed
   pnpm --filter @roundhouse/worker backfill

## Dev Toolbox

- Lint/format: `pnpm biome:check` / `pnpm biome:fix`
- Types: `pnpm typecheck`
- Tests (Vitest): `pnpm test` or package-filtered

## Design Notes

- SSE for one-way realtime keeps infra simple; can swap to WS if bidirectional features grow.
- Worker isolates Discord I/O from API/web for reliability and credentials separation.
- Redis pub/sub provides lightweight fan-out; swap for durable broker later if needed.
- Local DB enables fast loads, pagination, and search while Discord remains source of truth.
- Shared types in `packages/data` keep API, worker, and web in sync.

## Limitations / Next Up

- Add cursor pagination for threads/messages.
- Add auth and rate-limiting to API; CORS is not auth.
- Move `DISCORD_PARENT_CHANNEL_ID` to env with validation.
- Improve resilience when Redis is absent; surface realtime status in UI.
- Expand tests for handlers, adapters, and UI behavior.

## CI & Quality

- GitHub Actions runs install → `pnpm biome:check` → `pnpm typecheck` → `pnpm test`.
- Pre-commit enforces Biome + typecheck.

## Deployment

- Railway configs exist per app (`apps/*/railway.json`).
- Provide `DATABASE_URL`, `DISCORD_TOKEN`, `REDIS_URL`, and web `VITE_API_URL`.

---

Questions or want pagination/auth/env-based parent config? Open an issue or PR.
