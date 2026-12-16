# @repo/web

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
| `estimateCost(input, signal?)` | `POST /api/estimate` | `EstimateResult` |

Los tipos vienen de `@repo/core-data`. Si la API responde con error, la función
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

## Estructura

```text
src/
  components/   Componentes reutilizables (PlatformCard, Status)
  lib/          Cliente API, ApiError, ayudas de errores y formateadores
  pages/        Una página por ruta
  App.tsx       Header, footer y rutas
  main.tsx      Punto de entrada con BrowserRouter
```

## Comandos

```powershell
pnpm --filter @repo/web dev
pnpm --filter @repo/web build
```
