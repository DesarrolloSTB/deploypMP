# UX wireframes

Low-fidelity wireframes for the deployMP web app (`apps/web`). They describe the
layout of each view, the order of its blocks and how it changes on small screens.
They are not pixel-perfect designs: colors, font sizes and spacing come from the
design tokens in `apps/web/src/styles/tokens.css` (DEP-67).

The wireframes follow the app as it is today. Blocks that later tasks will add
are marked `(planned, DEP-n)`.

## Files

| File | View | Route |
| --- | --- | --- |
| [app-shell.md](app-shell.md) | Header, navigation, main and footer shared by all views | all |
| [comparison-view.md](comparison-view.md) | Platform directory and comparison table | `/` |
| [decision-guide.md](decision-guide.md) | Three-question decision guide | `/` |
| [estimator-view.md](estimator-view.md) | Monthly cost estimator | `/estimate` |
| [platform-detail-view.md](platform-detail-view.md) | One platform, plus the 404 page | `/platforms/:id`, `*` |
| [states.md](states.md) | Loading, error and empty states | all |

## Breakpoints

Each view is drawn at two widths. The CSS also has steps in between.

| Width | Name | What changes |
| --- | --- | --- |
| 1280px | Desktop | Full header nav, 4-column platform grid, estimator in 2 columns |
| 1200px and below | - | Smaller side padding |
| 900px and below | Tablet | 2-column platform grid |
| 640px and below | Mobile | "Menú" button, 1-column grid, estimator in 1 column |
| 480px and below | Small mobile | "Estimar costos" header button hidden |
| 360px | Smallest target | No horizontal page scroll; the table scrolls inside `.table-scroll` |

## Legend

```text
+-----+     box, card or section border
[Text]      button or button-like link
<Text>      text link
(Text)      badge or chip
[ ... v]    select or dropdown
[====o---]  range slider
<h1> ...    heading level of the text
...         repeated items
```

## Accessibility rules for every view

- One `h1` per page.
- Landmarks: `header`, `nav`, `main`, `footer`; the skip link jumps to `main`.
- Every interactive element shows the global `:focus-visible` outline.
- Status messages use `role="status"` (loading) or `role="alert"` (error).
- No horizontal page scroll at 360px and 1280px.
