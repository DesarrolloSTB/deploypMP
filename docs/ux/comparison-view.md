# Comparison view (`/`)

Page: `apps/web/src/pages/HomePage.tsx`.
Goal: help the user understand the 8 platforms and compare them quickly.

## Desktop (1280px)

```text
+--------------------------------------------------------------------------+
| HERO                                                                     |
| (GUÍA INDEPENDIENTE - 8 PLATAFORMAS)                 +----------------+  |
| <h1> Elige dónde desplegar.                          |  orbit art     |  |
| Una comparativa clara de plataformas cloud y PaaS... |  (decorative,  |  |
| [Comparar plataformas]  [Estimar costos]             |  aria-hidden)  |  |
| 01 Explora   02 Compara   03 Estima                  +----------------+  |
+--------------------------------------------------------------------------+
| Una decisión de arquitectura, no solo un precio.   DATOS CENTRALIZADOS   |
+--------------------------------------------------------------------------+
| 01 / DIRECTORIO                                                          |
| <h2> Ocho formas de llevar tu app a producción.    Short intro text      |
|                                                                          |
| [ Buscar por nombre, uso o característica...        ]                    |
| (Todas) (Frontend) (PaaS) (Cloud) (Backend as a Service)  aria-pressed   |
| Precio máximo [Cualquiera v]  [x] Solo con Docker  [ ] Con nivel gratis  |
| [Limpiar filtros]                                         N plataformas  |
|                                                                          |
| +-------------+ +-------------+ +-------------+ +-------------+          |
| | VE (Front.) | | NE (Front.) | | RE (PaaS)   | | RA (PaaS)   |          |
| | <Vercel>    | | <Netlify>   | | <Render>    | | ...         |          |
| | tagline     | | tagline     | | tagline     | |             |          |
| | Su filosofía| | ...         | | ...         | |             |          |
| | Cuándo ...  | |             | |             | |             |          |
| | Desde 20 US$| |             | |             | |             |          |
| | <Ver precios| |             | |             | |             |          |
| |  oficiales> | |             | |             | |             |          |
| +-------------+ +-------------+ +-------------+ +-------------+          |
| ... 2 rows of 4 cards ...                                                |
+--------------------------------------------------------------------------+
| 02 / COMPARATIVA                                                         |
| <h2> Capacidades de un vistazo.                                          |
| +----------------------------------------------------------------------+ |
| | Plataforma | Categoría | Gratis | Precio base | Docker | Ideal para  | |
| |------------|-----------|--------|-------------|--------|-------------| |
| | <Vercel>   | (Frontend)| Sí     | 20 US$ / mes| No     | Aplicac...  | |
| | <Render>   | (PaaS)    | Sí     | 7 US$ / mes | Sí     | APIs, a...  | |
| | ...                                                                  | |
| +----------------------------------------------------------------------+ |
| Plataforma and Precio base headers sort the rows (aria-sort, DEP-71)     |
| * Precio de entrada orientativo en USD...                                |
+--------------------------------------------------------------------------+
```

## Mobile (360px)

```text
+------------------------------------+
| (GUÍA INDEPENDIENTE - 8 ...)       |
| <h1> Elige                         |
|      dónde                         |
|      desplegar.                    |
| Una comparativa clara...           |
| [Comparar plataformas]             |
| [Estimar costos]                   |
| (orbit art hidden)                 |
+------------------------------------+
| Una decisión de arquitectura...    |
+------------------------------------+
| 01 / DIRECTORIO                    |
| <h2> Ocho formas de llevar...      |
| [ Buscar...                      ] |
| (Todas) (Frontend) (PaaS)          |
| (Cloud) (Backend as a Service)     |   chips wrap to new lines
| +--------------------------------+ |
| | VE (Frontend)                  | |   1 card per row
| | <h3><Vercel>                   | |
| | ...                            | |
| +--------------------------------+ |
| ... 8 cards ...                    |
+------------------------------------+
| 02 / COMPARATIVA                   |
| +--------------------------------+ |
| | Plataforma | Categoría | Gra..>| |   table scrolls sideways inside
| | <Vercel>   | (Frontend)| Sí ..>| |   .table-scroll; the page itself
| +--------------------------------+ |   never scrolls sideways
| * Precio de entrada orientativo... |
+------------------------------------+
```

## Content and states

| Block | Notes |
| --- | --- |
| Hero | Only `h1` of the page; the art is decorative (`aria-hidden`) |
| Search | Filters by name, tagline, best for, philosophy, strengths and trade-offs |
| Category chips | Buttons with `aria-pressed`; "Todas" shows every platform |
| Filters in the URL (DEP-70) | `category`, `maxMonthlyUsd`, `supportsDocker`, `freeTier` are sent to `GET /api/platforms`; `q` filters in the browser; all of them are kept in the URL, e.g. `/?category=PaaS&maxMonthlyUsd=10&supportsDocker=true` |
| Sorting (DEP-71) | "Plataforma" and "Precio base" headers are buttons; first click ascending, second descending; `aria-sort` on the active header; kept in the URL as `?sort=name\|price&dir=asc\|desc` |
| Result count | "N plataformas" with `aria-live="polite"`; "Limpiar filtros" is disabled when no filter is active |
| Cards | Name is the link to `/platforms/:slug`; badge color by category (DEP-67) |
| Table | `ComparisonTable` component (DEP-69): caption, `th scope="col"`, platform name in `th scope="row"` links to `/platforms/:slug`; columns Plataforma, Categoría, Nivel gratis, Precio base, Docker, Ideal para; follows the search and category filters; empty text "No hay plataformas que coincidan con tus filtros." |
| Loading | "Cargando plataformas..." (see [states.md](states.md)) |
| Error | "No se pudieron cargar las plataformas." with "Reintentar" |
| Empty | "No hay plataformas que coincidan con tu búsqueda." |
