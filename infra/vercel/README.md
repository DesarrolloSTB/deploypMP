# Vercel — Guía de despliegue (QA y PROD)

Categoría: Jamstack. La web es estática y la API de Fastify corre como una Vercel Function.
El despliegue lo hace GitHub Actions con la CLI de Vercel y un token, sin conectar el
repositorio a Vercel.

| Entorno | Rama   | Web                                   | API                                          |
| ------- | ------ | ------------------------------------- | -------------------------------------------- |
| QA      | `test` | `https://deploypmp-web-qa.vercel.app` | `https://deploypmp-api-qa.vercel.app/health` |
| PROD    | `main` | `https://deploypmp-web.vercel.app`    | `https://deploypmp-api.vercel.app/health`    |

QA es un despliegue Preview con un alias fijo. PROD es el despliegue Production del proyecto.

## 1. Proyecto web (DEP-101)

Archivo: `apps/web/vercel.json`.

- Preset `vite`. Root Directory del proyecto: `apps/web`.
- Instala desde la raíz del monorepo (`pnpm install --frozen-lockfile`) y construye con
  `pnpm turbo run build --filter=web`, que compila antes `@deploypmp/core-data`.
- Salida: `apps/web/dist`.
- Fallback de SPA: toda ruta que no es un archivo va a `/index.html`. Así
  `/platforms/vercel` o `/estimate` devuelven 200 al recargar la página.

## 2. API como Vercel Function (DEP-102)

Archivos: `apps/api/vercel.json`, `apps/api/api/index.js`, `apps/api/src/vercel.ts`.

- `src/vercel.ts` crea la app con el mismo `buildApp()` del servidor local, una sola vez por
  instancia, y le pasa cada request de Node al servidor de Fastify.
- `api/index.js` es la función que ve Vercel. Reexporta el handler compilado en `dist/`.
- `vercel.json` manda todas las rutas a `/api`, así `/health` y `/api/*` llegan a Fastify.
  Root Directory del proyecto: `apps/api`.
- `public/robots.txt` es la única salida estática: Vercel exige una carpeta de salida y la
  API no debe indexarse.
- `src/vercel.test.ts` prueba `/health`, `/api/platforms`, `POST /api/estimate` y el 404
  pasando por el handler.

## 3. Variables y alias de QA (DEP-103)

Variables en Vercel (Settings, Environment Variables), con un valor para **Preview** (QA) y
otro para **Production** (PROD):

| Proyecto        | Variable       | Preview (QA)                          | Production (PROD)                  |
| --------------- | -------------- | ------------------------------------- | ---------------------------------- |
| `deploypmp-web` | `VITE_API_URL` | `https://deploypmp-api-qa.vercel.app` | `https://deploypmp-api.vercel.app` |
| `deploypmp-api` | `APP_ENV`      | `qa`                                  | `prod`                             |
| `deploypmp-api` | `CORS_ORIGIN`  | `https://deploypmp-web-qa.vercel.app` | `https://deploypmp-web.vercel.app` |

- `VITE_API_URL` se incrusta en el build: `vercel pull` la trae del entorno correcto antes de
  `vercel build`.
- `NODE_ENV=production` lo pone Vercel. `PORT` y `HOST` no se usan: la función no llama a
  `listen()`.
- Alias de QA: cada despliegue Preview recibe una URL nueva, y el CI la apunta a
  `deploypmp-api-qa.vercel.app` y `deploypmp-web-qa.vercel.app` con `vercel alias set`.
  La URL de QA no cambia entre despliegues.

## 4. Despliegue desde CI (DEP-104)

Paso `Deploy vercel` en `.github/workflows/deploy-provider.yml`. Para cada proyecto (primero
la API, después la web):

```bash
vercel pull --yes --environment=preview   # production en main
vercel build                              # --prod en main
vercel deploy --prebuilt                  # --prod en main
vercel alias set <url> deploypmp-<api|web>-qa.vercel.app   # solo en QA
```

Después corren los smoke tests comunes: `curl $VERCEL_API_URL/health` y `curl $VERCEL_WEB_URL`.

GitHub Environments `qa` y `production`:

| Tipo     | Nombre                  | Valor                                                      |
| -------- | ----------------------- | ---------------------------------------------------------- |
| Secreto  | `VERCEL_TOKEN`          | Token de Vercel (Account Settings, Tokens)                 |
| Variable | `VERCEL_ORG_ID`         | Team ID (Settings de la cuenta o `.vercel/project.json`)   |
| Variable | `VERCEL_API_PROJECT_ID` | Project ID de `deploypmp-api`                              |
| Variable | `VERCEL_WEB_PROJECT_ID` | Project ID de `deploypmp-web`                              |
| Variable | `VERCEL_API_URL`        | URL de la API del entorno (tabla de arriba, sin `/health`) |
| Variable | `VERCEL_WEB_URL`        | URL de la web del entorno                                  |

## 5. Crear los proyectos (una vez)

Sin conectar el repositorio, desde la raíz del monorepo:

```bash
npx vercel login
npx vercel link --yes --project deploypmp-web
npx vercel link --yes --project deploypmp-api
```

En cada proyecto: Settings, Build and Deployment, Root Directory (`apps/web` o `apps/api`) y
Node.js 22.x. `vercel link` crea `.vercel/project.json` con `orgId` y `projectId`; la carpeta
`.vercel` está en `.gitignore`.

## 6. Probar en local

```bash
pnpm --filter api test        # incluye src/vercel.test.ts
pnpm --filter api build
vercel build                  # con el proyecto enlazado: genera .vercel/output
```

## Rollback

`vercel promote <url-de-un-despliegue-anterior> --token=$VERCEL_TOKEN` o, en el dashboard,
Deployments, Promote to Production.
