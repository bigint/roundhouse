# Roundhouse

Real-time support dashboard that ingests Discord threads and messages into a searchable UI. The system consists of a React web app, a Hono + GraphQL Yoga + Pothos API, and a Discord worker that listens to gateway events, persists them via Prisma, and broadcasts real-time updates over GraphQL subscriptions.

This is a pnpm monorepo project.

## Key Capabilities

- **Ingest Discord**: Listens to thread/message events from Discord, normalizes and stores them.
- **Live UI**: Keeps the web app in sync via GraphQL subscriptions backed by Redis.
- **Reply From Web**: Send messages into Discord threads via API → Discord REST.
- **AI Summaries**: Streamed thread summaries using OpenAI for quicker triage.
- **Thread Triage Controls**: Set per-thread Status and Priority directly in the UI.
- **Public Ticket Form**: A logged-out friendly `/form` page to create new tickets.

## Architecture Overview

- **Worker (Discord gateway)**: Uses `discord.js` to consume events, persists to Postgres (Prisma), and publishes events to Redis.
- **API (Hono + Yoga + Pothos)**: Exposes GraphQL queries/mutations/subscriptions. Subscriptions consume Redis and push events to clients over WebSockets.
- **Web (React + Apollo)**: Queries data and listens to live updates; presents tickets (threads) and messages, supports message sending and AI summarization.

## Tech Stack

- **Web (`apps/web`)**
  - React + Vite; TypeScript
  - Apollo Client (HTTP + `graphql-ws` split link)
  - Zustand + `react-tracked` (global state with tracked selectors)
  - GraphQL Codegen (typed operations)
  - Tailwind CSS (via `@tailwindcss/vite`) and `tailwind-merge`
  - Biome for lint/format
- **API (`apps/api`)**
  - Hono server with GraphQL Yoga and `graphql-ws`
  - Pothos schema builder
  - Prisma client against Postgres
  - Redis subscriber for real-time events; `ws` for WebSocket server
  - Discord REST via `@discordjs/rest` and `discord-api-types`
  - JWT session cookie; Hono middlewares (CORS)
- **Worker (`apps/worker`)**
  - `discord.js` gateway client
  - Prisma for persistence (Author/Thread/Message models)
  - Redis publisher for app-wide events
  - Event handlers for thread/message create/update/delete and metadata backfill

## How It Works

- **Event ingestion**
  - Worker connects to Discord gateway via `discord.js` and filters events to a single parent channel.
  - Incoming events are adapted to internal types, upserted into the DB (authors, threads, messages), and then published to a Redis channel.
- **Real-time fan-out**
  - API subscribes to the Redis channel and emits a GraphQL subscription to connected web clients using `graphql-ws` and Yoga.
  - Web consumes the subscription and patches Apollo cache to reflect creates/updates/deletes live.
- **Data access**
  - GraphQL queries provide paginated threads with search and per-thread messages from Postgres (via Prisma).
  - Mutations allow sending and deleting messages into Discord using the Discord REST API.
- **Auth**
  - Discord OAuth issues a signed JWT cookie. API reads the cookie for GraphQL request context.
- **AI summarize**
  - A GraphQL subscription streams an OpenAI-generated summary of a thread, token by token, to the client.

## Alternatives Considered

- **Transport**: Use SSE or Postgres LISTEN/NOTIFY instead of Redis + GraphQL WS. Kafka for larger scale fan-out.
- **API style**: REST or tRPC instead of GraphQL. Apollo Server or Envelop instead of Yoga. Express/Fastify instead of Hono.
- **App topology**: A monolithic Next.js app (API routes + app router) instead of separate web/api processes.
- **Auth**: Provider-managed auth (Clerk/Auth0) or NextAuth instead of custom JWT cookie.

## Features Considered

- **AI Knowledge Base**: Integrate OpenAI’s vector store and Assistant API to build a knowledge base that can automatically answer user questions.
- **Selective Subscriptions**: Subscribe only to the tickets currently visible on the paginated page. This reduces overhead but introduces extra complexity, since you need to re-subscribe when scrolling back and ensure the latest updates are reflected.

## Known Limitations / Risks

- **Auth scope**: Any logged-in Discord user receives access; there’s no guild/role enforcement. Consider verifying guild membership/roles before granting API access.
- **No Redis fan-out**: Subscriptions rely on in-memory PubSub only, so events are not shared across multiple API instances. This prevents horizontal scaling and drops all active subscriptions on server restarts.

## Getting Started

- `pnpm i` (Node 20 per `.nvmrc`)
- Copy `.env.example` → `.env` in: `apps/api`, `apps/worker`, `packages/db`, `packages/redis`; set `VITE_API_URL` in `apps/web`.
- Ensure that `DATABASE_URL`, `REDIS_URL`, Discord OAuth credentials, and the OpenAI key are set where required.
- `pnpm dev` to run web (4783) and api (4784); `pnpm -F @roundhouse/worker dev` to run the worker.

## Railway Screenshot

![Roundhouse on Railway](https://github.com/user-attachments/assets/b29a35c4-83dd-4fe9-b3f6-8b997c2426d4)

## Community

- Read the [Code of Conduct](CODE_OF_CONDUCT.md) to help keep our community welcoming.
- Review the [Contributing Guide](CONTRIBUTING.md) for environment setup, workflow expectations, and tips on submitting great pull requests.
- Security issues? Please follow our [Security Policy](SECURITY.md).

## Support

Issues and feature requests are tracked on GitHub. Check the [issue templates](.github/ISSUE_TEMPLATE) for guidance before filing a new report.
