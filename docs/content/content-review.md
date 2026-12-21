# Content review against the dataset

Review of every text the web app shows about the platforms, against the catalog
(`packages/core-data/src/platforms.ts`) and the sources in `docs/pricing-sources.md`.
Jira DEP-78 (story DEP-19). Date: 2026-12-17.

## What was checked

| Check                                  | How                                                                                                           | Result          |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------- | --------------- |
| All platform copy comes from core-data | Searched `apps/web/src` for platform texts; cards, table and detail page read the API                         | OK              |
| No placeholder text                    | `copy.test.ts` (core-data) and manual read of the 8 detail pages                                              | OK              |
| Copy style (length, sentence, period)  | `copy.test.ts`, rules in `copy-guide.md`                                                                      | OK after DEP-49 |
| Prices match the sources               | `productionMonthlyUsd`, hobby price, included bandwidth and extra GB price compared with `pricing-sources.md` | OK, 8 of 8      |
| `features` match the sources           | Frontend, database, storage, Docker and free plan compared with the "Servicios" table                         | OK, see notes   |
| `notFor` agrees with `features`        | `copy.test.ts`                                                                                                | OK              |
| Decision guide copy                    | Questions, hints and the 3 recommendations come from `core-data/src/guide.ts`                                 | OK              |

## Findings and fixes

| #   | Where                           | Finding                                                                | Fix                                                                  |
| --- | ------------------------------- | ---------------------------------------------------------------------- | -------------------------------------------------------------------- |
| 1   | Detail page, "Minutos de build" | Railway showed "0 minutos incluidos, luego 0,00 US$ por minuto"        | `usageText` now shows "Sin cargo"; tested                            |
| 2   | Detail page, usage rows         | Amounts of 0 were shown as "0 GB incluidos" (Vercel, Netlify, Railway) | Only the extra price is shown, or "No se publica" when there is none |
| 3   | Detail page, Amplify bandwidth  | "luego 0,00 US$ por GB"                                                | Shows "1000 GB incluidos, sin cargo adicional"                       |
| 4   | Catalog taglines                | 3 taglines were vague or mixed English                                 | Rewritten in DEP-49                                                  |

## Notes for BI (no change needed now)

- Vercel: `features.docker` is `true` because container images run as stateless
  functions (beta), as note 1 of `pricing-sources.md` says. The rule in the catalog
  explains it.
- Vercel: `features.database` is `false`; databases come from the Marketplace, not from
  Vercel itself.
- Prices were checked on 2026-12-16 (`checkedAt`). They should be checked again before
  the sprint review.

## How to repeat this review

1. `pnpm --filter @deploypmp/core-data test` (copy rules and guide).
2. `pnpm --filter web test` (detail page texts).
3. Open `/platforms/<slug>` for the 8 platforms and compare with `docs/pricing-sources.md`.
