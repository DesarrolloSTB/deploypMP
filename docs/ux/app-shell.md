# App shell (all views)

Component: `apps/web/src/components/Layout.tsx` (DEP-68).
Every route renders inside this shell.

## Desktop (1280px)

```text
+--------------------------------------------------------------------------+
| <Saltar al contenido>   (hidden until it receives keyboard focus)        |
+--------------------------------------------------------------------------+
| header                                                                   |
| deployMP              <Plataformas>  <Estimador>       [Estimar costos]  |
|                        ^ aria-current="page" on the active link          |
+--------------------------------------------------------------------------+
| main#contenido (tabIndex -1)                                             |
|                                                                          |
|   ... view content (one <h1> per view) ...                               |
|                                                                          |
+--------------------------------------------------------------------------+
| footer                                                                   |
| deployMP   Una guía de referencia. Los precios cambian... <Volver arriba>|
+--------------------------------------------------------------------------+
```

## Mobile (360px)

```text
+------------------------------------+
| deployMP                  [= Menú] |   menu closed
+------------------------------------+

+------------------------------------+
| deployMP                  [x Menú] |   menu open (aria-expanded="true")
+------------------------------------+
| <Plataformas>                      |   nav#menu-principal as a dropdown
| <Estimador>                        |
+------------------------------------+
| main                               |
|   ... view content ...             |
+------------------------------------+
| deployMP                           |
| Una guía de referencia...          |
| <Volver arriba>                    |
+------------------------------------+
```

## Behaviour

| Element | Rule |
| --- | --- |
| Skip link | First focusable element; visible only on focus; jumps to `#contenido` |
| Wordmark | Link to `/` with `aria-label="deployMP, inicio"` |
| Navigation | `nav aria-label="Navegación principal"`; active link is bold and has `aria-current="page"` |
| Menu button | Shown at 640px and below; `aria-expanded` and `aria-controls="menu-principal"` |
| Closing the menu | Escape (focus returns to the button), choosing a link, or any route change |
| Header CTA | "Estimar costos" link to `/estimate`; hidden at 480px and below |
| Route change | Scroll to top and move focus to `main` |
| Footer | Outside `main`; "Volver arriba" jumps to `#top` |
