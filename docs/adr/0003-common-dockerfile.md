# ADR 0003: One multi-stage Dockerfile for every container provider

- Status: Accepted
- Date: 2026-12-16
- Jira: DEP-131 (story DEP-33)

## Context

Render, Railway and DigitalOcean App Platform run the API as a container. If each
provider had its own Dockerfile, the images would differ and the cost and speed
results would not be comparable. The image also has to work inside a pnpm and
Turborepo monorepo, where the API needs `@deploypmp/core-data`.

## Decision

Keep **one** Dockerfile at `infra/docker/Dockerfile`, built from the repo root, with
these stages:

| Stage     | What it does                                                                           |
| --------- | -------------------------------------------------------------------------------------- |
| `base`    | `node:22-alpine`, Corepack with `pnpm@9.15.4`                                          |
| `prune`   | `turbo prune api --docker`: only the API and the packages it needs                     |
| `install` | `pnpm install --frozen-lockfile` with the pruned lockfile                              |
| `build`   | `pnpm turbo run build --filter=api`                                                    |
| `deploy`  | `pnpm --filter=api deploy --prod`: production dependencies only                        |
| `runtime` | `node:22-alpine`, `NODE_ENV=production`, runs as the `node` user, `node dist/index.js` |

The image contains only the API; each provider builds and hosts the web app as a
static site.

## Consequences

- The same image is checked in CI (`docker build -f infra/docker/Dockerfile .`) and
  deployed by every container provider (`render.yaml`, `.do/app.yaml`,
  `infra/railway/api.railway.json`).
- The runtime image has no dev dependencies, no source code of other apps and no
  root user.
- The API listens on `0.0.0.0` and reads `PORT` from the environment; each provider
  sets its own port (`EXPOSE 3001` is only documentation).
- A change to the Dockerfile affects three providers at once, so it must be checked
  with the CI `docker` job before merging.

## Alternatives considered

- **One Dockerfile per provider**: more freedom, but the images would drift.
- **Buildpacks only**: not available in the same way on all three providers, and the
  result is harder to reproduce locally.
