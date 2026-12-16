# Platform detail view (`/platforms/:id`)

Page: `apps/web/src/pages/PlatformDetailPage.tsx`.
Goal: explain one platform: what it is, its philosophy and when to choose it.

## Desktop (1280px)

```text
+--------------------------------------------------------------------------+
| <<- Volver a plataformas>                                                |
|                                                                          |
| +----------------------------------------------------------------------+ |
| | (Frontend)                                                           | |
| | <h1> Vercel                                                          | |
| | Tagline of the platform                                              | |
| |                                                                      | |
| | <h4> Su filosofía                                                    | |
| | Paragraph from the catalog...                                        | |
| |                                                                      | |
| | <h4> Cuándo elegirla                                                 | |
| | Paragraph from the catalog...                                        | |
| |                                                                      | |
| | Desde  20 US$  / mes - producción                                    | |
| | <Ver precios oficiales>   (opens the provider site in a new tab)     | |
| +----------------------------------------------------------------------+ |
| (planned, DEP-76/DEP-77: strengths, trade-offs and decision guide)       |
+--------------------------------------------------------------------------+
```

## Mobile (360px)

```text
+------------------------------------+
| <<- Volver a plataformas>          |
| +--------------------------------+ |
| | (Frontend)                     | |
| | <h1> Vercel                    | |
| | Tagline...                     | |
| | <h4> Su filosofía              | |
| | Paragraph...                   | |
| | <h4> Cuándo elegirla           | |
| | Paragraph...                   | |
| | Desde 20 US$ / mes - producción| |
| | <Ver precios oficiales>        | |
| +--------------------------------+ |
+------------------------------------+
```

## Content and states

| Block | Notes |
| --- | --- |
| Back link | Always visible, also during loading and error |
| Title | Platform name is the page `h1` |
| Loading | "Cargando plataforma..." |
| Error | "No se pudo mostrar la plataforma."; "Reintentar" only for network or 5xx errors (an unknown slug returns 404, no retry) |

## Not found page (`*`)

```text
+------------------------------------+
| ERROR 404                          |
| <h1> Página no encontrada.         |
| La dirección que buscas no existe  |
| o cambió de lugar.                 |
| [Volver al inicio]                 |
+------------------------------------+
```

Same layout at 1280px and 360px.
