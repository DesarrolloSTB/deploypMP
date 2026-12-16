# Estimator view (`/estimate`)

Page: `apps/web/src/pages/EstimatePage.tsx`.
Goal: give a first monthly cost for each platform from 3 simple inputs.
The estimate updates every time an input changes (no submit button).

## Desktop (1280px)

```text
+----------------------------------------------------------------------------+
| 03 / ESTIMADOR                      | +----------------------------------+ |
| <h1> Un punto de partida para tu    | | ESTIMACIÓN MENSUAL          (USD)| |
|      presupuesto.                   | | <h3> Comparativa de planes       | |
| Compara planes de entrada según...  | |----------------------------------| |
|                                     | | 01  Platform A            5 US$  | |
| Tipo de plan (role="group")         | | 02  Platform B            7 US$  | |
| +---------------+ +---------------+ | | 03  Platform C           15 US$  | |
| | Hobby         | | Producción    | | | ... 8 rows, cheapest first ...   | |
| | Prototipos y  | | Planes de     | | |----------------------------------| |
| | aprendizaje   | | entrada pago  | | | Assumptions text (from the API)  | |
| +---------------+ +---------------+ | +----------------------------------+ |
|   aria-pressed on the selected one  |                                      |
|                                     |                                      |
| Proyectos                       1   |                                      |
| [o==================]  1 - 20       |                                      |
| Entornos por proyecto           1   |                                      |
| [o======]              1 - 3        |                                      |
| Por ejemplo: desarrollo, QA y prod. |                                      |
+----------------------------------------------------------------------------+
  left column: inputs                    right column: results panel
```

## Mobile (360px)

```text
+------------------------------------+
| 03 / ESTIMADOR                     |
| <h1> Un punto de partida para tu   |
|      presupuesto.                  |
| Compara planes de entrada...       |
| +--------------+ +---------------+ |
| | Hobby        | | Producción    | |
| +--------------+ +---------------+ |
| Proyectos                       1  |
| [o=======================]         |
| Entornos por proyecto           1  |
| [o=======================]         |
+------------------------------------+
| +--------------------------------+ |   results panel moves below
| | ESTIMACIÓN MENSUAL       (USD) | |   the inputs (1 column)
| | 01  Platform A          5 US$  | |
| | 02  Platform B          7 US$  | |
| | ...                            | |
| | Assumptions                    | |
| +--------------------------------+ |
+------------------------------------+
```

## Content and states

| Block | Notes |
| --- | --- |
| Plan type | Two toggle buttons, `aria-pressed`; default "Producción" |
| Sliders | Native `input type="range"`; current value shown in `output` |
| Results | Ordered list (`ol`), cheapest first, values in USD per month |
| Loading | "Calculando..." inside the panel |
| Error | "No se pudo calcular la estimación." with "Reintentar" |
| Planned | DEP-73 form validation; DEP-74 cost breakdown and compare mode |
