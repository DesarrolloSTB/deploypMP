# ADR 0001: Monorepo with Turborepo and pnpm workspaces

- Status: Accepted
- Date: 2026-12-16
- Jira: DEP-131 (story DEP-33)

## Context

deployMP deploys the same web app and API to 8 providers. The React web app
(`apps/web`), the Fastify API (`apps/api`) and the serverless adapters (Amplify,
Supabase, and later Vercel and Netlify) all need the same platform types, the
platform catalog and the cost estimator. Copying that code into each app would make
the providers drift apart, and the comparison would stop being fair.

## Decision

- One Git repository with **pnpm workspaces** (`apps/*` and `packages/*` in
  `pnpm-workspace.yaml`).
- **Turborepo** (`turbo.json`) runs `build`, `dev`, `lint`, `typecheck` and `test`.
  Every task depends on `^build`, so `packages/core-data` is built before the apps
  that use it.
- Shared code lives in packages with the `@deploypmp/*` scope:
  - `@deploypmp/core-data`: types, Zod schemas, catalog of the 8 platforms and the
    cost estimator.
  - `@deploypmp/config`: shared TypeScript, ESLint and Vitest presets.
- `packageManager` is pinned to `pnpm@9.15.4` and `engines.node` to `>=22`, so CI,
  Docker and buildpacks (Heroku) use the same versions as the developers.

## Consequences

- Dependency rule: `apps/*` may import `packages/*`; `packages/*` never import
  `apps/*` (see `docs/architecture.md`).
- A change in the catalog or the estimator reaches the web app, the API and every
  serverless adapter in the same pull request.
- One CI job (`pnpm turbo run lint typecheck test build`) checks the whole repo;
  Turborepo caches the tasks that did not change.
- Providers that build from a sub-folder must run the build from the repo root
  (for example `pnpm turbo run build --filter=web`), because the app needs the
  workspace packages.
- New contributors must install pnpm through Corepack (`corepack enable`).

## Alternatives considered

- **One repository per app**: shared code would need a published npm package and a
  release for every catalog change.
- **npm or Yarn workspaces without Turborepo**: no task graph or cache; the build
  order of the packages would be manual.
