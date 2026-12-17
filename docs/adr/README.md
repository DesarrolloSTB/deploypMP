# Architecture Decision Records

Each file records one decision: the context, what was decided and what follows from it.
A record is never edited to change the decision; a new record replaces it and the old one
is marked "Superseded by ADR-nnnn".

| ADR                               | Title                                                   | Status   |
| --------------------------------- | ------------------------------------------------------- | -------- |
| [0001](0001-turborepo-pnpm.md)    | Monorepo with Turborepo and pnpm workspaces             | Accepted |
| [0002](0002-fastify-api.md)       | Fastify API built by a `buildApp()` factory             | Accepted |
| [0003](0003-common-dockerfile.md) | One multi-stage Dockerfile for every container provider | Accepted |

## Template

```markdown
# ADR nnnn: Title

- Status: Proposed | Accepted | Superseded by ADR-nnnn
- Date: YYYY-MM-DD
- Jira: DEP-n

## Context

## Decision

## Consequences

## Alternatives considered
```
