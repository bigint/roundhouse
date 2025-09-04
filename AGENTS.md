# Agents Guide

This guide summarizes how to work in this repository as an automated coding agent or contributor. Keep changes focused, safe, and consistent with the codebase.

## Repo Overview

- Monorepo via `pnpm` (see `pnpm-workspace.yaml`).
- Apps: `apps/api` (Hono API + GraphQL with WS subscriptions), `apps/web` (Vite + React), `apps/worker` (Discord gateway worker).
- Packages: `packages/db` (Prisma), `packages/redis` (Redis helpers), `packages/data` (shared types/adapters), `packages/config` (TS configs).
- Path alias: `@/*` → `src/*` (set in each app `tsconfig.json`).

## Conventions

- Language: TypeScript (strict). No trailing commas (Biome).
- Comments: Do not add code comments. Prefer clear naming and small, focused functions. Use types and self-explanatory identifiers instead of comments.
- Lint/format: `pnpm biome:check` / `pnpm biome:fix`.
- Types: `pnpm typecheck`.
- Tests: Vitest; co-locate as `*.test.ts(x)`.
- React: components in `PascalCase` (e.g., `components/atoms/Button.tsx`).
- Utilities/hooks: `camelCase` (e.g., `utils/cache.ts`, `hooks/useSubscription.ts`).
- API routes: `apps/api/src/routes/<area>/<action>.ts` (e.g., `routes/threads/getMessages.ts`).

## Commands

- Run all apps: `pnpm dev`.
- Filtered dev:
  - `pnpm --filter @roundhouse/api dev` (API on 4784 via tsx)
  - `pnpm --filter @roundhouse/web dev` (Web on 4783)
  - `pnpm --filter @roundhouse/worker start` (Worker)
- DB tooling: `pnpm codegen` (Prisma generate), `pnpm --filter @roundhouse/db prisma:migrate`.
- Tests: `pnpm test` or filter per package.

## Environment & Security

- Node 20 per `.nvmrc`; use `nvm use` then `pnpm i`.
- Copy `*.env.example` → `*.env` in each app/package. Do not commit secrets.
- Common keys: `DATABASE_URL`, `DISCORD_TOKEN`, `REDIS_URL`, and web `VITE_API_URL`.

## Agent Workflow

- Plan first: Outline non-trivial tasks into a short plan and keep it updated.
- Be surgical: Only modify files relevant to the task; preserve structure and naming.
- Validate: Run `pnpm biome:check`, `pnpm typecheck`, and targeted tests for changed areas.
- Commit style: Conventional Commits (e.g., `feat(web): add thread search`).
- Avoid drive-bys: Don’t reformat or refactor unrelated areas.
- Secrets/config: Never hardcode credentials; prefer `*.env` and config files.

## When Adding or Changing Code

- Follow existing patterns for adapters, handlers, and routes.
- Reuse shared types from `packages/data` to avoid drift.
- Keep utilities small and names clear; avoid one-letter variables.
- Add focused tests near changed code when practical.

## Testing Guidelines

- Keep tests fast and deterministic; mock external I/O.
- Prioritize unit tests for adapters, handlers, and API route logic.
- Use package filters for quick feedback (e.g., `pnpm --filter @roundhouse/api test`).

## Review Checklist

- Lint passes (`pnpm biome:check`).
- Types pass (`pnpm typecheck`).
- Tests pass (changed areas at minimum).
- Env keys documented or validated when added.
- No unrelated file churn.

## Notes

- For real-time behavior, ensure Redis is configured; otherwise subscriptions will connect but no cross-process events will flow.
- The Discord parent channel ID currently lives in `packages/data/constants.ts` as `DISCORD_PARENT_CHANNEL_ID`.
