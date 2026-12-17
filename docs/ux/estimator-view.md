# Estimator view (`/estimate`)

Page: `apps/web/src/pages/EstimatePage.tsx`.
Form: `apps/web/src/components/EstimateForm.tsx` (rules in `apps/web/src/lib/estimate-form.ts`).
Goal: give the monthly cost of one platform for a given usage, split by environment,
or compare up to 8 platforms for the same usage (DEP-74).
The user fills the form and presses "Calcular estimación" (or "Comparar costos"); the page calls
`POST /api/estimate` once per platform.

## Desktop (1280px)

```text
+----------------------------------------------------------------------------+
| 03 / ESTIMADOR                      | +----------------------------------+ |
| <h1> Un punto de partida para tu    | | ESTIMACIÓN MENSUAL          (USD)| |
|      presupuesto.                   | | <h2> Platform name               | |
|                                     | |----------------------------------| |
| Plataforma                          | | Total mensual            24 US$  | |
| [ Elige una plataforma         v ]  | |----------------------------------| |
| ! Elige una plataforma.             | | Plan base                20 US$  | |
|                                     | | QA                        2 US$  | |
| Instancias                          | | PROD                      2 US$  | |
| [ 1                              ]  | +----------------------------------+ |
| ! Debe estar entre 1 y 20.          |   aria-live="polite"                 |
|                                     |                                      |
| Ancho de banda (GB/mes) | Minutos de build / mes                         |
| [ 100                 ] | [ 300                 ]                        |
|                                     |                                      |
| Entornos (fieldset)                 |                                      |
| [x] QA   [x] PROD                   |                                      |
|                                     |                                      |
| [ Calcular estimación ]             |                                      |
+----------------------------------------------------------------------------+
  left column: form                      right column: results panel
  "!" lines only appear when the field is not valid
```

## Mobile (360px)

```text
+------------------------------------+
| 03 / ESTIMADOR                     |
| <h1> Un punto de partida para tu   |
|      presupuesto.                  |
| Plataforma                         |
| [ Elige una plataforma          v ]|
| Instancias                         |
| [ 1                              ] |
| Ancho de banda (GB / mes)          |   the 2-column row becomes
| [ 100                            ] |   1 column under 640px
| Minutos de build / mes             |
| [ 300                            ] |
| Entornos: [x] QA  [x] PROD         |
| [ Calcular estimación ]            |
+------------------------------------+
| +--------------------------------+ |   results panel moves below
| | ESTIMACIÓN MENSUAL       (USD) | |   the form
| | Total mensual         24 US$   | |
| | QA / PROD rows                 | |
| +--------------------------------+ |
+------------------------------------+
```

## Fields and validation

| Field | Input | Rule (client side) |
| --- | --- | --- |
| Modo | Two radio buttons: "Una plataforma", "Comparar plataformas" | Default "Una plataforma" |
| Plataforma (single mode) | `select`, options from `GET /api/platforms` | Required |
| Plataformas a comparar (compare mode) | `fieldset` with one checkbox per platform and a "N de 8" counter | 2 to 8 |
| Instancias | `input type="number"` | Required, whole number, 1 to 20 |
| Ancho de banda (GB / mes) | `input type="number"` | Required, number, 0 to 100000 |
| Minutos de build / mes | `input type="number"` | Required, number, 0 to 100000 |
| Entornos | `fieldset` with QA and PROD checkboxes | At least one |

- Every input has a visible `label`. The error text is a `p.field-error` under the field,
  linked with `aria-describedby`, and the field gets `aria-invalid="true"`.
- On submit with errors, nothing is sent and the focus moves to the first invalid field.
- If the API still answers 400, its message (`"instances: ..."`) is shown next to the
  matching field as "La API rechazó este valor: ...".

## Content and states

| Block | Notes |
| --- | --- |
| Empty | Text asking to fill the form and press "Calcular estimación" |
| Loading | "Calculando..." inside the panel; the button is disabled |
| Result (single) | Total per month and a table per environment: instances, bandwidth, build and total; "Plan base" row when the plan costs more than 0. Under 480px each environment is a small card |
| Result (compare) | Ordered list, cheapest first: rank, platform (link to its detail page), QA / PROD totals, monthly total and "+X" compared with the cheapest. The first item has the tag "Más barata" |
| Error | "No se pudo calcular la estimación." with "Reintentar" when it makes sense |
| Platforms error | The page shows the error state with "Reintentar" if the list cannot load |
| Tests | `EstimatePage.test.tsx`, `EstimateBreakdown.test.tsx`, `estimate-form.test.ts` and `rank.test.ts` cover submit, inline errors, API errors and compare mode (DEP-75) |

## Compare mode (1280px, right panel)

```text
+----------------------------------------+
| ESTIMACIÓN MENSUAL               (USD) |
| <h2> Comparativa de 8 plataformas      |
|----------------------------------------|
| 01  Platform A  [Más barata]  20,00 US$|
|     QA 0,00 · PROD 0,00 · Plan 20  por mes
| 02  Platform B                24,20 US$|
|     QA 2,10 · PROD 2,10        +4,20 US$
| ... up to 8 rows, cheapest first ...   |
+----------------------------------------+
```
