# Estimator view (`/estimate`)

Page: `apps/web/src/pages/EstimatePage.tsx`.
Form: `apps/web/src/components/EstimateForm.tsx` (rules in `apps/web/src/lib/estimate-form.ts`).
Goal: give the monthly cost of one platform for a given usage, split by environment.
The user fills the form and presses "Calcular estimación"; the page calls `POST /api/estimate`.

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
| Plataforma | `select`, options from `GET /api/platforms` | Required |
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
| Result | Total per month, plan base (only if more than 0) and one row per environment |
| Error | "No se pudo calcular la estimación." with "Reintentar" when it makes sense |
| Platforms error | The page shows the error state with "Reintentar" if the list cannot load |
| Planned | DEP-74 compare mode (up to 8 platforms, cheapest first); DEP-75 component tests |
