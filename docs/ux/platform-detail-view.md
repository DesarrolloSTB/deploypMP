# Platform detail view (`/platforms/:id`)

Page: `apps/web/src/pages/PlatformDetailPage.tsx` (styles in `PlatformDetailPage.css`).
Goal: explain one platform: what it is, its philosophy, when to choose it and when not,
its rules, prices and where the prices come from (DEP-76).
Data: `GET /api/platforms/:id`. All copy comes from `@deploypmp/core-data`.

## Desktop (1280px)

```text
+--------------------------------------------------------------------------+
| <<- Volver a plataformas>                                                |
| +----------------------------------------------------------------------+ |
| | (PaaS)                                                               | |
| | <h1> Render                                                          | |
| |                                                                      | |
| | <h2> Qué es                                                          | |
| | whatIs                                                               | |
| |                                                                      | |
| | <h2> Cómo funciona                                                   | |
| | howItWorks                                                           | |
| |                                                                      | |
| | <h2> Su filosofía                                                    | |
| | philosophy                                                           | |
| |                                                                      | |
| | +-----------------------------+ +----------------------------------+ | |
| | | <h2> Cuándo elegirla        | | <h2> Cuándo no elegirla          | | |
| | | bestFor (green)             | | notFor (red)                     | | |
| | +-----------------------------+ +----------------------------------+ | |
| |                                                                      | |
| | <h2> Cómo se sube una app                                            | |
| | 1. deploySteps[]                                                     | |
| |                                                                      | |
| | <h2> Reglas que debes conocer                                        | |
| | - rules[]                                                            | |
| |                                                                      | |
| | <h2> Fortalezas               <h2> Compromisos                       | |
| | - strengths[]                 - tradeoffs[]                          | |
| |----------------------------------------------------------------------| |
| | <h2> Precios                                                         | |
| | Hobby 0 US$ / mes      Producción 7 US$ / mes                        | |
| | Modelo            pricing.model                                      | |
| | Cómputo           usage.compute                                      | |
| | Ancho de banda    5 GB incluidos, luego 0,15 US$ por GB              | |
| | Minutos de build  500 minutos incluidos, luego 0,005 US$ por minuto  | |
| | Ten en cuenta     pricing.caveat                                     | |
| | Fuente: <Ver precios oficiales>  Revisado el 16 dic 2026             | |
| |                                                                      | |
| | [Estimar costos]                                                     | |
| +----------------------------------------------------------------------+ |
+--------------------------------------------------------------------------+
```

## Mobile (360px)

```text
+------------------------------------+
| <<- Volver a plataformas>          |
| +--------------------------------+ |
| | (PaaS)                         | |
| | <h1> Render                    | |
| | Qué es, Cómo funciona          | |
| | Su filosofía                   | |
| | [Cuándo elegirla]              | |   the two-column blocks
| | [Cuándo no elegirla]           | |   become one column
| | Cómo se sube una app           | |   under 640px
| | Reglas, Fortalezas, Compromisos| |
| | Precios (label above value)    | |
| | [Estimar costos]               | |
| +--------------------------------+ |
+------------------------------------+
```

## Content and states

| Block | Notes |
| --- | --- |
| Back link | Always visible, also during loading and error |
| Title | Platform name is the page `h1`; each block is a `section` with an `h2` |
| Source link | Opens the provider page in a new tab; screen readers hear "(se abre en una pestaña nueva)" |
| Comparison | "Frente a las demás", under the card: the table of the home page with every platform and the current row highlighted |
| Loading | "Cargando plataforma..." |
| Error | "No se pudo mostrar la plataforma." with "Reintentar" for network or 5xx errors |
| Unknown platform | The API answers 404 and the page shows "Plataforma no encontrada." (below) |

## Not found page

Used for unknown routes (`*`) and for unknown platforms.

```text
+------------------------------------+
| ERROR 404                          |
| <h1> Página no encontrada.         |   unknown platform:
| La dirección que buscas no existe  |   "Plataforma no encontrada."
| o cambió de lugar.                 |   No existe una plataforma con el
| [Volver al inicio]                 |   identificador "x".
+------------------------------------+   [Ver todas las plataformas]
```

Same layout at 1280px and 360px.
