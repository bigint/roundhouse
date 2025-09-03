# Repository Guidelines

## Project Structure & Module Organization

- Monorepo managed by `pnpm` (see `pnpm-workspace.yaml`).
- Apps: `apps/api` (Hono API + SSE), `apps/web` (Vite + React), `apps/worker` (Discord gateway worker).
- Packages: `packages/db` (Prisma), `packages/redis` (Redis helpers), `packages/data` (shared types), `packages/config` (TS configs).
- Common alias: `@/*` → `src/*` (see each app `tsconfig.json`).

## Build, Test, and Development Commands

- Root, all packages: `pnpm dev` (run apps in parallel), `pnpm test`, `pnpm typecheck`, `pnpm biome:check`.
- Filtered runs (examples):
  - `pnpm --filter @roundhouse/api dev` (API dev server on 4784 via tsx)
  - `pnpm --filter @roundhouse/web dev` (Web on 4783)
  - `pnpm --filter @roundhouse/worker start` (Worker)
- DB tooling: `pnpm codegen` (Prisma generate), `pnpm --filter @roundhouse/db prisma:migrate`.

## Coding Style & Naming Conventions

- Language: TypeScript (strict). Indent with spaces; trailing commas disabled (Biome).
- Lint/format: Biome (`pnpm biome:check` / `pnpm biome:fix`). Pre-commit runs Biome + typecheck.
- React components: `PascalCase` filenames (e.g., `components/atoms/Button.tsx`).
- Utilities and hooks: `camelCase` (e.g., `utils/cache.ts`, `hooks/useEventSource.ts`).
- API routes: `apps/api/src/routes/<area>/<action>.ts` (e.g., `routes/threads/getMessages.ts`).

## Testing Guidelines

- Framework: Vitest. Co-locate tests as `*.test.ts(x)` near sources (e.g., `utils/cache.test.ts`).
- Run all tests: `pnpm test`; per package: `pnpm --filter @roundhouse/api test`.
- Keep tests fast and deterministic; prefer unit tests around adapters and handlers. Optional coverage: `vitest --coverage`.

## Commit & Pull Request Guidelines

- Commit style: Conventional Commits (e.g., `feat(web): add thread search`, `refactor(api): type responses`).
- Before pushing: `pnpm biome:check && pnpm typecheck && pnpm test` (where applicable).
- PRs should include: clear description, linked issues, screenshots for UI changes, and notes for API/DB changes (include migration steps).

## Security & Configuration Tips

- Node 20 per `.nvmrc`; install with `nvm use` then `pnpm i`.
- Configure envs by copying `*.env.example` to `*.env` in each package/app. Do not commit secrets.
- Required keys commonly used: `DATABASE_URL`, `DISCORD_TOKEN`, `REDIS_URL`, and web `VITE_API_URL`.
