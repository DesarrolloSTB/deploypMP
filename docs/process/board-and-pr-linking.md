# Board and PR linking

How Jira (project **DEP**, board 77) and GitHub (`DesarrolloSTB/deploypMP`) are kept
in sync. Jira DEP-136, story DEP-35.

## Board columns

| Column          | An issue is here when                                          | Who moves it             |
| --------------- | -------------------------------------------------------------- | ------------------------ |
| **To Do**       | It is planned for the sprint and nobody started it             | Scrum Master at planning |
| **In Progress** | Its branch exists and work started                             | Assignee                 |
| **In QA**       | The PR is open or merged and the change is being checked in QA | Assignee                 |
| **Done**        | It meets the [Definition of Done](definition-of-done.md)       | Assignee, after review   |

Rules:

- Work in progress per person: at most 2 issues in **In Progress**.
- A subtask is shown on the board under its story; open subtasks from the story card.
- An issue that waits on another one gets a "is blocked by" link and a comment.

### Board setup (Jira admin, once)

1. Board settings > Columns: create **To Do**, **In Progress**, **In QA**, **Done**.
2. Map one workflow status to each column. Today the board only uses "Tareas por
   hacer" (To Do); add the statuses that are missing, including one for In QA.
3. Board settings > Card layout: show the assignee and the linked pull requests.
4. Install the GitHub for Jira app for `DesarrolloSTB` so branches, commits and PRs
   that contain an issue key appear in the issue's Development panel.

## Issue keys in GitHub

Jira links a branch, commit or PR to an issue when the **issue key** (for example
`DEP-76`) appears in its name or message.

| Item                         | Format                                 | Example                                                               |
| ---------------------------- | -------------------------------------- | --------------------------------------------------------------------- |
| Branch                       | `type/DEP-n-short-slug`                | `feature/DEP-76-platform-detail`                                      |
| Branch with several subtasks | `type/DEP-a-DEP-b-slug`                | `docs/DEP-131-DEP-135-DEP-136-adr-and-process`                        |
| Commit                       | `type(scope): DEP-n description`       | `feat(web): DEP-76 show full catalog content`                         |
| PR title                     | `DEP-n` key(s) first, then the summary | `DEP-131, DEP-135, DEP-136: ADRs, Definition of Done and board guide` |
| PR description               | `Jira: DEP-n (story DEP-m)` line       | see the PR template                                                   |

- `type` is one of `feat`, `fix`, `docs`, `test`, `style`, `refactor`, `ci`, `chore`.
- One PR may close several **related** subtasks. Each subtask still gets its own
  commits with its own key and its own Jira comment.
- PRs go to the integration branch (`dev` today; see `docs/branching.md` for the
  planned `qa` / `main` flow) and need one reviewer.

## Pull request template

`.github/pull_request_template.md` asks for the Jira keys, the changes, the checks
that were run and the Definition of Done checklist, so every PR links back to Jira.

## After the merge

1. Check the Jira issue shows the PR in its Development panel.
2. Add the Jira comment ("DEP-n done. What was done: ... Result: ... PR: #n").
3. Move the issue to **In QA** or **Done** following the Definition of Done.
