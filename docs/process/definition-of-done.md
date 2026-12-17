# Definition of Done

Agreed by the deployMP team for Sprint 1 (Jira DEP-135, story DEP-35).
A Jira issue moves to **Done** only when every item of its level is checked.
If one item cannot be met, the issue stays in its column and the reason goes in a
Jira comment.

## Subtask (one pull request or part of one)

- [ ] The work is on a branch named `type/DEP-n-short-slug` (see
      [board-and-pr-linking.md](board-and-pr-linking.md)).
- [ ] Commits follow `type(scope): DEP-n description` and are small (one logical
      change each).
- [ ] The pull request title starts with the issue key(s) and the description
      lists what changed and how to test it.
- [ ] **CI is green**: `pnpm turbo run lint typecheck test build` and the
      `docker` job pass.
- [ ] New logic has tests (Vitest); no test is skipped or deleted to get green.
- [ ] At least one reviewer approved the pull request, and it is merged.
- [ ] Docs are updated where the change is visible: the app README, `docs/`
      or the provider runbook.
- [ ] No secrets in the code: tokens are GitHub environment secrets; only
      `.env.example` files are committed.
- [ ] A Jira comment says what was done, the result of the checks and the PR link.

## Story

- [ ] All its subtasks are Done.
- [ ] **Every acceptance criterion is verified** and checked in the Jira story,
      with a link or screenshot as evidence.
- [ ] **Deployed to QA** and checked there (for provider stories: the QA URL and
      `/health` answer 200).
- [ ] The story links to its pull request(s).

## Frontend extra checks

- [ ] Works at 360px and 1280px with no horizontal scroll.
- [ ] Every input has a label; focus is visible; one `h1` per page.
- [ ] Loading, empty and error states are handled.
- [ ] UI text in Spanish, code and docs in English, no placeholder text.

## Provider (DevOps) extra checks

- [ ] QA deploys from the QA branch and PROD from `main`, both from CI.
- [ ] A deep link to the web app (for example `/platforms/vercel`) returns 200.
- [ ] Environment variables are set per environment (QA and PROD), not shared.
- [ ] The runbook in `docs/providers/` has deploy steps, rollback and gotchas.

## Sprint

- [ ] Every story in the sprint is Done or moved back to the backlog with a reason.
- [ ] Sprint review shows QA and PROD for all 8 providers.
- [ ] Retro notes are saved in `docs/process/retro.md` (DEP-137).
