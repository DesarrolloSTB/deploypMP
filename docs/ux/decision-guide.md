# Decision guide (`/`, section "Guía de decisión")

Component: `apps/web/src/components/DecisionGuide.tsx` (styles in `DecisionGuide.css`).
Copy and logic: `packages/core-data/src/guide.ts` (`GUIDE_QUESTIONS`, `recommendCategory`).
Goal: recommend a deployment model from 3 yes/no questions (DEP-77).

## Desktop (1280px)

```text
+--------------------------------------------------------------------------+
| GUÍA DE DECISIÓN                              Tres preguntas para saber  |
| <h2> ¿Qué tipo de plataforma necesitas?       si tu app encaja mejor...  |
|                                                                          |
| +------------------------------------+  +------------------------------+ |
| | 01 ¿Tu app es solo un frontend     |  | RECOMENDACIÓN                | |
| |    estático (SPA)?                 |  | <h3> BaaS                    | |
| | hint                               |  | summary                      | |
| | (o) Sí   ( ) No                    |  | [Ver plataformas ...]        | |
| +------------------------------------+  | [Empezar de nuevo]           | |
| | 02 ¿Necesitas una base de datos    |  | También encaja: Cloud.       | |
| |    gestionada?  (o) Sí  ( ) No     |  +------------------------------+ |
| +------------------------------------+    aria-live="polite"             |
| | 03 ¿Necesitas desplegar tu propia  |    before 3 answers: "N DE 3      |
| |    imagen Docker? ( ) Sí  (o) No   |    RESPONDIDAS"                   |
| +------------------------------------+                                   |
+--------------------------------------------------------------------------+
```

At 900px and below the result panel goes under the questions (one column).

## Rules

| Static SPA | Managed DB | Own Docker image | Recommendation | Table filter           |
| ---------- | ---------- | ---------------- | -------------- | ---------------------- |
| Yes        | No         | No               | Jamstack       | `Frontend`             |
| Yes        | Yes        | No               | BaaS           | `Backend as a Service` |
| Yes        | any        | Yes              | PaaS           | `PaaS`                 |
| No         | any        | any              | PaaS           | `PaaS`                 |

"Ver plataformas ..." sets `?category=` in the URL (same filter as DEP-70), keeps the
sort and scrolls to the platform list.

## Accessibility

- Each question is a `fieldset` with its `legend`; the hint is linked with `aria-describedby`.
- Native radio buttons, so arrows and Tab work as usual; the focus ring is on the option.
- The result is announced with `aria-live="polite"`.
