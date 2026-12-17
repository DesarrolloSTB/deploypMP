# AWS Amplify Gen 2

## Categoría

Cloud. Amplify Hosting sirve la web y una función Lambda de Gen 2 sirve la API.

## Archivos de configuración

| Archivo                                 | Uso                                                       |
| --------------------------------------- | --------------------------------------------------------- |
| `amplify.yml`                           | Build del backend Gen 2 y de la web (`appRoot: apps/web`) |
| `apps/web/amplify/backend.ts`           | Backend Gen 2: función con Function URL                   |
| `apps/web/amplify/functions/`           | Función que importa `buildApp` de `apps/api`              |
| `infra/amplify/README.md`               | Guía de creación de la app y verificación                 |
| `.github/workflows/deploy-provider.yml` | Paso `Deploy amplify` (solo smoke tests)                  |

## Pasos de despliegue

1. Una vez: crear la app en Amplify Console conectada al repositorio, con las
   ramas `qa` y `main`, y un Service Role con permisos de Gen 2.
2. Variables de la app: `AMPLIFY_MONOREPO_APP_ROOT=apps/web` y Node.js 22.
3. Tras el primer build de cada rama, copiar la Function URL en `VITE_API_URL`
   de esa rama y relanzar el build.
4. Añadir la regla de rewrite `/<*>` a `/index.html` (200).
5. Guardar `AMPLIFY_WEB_URL` y `AMPLIFY_API_URL` en cada GitHub Environment.
6. Fusionar en `qa` o `main`: Amplify construye desde Git y el workflow solo
   corre los smoke tests.

## Rollback

En Amplify Console, la rama, Deployments, elegir un build anterior y
"Redeploy this version". El backend Gen 2 se revierte con `git revert`, porque
el redeploy solo cubre el frontend.

## Problemas conocidos

- Sin `AMPLIFY_MONOREPO_APP_ROOT`, Amplify no encuentra `amplify.yml` del
  monorepo.
- `VITE_API_URL` no existe hasta el primer despliegue: el primer build de cada
  rama sale sin API y hay que relanzarlo.
- Sin la regla de rewrite, las rutas profundas como `/estimate` dan 404.
