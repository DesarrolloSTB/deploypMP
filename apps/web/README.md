# web

Frontend de deployMP: React 19 + Vite + TypeScript, con rutas de `react-router-dom`.

## Rutas

| Ruta | Página | Contenido |
| --- | --- | --- |
| `/` | `HomePage` | Portada, directorio de plataformas con filtros y tabla comparativa |
| `/estimate` | `EstimatePage` | Estimador de costo mensual |
| `/platforms/:id` | `PlatformDetailPage` | Detalle de una plataforma |
| `*` | `NotFoundPage` | Página 404 |

## Cliente API

Todas las llamadas a la API pasan por `src/lib/api.ts`. La URL base sale de
`VITE_API_URL` (ver `.env.development`, `.env.qa` y `.env.production`); en `src`
no hay hosts escritos a mano.

| Función | Endpoint | Devuelve |
| --- | --- | --- |
| `fetchPlatforms(signal?)` | `GET /api/platforms` | `Platform[]` |
| `fetchPlatform(slug, signal?)` | `GET /api/platforms/:slug` | `Platform` |
| `estimatePlatformCost(input, signal?)` | `POST /api/estimate` | `CostEstimate` |

Los tipos vienen de `@deploypmp/core-data`. Si la API responde con error, la función
lanza un `ApiError` (`src/lib/api-error.ts`) con el mensaje de la API y el
`status` HTTP. Si la API no responde, `status` es `0` y el mensaje es
"No se pudo conectar con la API.".

```ts
import { ApiError, fetchPlatform } from "../lib/api";

try {
  const platform = await fetchPlatform("vercel");
} catch (error) {
  if (error instanceof ApiError && error.status === 404) {
    // plataforma no encontrada
  }
}
```

## Estados de carga y error

Las páginas muestran el estado de cada petición con los componentes de
`src/components/Status.tsx` (estilos en `Status.css`):

| Componente | Cuándo se usa |
| --- | --- |
| `LoadingState` | Mientras la petición está pendiente. Spinner y texto, con `role="status"` |
| `ErrorState` | Cuando la petición falla. Título, mensaje y botón "Reintentar" opcional, con `role="alert"` |

`src/lib/errors.ts` tiene dos ayudas:

- `errorMessage(error)`: devuelve un texto legible para cualquier error.
- `canRetry(error)`: `true` si la API no respondió (`status` 0) o falló con 5xx.
  En un 404 o 400 devuelve `false`, porque reintentar no cambia el resultado.

"Reintentar" vuelve a pedir los datos sin recargar la página. El spinner no se
anima si el sistema tiene activado "reducir movimiento".

## Design tokens

Todos los colores, fuentes, tamaños, espacios, radios y sombras están en
`src/styles/tokens.css` como variables CSS. Los demás archivos CSS solo usan
`var(--...)`; no escribas colores hex fuera de `tokens.css`.

| Grupo | Ejemplos |
| --- | --- |
| Colores | `--color-bg`, `--color-surface`, `--color-text`, `--color-text-muted`, `--color-primary`, `--color-border`, `--color-error-*` |
| Categorías | `--color-cat-frontend-*`, `--color-cat-paas-*`, `--color-cat-cloud-*`, `--color-cat-baas-*` |
| Espaciado | `--space-1` (4px) a `--space-16` (64px), base 4px |
| Tipografía | `--font-sans`, `--font-display`, `--font-mono`, `--text-3xs` (11px) a `--text-4xl` (32px), `--weight-*` |
| Radios | `--radius-xs` a `--radius-xl`, `--radius-full` |
| Sombras | `--shadow-sm`, `--shadow-md`, `--shadow-hover`, `--shadow-primary`, `--shadow-primary-lg` |

Los textos cumplen contraste WCAG AA (4.5:1) sobre su fondo habitual, salvo
`--color-text-subtle`, que es solo para notas al pie y etiquetas decorativas.

`src/components/CategoryBadge.tsx` muestra cada categoría con su color:

| Categoría | Clase | Contraste |
| --- | --- | --- |
| Frontend | `badge--frontend` (azul) | 6.8:1 |
| PaaS | `badge--paas` (verde) | 5.7:1 |
| Cloud | `badge--cloud` (ámbar) | 6.1:1 |
| Backend as a Service | `badge--baas` (morado) | 6.8:1 |

## Tabla comparativa

`src/components/ComparisonTable.tsx` (estilos en `ComparisonTable.css`) muestra
las plataformas en una tabla semántica:

| Columna | Dato |
| --- | --- |
| Plataforma | Nombre, enlace a `/platforms/:slug` (`th scope="row"`) |
| Categoría | `CategoryBadge` con el color de su categoría |
| Nivel gratis | "Sí" o "No" (`features.freeTier`) |
| Precio base | `pricing.productionMonthlyUsd` en USD por mes |
| Docker | "Sí" o "No" (`features.docker`) |
| Ideal para | `bestFor` |

La tabla tiene `caption` para lectores de pantalla, se desplaza dentro de su caja
en pantallas pequeñas y se puede enfocar con el teclado para desplazarla. En la
página principal sigue la búsqueda y la categoría elegidas; si no queda ninguna
plataforma muestra "No hay plataformas que coincidan con tus filtros.".

## Filtros en la URL

Los filtros de la página principal viven en la URL, así un enlace filtrado se
puede compartir o recargar. `src/components/PlatformFilters.tsx` muestra los
controles y `src/lib/filters.ts` lee y escribe los parámetros:

| Parámetro | Control | Ejemplo |
| --- | --- | --- |
| `category` | Chips de categoría | `?category=PaaS` |
| `maxMonthlyUsd` | Select "Precio máximo" | `?maxMonthlyUsd=10` |
| `supportsDocker` | Casilla "Solo con Docker" | `?supportsDocker=true` |
| `freeTier` | Casilla "Con nivel gratis" | `?freeTier=true` |
| `q` | Buscador de texto | `?q=postgres` |

Los cuatro primeros se envían a la API (`GET /api/platforms?...`), que devuelve
la lista filtrada. La búsqueda `q` se aplica en el navegador sobre ese
resultado. Un valor no válido en la URL (por ejemplo `?category=xyz`) se ignora.
"Limpiar filtros" vuelve a `/` y un contador con `aria-live` anuncia cuántas
plataformas quedan.

## Ordenar la tabla

Los encabezados "Plataforma" y "Precio base" de la tabla comparativa son botones
que ordenan las filas (`src/lib/sort.ts`):

- Primer clic: orden ascendente. Segundo clic en la misma columna: descendente.
- El encabezado activo tiene `aria-sort="ascending"` o `"descending"`; el otro,
  `aria-sort="none"`. La flecha es decorativa (`aria-hidden`).
- El orden queda en la URL como `?sort=name|price&dir=asc|desc` y se combina con
  los filtros, por ejemplo `/?category=PaaS&sort=price&dir=asc`.
- Si dos plataformas tienen el mismo precio, se ordenan por nombre.
- Sin `sort` en la URL se mantiene el orden que devuelve la API. Un valor no
  válido se ignora. "Limpiar filtros" no borra el orden.

## Formulario del estimador

La página `/estimate` usa `src/components/EstimateForm.tsx`. Las reglas y los
textos de error están en `src/lib/estimate-form.ts`.

| Campo | Regla |
| --- | --- |
| Plataforma | Obligatoria (lista de `GET /api/platforms`) |
| Instancias | Número entero de 1 a 20 |
| Ancho de banda (GB / mes) | Número de 0 a 100000 |
| Minutos de build / mes | Número de 0 a 100000 |
| Entornos | Al menos uno: QA o PROD |

- Cada campo tiene su `label`. Si no es válido, lleva `aria-invalid="true"` y el
  mensaje aparece debajo, unido con `aria-describedby`.
- Al pulsar "Calcular estimación" con errores no se llama a la API y el foco va
  al primer campo con error.
- Si todo es válido se llama a `POST /api/estimate` (`estimatePlatformCost` en
  `src/lib/api.ts`). El resultado se explica en "Resultados y modo comparar".
- Si la API responde 400, el mensaje se muestra junto al campo que corresponde.

## Resultados y modo comparar

El estimador tiene dos modos (radio "Modo"):

| Modo | Qué muestra |
| --- | --- |
| Una plataforma | Total mensual y una tabla por entorno (QA, PROD) con el costo de instancias, ancho de banda, build y total. Si la plataforma cobra un plan, aparece la fila "Plan base". Componente `src/components/EstimateBreakdown.tsx` |
| Comparar plataformas | Casillas con las plataformas (mínimo 2, máximo 8). Se hace un `POST /api/estimate` por plataforma, en paralelo, y la lista sale ordenada de la más barata a la más cara, con la diferencia frente a la primera. Componente `src/components/CompareResults.tsx` |

- El orden está en `src/lib/rank.ts` (`rankEstimates`): por total mensual y, si hay empate, por nombre.
- Los montos del estimador usan 2 decimales (`formatUsd(valor, 2)`), así las filas suman el total.
- Por debajo de 480px la tabla del desglose se muestra como tarjetas, una por entorno, sin scroll horizontal.

## Detalle de plataforma

`/platforms/:id` (`src/pages/PlatformDetailPage.tsx`, estilos en
`PlatformDetailPage.css`) carga `GET /api/platforms/:id` y muestra todo lo que
trae el catálogo de `@deploypmp/core-data`, sin textos de relleno:

| Bloque | Campo del catálogo |
| --- | --- |
| Categoría y nombre | `category` (badge), `name` (`h1`) |
| Qué es / Cómo funciona | `whatIs` / `howItWorks` |
| Su filosofía | `philosophy` |
| Cuándo elegirla / Cuándo no elegirla | `bestFor` / `notFor` |
| Cómo se sube una app | `deploySteps` |
| Reglas que debes conocer | `rules` |
| Fortalezas / Compromisos | `strengths` / `tradeoffs` |
| Precios | `pricing`: Hobby, Producción, modelo, cómputo, ancho de banda y minutos incluidos con su precio extra, `caveat` |
| Fuente | `pricing.officialUrl` (se abre en otra pestaña) y la fecha `pricing.checkedAt` |
| Frente a las demás | `ComparisonTable` con todas las plataformas y la actual resaltada |

- Si la API responde 404 (por ejemplo `/platforms/unknown`), se muestra la
  página "Plataforma no encontrada." con un enlace a todas las plataformas.
- Si la API falla (sin conexión o 5xx), aparece el error con "Reintentar".
- Cada bloque es una `section` con su `h2`, así el lector de pantalla puede
  saltar entre ellos.

## Guía de decisión

La página principal tiene la sección "Guía de decisión"
(`src/components/DecisionGuide.tsx`) antes del directorio de plataformas. Tres
preguntas de sí o no recomiendan un tipo de plataforma:

| Respuestas | Recomendación |
| --- | --- |
| Solo SPA estática, sin base de datos, sin Docker | Jamstack (`Frontend`) |
| Solo SPA estática, con base de datos, sin Docker | BaaS (`Backend as a Service`) |
| Con servidor propio o con imagen Docker | PaaS |

- Las preguntas, las ayudas y los textos de la recomendación vienen de
  `@deploypmp/core-data/guide` (`packages/core-data/src/guide.ts`); la web no
  tiene su propia copia.
- "Ver plataformas ..." aplica el filtro `?category=` de la URL y baja a la lista.
- El resultado se anuncia con `aria-live`. Wireframe en `docs/ux/decision-guide.md`.

## Tests

Los tests usan Vitest con `jsdom` y Testing Library (`vitest.config.ts`,
preparación en `src/test/setup.ts`, datos de prueba en `src/test/platforms.ts`):

| Archivo | Qué prueba |
| --- | --- |
| `src/lib/sort.test.ts` | Orden por nombre y precio en los dos sentidos, empates, `aria-sort`, lectura de la URL |
| `src/lib/filters.test.ts` | Lectura y escritura de filtros en la URL, query de la API, valores no válidos, búsqueda |
| `src/components/ComparisonTable.test.tsx` | Tabla semántica, columnas, enlaces, mensaje vacío, ordenar con clic y teclado |
| `src/pages/HomePage.test.tsx` | Filtros desde la URL, llamada a la API con el query string, búsqueda, "Limpiar filtros" |
| `src/lib/rank.test.ts` | Orden de la comparativa del estimador, diferencia con la más barata, empates |
| `src/lib/estimate-form.test.ts` | Reglas del formulario del estimador (campos obligatorios, límites, entero, entornos, 2 a 8 plataformas), cuerpos de `POST /api/estimate`, errores 400 por campo |
| `src/components/EstimateBreakdown.test.tsx` | Tabla del desglose: columnas, una fila por entorno, fila "Plan base" y total |
| `src/pages/EstimatePage.test.tsx` | Campos con label, errores en línea sin llamar a la API, envío con total y desglose, error 400 junto al campo, error 500 con "Reintentar", modo comparar ordenado de la más barata a la más cara |
| `src/pages/PlatformDetailPage.test.tsx` | Detalle con filosofía, cuándo elegirla y cuándo no, fuente de precios; 404 muestra "Plataforma no encontrada."; error 500 con "Reintentar"; textos de uso incluido |
| `src/components/DecisionGuide.test.tsx` | Las 3 preguntas, recomendación según las respuestas, botón que filtra la categoría, "Empezar de nuevo" |

La página principal y el estimador se prueban con una API falsa (`fetch`
simulado; la del estimador está en `src/test/estimates.ts`), así que no hace
falta tener la API en marcha.

```powershell
pnpm --filter web test
```

## Layout y accesibilidad

`src/components/Layout.tsx` es el marco común de todas las páginas (estilos en
`Layout.css`). `App.tsx` solo pone las rutas dentro de `<Layout>`.

| Parte | Detalle |
| --- | --- |
| Skip link | "Saltar al contenido": aparece al pulsar Tab y lleva a `<main id="contenido">` |
| `<header>` | Logo, navegación principal y botón "Estimar costos" |
| `<nav aria-label="Navegación principal">` | El enlace de la página actual lleva `aria-current="page"` |
| Menú móvil | Hasta 640px el nav se abre con el botón "Menú" (`aria-expanded`, `aria-controls`). Se cierra con Escape, al elegir una página o al cambiar de ruta |
| `<main>` | Solo el contenido de la página. Al cambiar de ruta recibe el foco para que el lector de pantalla anuncie la página nueva |
| `<footer>` | Fuera de `<main>` |
| Foco | `:focus-visible` global con `--color-focus` en `index.css` |

Cada página tiene un solo `h1`. La página no debe tener scroll horizontal a
360px ni a 1280px; la tabla comparativa se desplaza dentro de su caja. Por debajo
de 480px el botón "Estimar costos" se oculta, porque "Estimador" ya está en el menú.

## Wireframes

Los wireframes de las tres vistas principales (comparativa, estimador y
detalle de plataforma), del layout y de los estados de carga y error están en
[`docs/ux/`](../../docs/ux/README.md), a 1280px y 360px.

## Estructura

```text
src/
  components/   Layout y componentes reutilizables (PlatformCard, PlatformFilters, ComparisonTable, EstimateForm, EstimateBreakdown, CompareResults, Status, CategoryBadge)
  lib/          Cliente API, ApiError, filtros y orden de la URL, reglas y ranking del estimador, ayudas de errores y formateadores
  pages/        Una página por ruta
  styles/       Design tokens (tokens.css)
  test/         Preparación de Vitest y datos de prueba
  App.tsx       Rutas dentro de Layout
  main.tsx      Punto de entrada con BrowserRouter
```

## Comandos

```powershell
pnpm --filter web dev
pnpm --filter web build
pnpm --filter web test
```
