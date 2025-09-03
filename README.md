# Roundhouse

Real-time support portal that mirrors Discord forum channel threads into a web UI, with live updates and the ability to reply as a bot.

## Overview

This monorepo contains three runtime apps and shared packages:

- apps/api: Hono HTTP API and SSE stream for the web app
- apps/web: Vite + React UI (TanStack Query, minimal Tailwind styles)
- apps/worker: Discord gateway worker that persists events and publishes real-time updates
- packages/db: Prisma schema/client for Postgres
- packages/redis: Redis pub/sub helpers
- packages/data: Shared types, event and message adapters
- packages/config: Shared TS configs and path aliases (`@/*` → `src/*`)

## How It Works

- Worker → DB + Redis:
  - Listens to Discord via `discord.js` for thread/message events.
  - Normalizes events to shared types, writes them to Postgres via Prisma.
  - Publishes the same events to Redis (`roundhouse:events`) for real-time fan-out.
- API → Read + Stream + Send:
  - REST endpoints read from Postgres (threads, messages).
  - SSE endpoint (`/sse`) subscribes to the Redis channel and streams events to browsers.
  - Send message endpoint calls Discord REST to post as the bot (then the worker’s event will persist + broadcast it).
- Web → Reactive UI:
  - Fetches threads/messages via REST with TanStack Query.
  - Subscribes to `/sse`; incoming events update query caches in place (new, edited, deleted messages; thread create/delete).
  - Clicking a thread opens a modal showing virtualized messages; reply form posts through the API.

High-level flow

1) Discord → Worker: gateway events → normalize → Postgres upsert → publish to Redis
2) Browser → API SSE: receives Redis events → UI cache updates instantly
3) Browser → API REST (send): API posts to Discord → Worker receives MessageCreate → DB + SSE → UI updates

## Repository Structure

- apps/api/src
  - routes/threads: list threads, list messages, send message
  - routes/sse: SSE stream (kept alive, JSON payloads with `type` fields)
  - services: Discord REST wrapper, real-time bus (Redis subscriber)
- apps/web/src
  - components: atoms/molecules/organisms/pages UI
  - hooks: `useEventSource`, `useGlobalEvents` to bind SSE → cache updates
  - utils: fetch client, cache helpers, message handlers
- apps/worker/src
  - services: Discord client + event bus, message adapter
  - handlers: per-event DB writes + Redis publish
  - scripts: backfill threads/messages, demo seed
- packages/db: Prisma models: Author, Thread, Message
- packages/data: shared message/thread/event types and adapters
- packages/redis: Redis client factory and publisher

## API Surface

- GET `/ping` → `{ ping: "pong" }`
- GET `/threads` → `{ threads: Thread[] }` (latest message included as `latestMessage`)
- GET `/threads/:id/messages` → `{ messages: Message[] }`
- POST `/threads/:id/messages` body: `{ content: string }` → `{ message: Message }`
- GET `/sse` → Server-Sent Events stream of `{ type, ...payload }`

Event types: `threadCreate`, `threadDelete`, `messageCreate`, `messageUpdate`, `messageDelete` (see `packages/data/constants.ts`).

## Quick Start (Local)

Prereqs: Node 20 (`.nvmrc`), pnpm 10.4+, Postgres, Redis.

1) Install deps

   pnpm i

2) Configure env files (copy the examples, then fill in values)

   cp packages/db/.env.example packages/db/.env
   cp packages/redis/.env.example packages/redis/.env
   cp apps/api/.env.example apps/api/.env
   cp apps/worker/.env.example apps/worker/.env
   cp apps/web/.env.example apps/web/.env

   Required values:
   - `DATABASE_URL` (Postgres)
   - `DISCORD_TOKEN` (bot token with read permissions for the parent channel)
   - `REDIS_URL` (optional but required for real-time across processes)
   - `VITE_API_URL` in `apps/web/.env` (defaults to `http://localhost:4784`)
   - Allowed parent channel ID: edit `packages/data/constants.ts` → `DISCORD_PARENT_CHANNEL_ID`

3) Generate Prisma client and run migrations

   pnpm codegen
   pnpm --filter @roundhouse/db prisma:migrate

4) Start everything in dev

   pnpm dev

   - Web: <http://localhost:4783>
   - API: <http://localhost:4784>
   - Worker: runs headless, logs Discord gateway and persistence

Optional: seed/backfill Discord for demo data (writes in your Discord guild)

   pnpm --filter @roundhouse/worker seed        # creates demo threads/messages
   pnpm --filter @roundhouse/worker backfill    # imports historical threads/messages for the parent

Formatting/linting

   pnpm biome:check
   pnpm biome:fix

Typecheck

   pnpm typecheck

Tests

   pnpm test
   pnpm --filter @roundhouse/api test
   pnpm --filter @roundhouse/web test

## Design Decisions

- SSE over WebSockets: One-way, server→client updates are sufficient. SSE is simpler to operate behind proxies/load balancers and has built-in reconnect semantics. If bidirectional real-time grows, WS can replace SSE behind the same event handlers.
- Separate worker process: Discord gateway I/O and persistence are isolated from the API/web, improving reliability and backpressure handling. It also keeps Discord credentials away from the API surface.
- Redis pub/sub: Light-weight fan-out from worker → API. It’s easy to operate locally. If durability or replay become requirements, swap for a broker (e.g., NATS/Kafka) without changing API/web much.
- Local DB cache: Persisting messages/threads enables fast loads, pagination, and search later. Discord remains the source of truth; the DB is an indexed cache.
- Shared types package: `packages/data` avoids drift between worker, API, and web and centralizes “adapters” from Discord objects to app data.

## Alternatives Considered

- WebSockets instead of SSE: Would enable client→server messaging over the same channel and richer presence semantics. Chose SSE for simplicity and because the UI doesn’t need upstream real-time.
- Query Discord on-demand (no DB): Simpler infra, but slower loads, brittle rate-limits, and no pagination/search. DB improves UX and future capability.
- Single service (no worker): API could run the Discord gateway. Split was chosen for isolation, scaling, and operational clarity.
- Message broker with persistence (e.g., Kafka): Adds durability and replay, but overkill for the current scope. Pub/sub is sufficient.
- Next.js/SSR for web: Chose Vite + SPA for speed and simplicity; the app is mostly client-side real-time.

## Known Limitations / Next Steps

- Pagination: Endpoints cap at 100 threads/messages; add cursor-based pagination and sorting options.
- Authn/Authz: API is unauthenticated; add admin auth and rate-limiting. CORS is restricted but not security.
- Config: `DISCORD_PARENT_CHANNEL_ID` is hard-coded in `packages/data/constants.ts`; move to env and validate.
- Realtime resilience: If Redis isn’t configured/reachable, SSE connects but no cross-process events are emitted. Consider in-memory fallback only for single-process dev and surface status to UI.
- Error handling & retries: Minimal handling for Discord/Redis failures; add exponential backoff and more granular logging/metrics.
- Multi-guild/multi-parent: Currently supports a single parent channel ID; generalize to multiple and surface filters in UI.
- Testing: Basic Vitest tests exist in API and Web; expand coverage (handlers, adapters, UI) and consider React Testing Library for component behavior.

## CI & Quality Gates

- GitHub Actions (`.github/workflows/ci.yml`) runs on pull requests with Node from `.nvmrc` and `pnpm@10.4.1`.
- Steps: install deps → `pnpm biome:check` → `pnpm typecheck` → `pnpm test`.
- Pre-commit hook (`.husky/pre-commit`) enforces `pnpm biome:check` and `pnpm typecheck` locally.

## Notes For Reviewers

- Focus areas: event normalization, cache-updating SSE handlers, and small, clear API endpoints with zod validation.
- The worker scripts (`seedDemo`, `backfillThreads`) demonstrate pragmatic tooling for real data.
- Build behavior: only the web app has a `build`; API and worker run with `tsx` in dev.

---

If you want me to add pagination, env-based parent channel config, or basic auth, I can implement those next.
