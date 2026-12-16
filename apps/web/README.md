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

## Estructura

```text
src/
  components/   Componentes reutilizables (PlatformCard)
  lib/          Cliente API, ApiError y formateadores
  pages/        Una página por ruta
  App.tsx       Header, footer y rutas
  main.tsx      Punto de entrada con BrowserRouter
```

## Comandos

```powershell
pnpm --filter @repo/web dev
pnpm --filter @repo/web build
```
