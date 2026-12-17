# Vercel

## Categoría

Frontend. La web es un sitio estático y la API corre como Vercel Function.

## Archivos de configuración

| Archivo                                 | Uso                                                   |
| --------------------------------------- | ----------------------------------------------------- |
| `apps/web/vercel.json`                  | Build de la web con Turbo, salida `dist`, rewrite SPA |
| `apps/api/vercel.json`                  | Build de la API, rewrite de todas las rutas a `/api`  |
| `apps/api/api/index.js`                 | Entrada de la función; reexporta `dist/vercel.js`     |
| `apps/api/src/vercel.ts`                | Handler que reutiliza una sola instancia de Fastify   |
| `apps/api/public/robots.txt`            | Salida no vacía, que Vercel exige                     |
| `.github/workflows/deploy-provider.yml` | Paso `Deploy vercel`                                  |
| `infra/vercel/README.md`                | Guía completa: proyectos, variables y pruebas         |

## Pasos de despliegue

1. Una vez: crear los proyectos `deploypmp-web` (Root Directory `apps/web`) y
   `deploypmp-api` (Root Directory `apps/api`), con Node.js 22.x y "Include files
   outside the root directory" activo.
2. Guardar en Vercel, por entorno (Preview y Production): `VITE_API_URL` en la
   web y `APP_ENV` y `CORS_ORIGIN` en la API. Tipo "Plain", no "Sensitive".
3. Guardar en los GitHub Environments el secreto `VERCEL_TOKEN` y las variables
   `VERCEL_ORG_ID`, `VERCEL_API_PROJECT_ID`, `VERCEL_WEB_PROJECT_ID`,
   `VERCEL_API_URL` y `VERCEL_WEB_URL`.
4. Fusionar en `qa` o `main`. El workflow despliega primero la API y luego la web:
   `vercel pull`, `vercel build` y `vercel deploy --prebuilt` (con `--prod` en
   `main`). En QA asigna el alias fijo con `vercel alias set`.
5. Verificar `https://deploypmp-api-qa.vercel.app/health` (QA) o
   `https://deploypmp-api.vercel.app/health` (PROD) y abrir la web.

## Rollback

- PROD: `vercel promote <url-del-despliegue-anterior> --token=$VERCEL_TOKEN`, o
  en el dashboard, Deployments, Promote to Production.
- QA: `vercel alias set <url-del-despliegue-anterior> deploypmp-web-qa.vercel.app`
  (y lo mismo con `deploypmp-api-qa.vercel.app`).

## Problemas conocidos

- `vercel build` falla en Windows con `EPERM` al crear enlaces simbólicos. En
  local usa `vercel deploy` (build remoto); en CI corre en Linux.
- Las variables de tipo "Sensitive" no las trae `vercel pull`, así que el build
  no las ve. Crea las variables con `--no-sensitive`.
- `@fastify/static` es solo ESM: si se importa al inicio, la función falla con
  `ERR_REQUIRE_ESM`. `app.ts` lo carga con `import()` solo cuando `SERVE_STATIC`
  está activo.
- La protección "Vercel Authentication" bloquea los Preview: desactívala para
  que QA sea público.
