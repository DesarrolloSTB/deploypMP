# Platform copy guide

How the text of each platform is written in the catalog
(`packages/core-data/src/platforms.ts`). Jira DEP-49 (story DEP-19).
The web app shows this text as it is: no page has its own copy of it.

## Fields

| Catalog field            | Shown in the web as                   | Jira name    | Rule                                                                                                          |
| ------------------------ | ------------------------------------- | ------------ | ------------------------------------------------------------------------------------------------------------- |
| `tagline`                | Text under the name in the card       | -            | One sentence, 30 to 70 characters                                                                             |
| `whatIs`                 | "Qué es"                              | -            | One sentence, 80 to 120 characters: the type of service and what it is used for                               |
| `howItWorks`             | "Cómo funciona"                       | -            | One sentence, 80 to 130 characters: how it runs the web and the API                                           |
| `philosophy`             | "Su filosofía"                        | philosophy   | One sentence, 90 to 160 characters, starts with a verb in third person ("Ofrece", "Prioriza", "Reduce")       |
| `bestFor`                | "Cuándo elegirla"                     | whenToUse    | Who or what it fits, 50 to 120 characters                                                                     |
| `notFor`                 | "Cuándo no elegirla"                  | whenNotToUse | The concrete case where it does not fit, 50 to 120 characters; after a colon, the reason if it is not obvious |
| `deploySteps`            | "Cómo se sube una app"                | -            | Full sentences that end with a period, in the order they are done                                             |
| `rules`                  | "Reglas que debes conocer"            | -            | Full sentences that end with a period, with the number or limit                                               |
| `strengths`, `tradeoffs` | "Fortalezas", "Compromisos"           | -            | Short phrases, no final period                                                                                |

The Jira names `whenToUse` and `whenNotToUse` are the fields `bestFor` and `notFor`.
They keep their names because the API and the web already use them.

## Style

- Spanish, neutral tone, "tú" form in questions and hints.
- Facts, not marketing: no "el mejor", "increíble" or similar.
- Use the provider's product names as they write them (Next.js, PostgreSQL, Edge Functions).
  Other English words only when they are the usual term (deploy, build, preview, edge).
- Numbers and prices must match `docs/pricing-sources.md`.
- A limit that can stop the app (sleep, pause, expiry) goes in `rules`, not in `tradeoffs`.
- `notFor` must agree with `features`: if it says "imagen Docker", `features.docker` is `false`.

## Changes in DEP-49

| Platform | Field     | Before                                                     | After                                                         | Why                                                   |
| -------- | --------- | ---------------------------------------------------------- | ------------------------------------------------------------- | ----------------------------------------------------- |
| Vercel   | `tagline` | Despliegue frontend con experiencia de desarrollo cuidada. | Despliegue frontend con una vista previa por cada cambio.     | Says what it does, not a quality                      |
| Netlify  | `tagline` | Plataforma web con workflows de deploy y edge.             | Sitios y apps web con deploy continuo y funciones en el edge. | Removes "workflows"; clearer                          |
| Netlify  | `notFor`  | Equipos que necesitan desplegar su propia imagen Docker.   | ... imagen Docker o un servidor siempre encendido.            | Was shorter than the rest; adds the second real limit |
| Railway  | `tagline` | Despliegue basado en proyectos y consumo.                  | Servicios agrupados por proyecto y pago según el consumo.     | Was too short to say what it is                       |

The other 28 texts already met the rules and were not changed.

## Checks

`packages/core-data/src/copy.test.ts` checks these rules for every platform (length,
capital letter, final period, no placeholder text, no repeated taglines, agreement with
`features`). Run it with `pnpm --filter @deploypmp/core-data test`.
