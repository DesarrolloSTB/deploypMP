# ADR 0002: Fastify API built by a `buildApp()` factory

- Status: Accepted
- Date: 2026-12-16
- Jira: DEP-131 (story DEP-33)

## Context

The API has to run in two very different ways:

- As a long-running Node.js server on the container and buildpack providers
  (Render, Railway, DigitalOcean App Platform, Heroku).
- Inside a function on the serverless providers (AWS Amplify Gen 2, and Vercel and
  Netlify in DEP-26 and DEP-29), where there is no `listen()` and each request
  arrives as an event.

The routes must be the same everywhere so the comparison between providers is fair.

## Decision

- Use **Fastify** with Zod validation for the HTTP API.
- `apps/api/src/app.ts` exports `buildApp()`, which returns a configured
  `FastifyInstance` (CORS, routes, error handler, optional static files) and
  **never calls `listen()`**.
- Each runtime has a thin entry point around it:
  - `apps/api/src/index.ts` calls `buildApp()` and then `app.listen()` with `HOST`
    and `PORT` from the environment.
  - `apps/web/amplify/functions/api/handler.ts` wraps `buildApp()` with
    `@fastify/aws-lambda`.
  - The Vercel and Netlify adapters (DEP-102, DEP-114) will follow the same pattern.
- Configuration is read once by `loadConfig()` (`apps/api/src/config.ts`) and
  validated with Zod: `NODE_ENV`, `APP_ENV`, `PORT`, `HOST`, `CORS_ORIGIN`,
  `SERVE_STATIC`.

## Consequences

- The routes (`/health`, `/api/platforms`, `/api/platforms/:slug`, `/api/estimate`,
  `/api/estimate/compare`) are written once and behave the same on every provider.
- Tests use `app.inject()` in memory, without opening a port.
- A wrong environment variable stops the API at start-up with a clear message,
  instead of failing later on a request.
- Supabase Edge Functions run on Deno and cannot load Fastify; they port the thin
  HTTP layer and reuse `@deploypmp/core-data`, so the business logic is still shared.

## Alternatives considered

- **Express**: no built-in schema validation and slower; serverless adapters exist
  but the plugin model is weaker.
- **One handler per provider**: every provider would need its own copy of the
  routes, which is exactly what this repo wants to avoid.
