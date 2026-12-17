# Estrategia de Variables de Entorno (QA y PROD)

Este documento define las variables de entorno de build y runtime para `apps/web` y `apps/api` en todos los proveedores evaluados.

## Principios generales

- **Identidad de entorno**: `NODE_ENV=production` se usa en **todos** los despliegues (QA y PROD); `NODE_ENV=development` es solo para desarrollo local. La distinción entre QA y PROD proviene de la rama (`qa` vs `main`) y del **GitHub Environment** (`qa` vs `production`), nunca de `NODE_ENV`.
- **Variables de build (`apps/web`)**: `VITE_API_URL` se incrusta en tiempo de compilación por Vite. QA apunta a la API QA y PROD a la API PROD. No almacenar secretos en variables `VITE_*`.
- **Variables de runtime (`apps/api`)**:
  - `APP_ENV`: `qa` o `prod` según el despliegue (`local` por defecto). `/health` lo devuelve para comprobar qué entorno respondió.
  - `HOST`: `0.0.0.0` en todos los entornos desplegados y en local.
  - `PORT`: nunca se fija en archivos de despliegue; lo inyecta el proveedor (Render, Railway, Heroku, DigitalOcean). Por defecto `3000` en local.
  - `CORS_ORIGIN`: lista separada por comas con los orígenes permitidos del frontend correspondiente (QA o PROD).

## Matriz Variable × Proveedor × Entorno

### Frontend (`apps/web` — build-time)

| Proveedor                 | Rol                                        | Variable       | QA (`qa`)                                    | PROD (`main`)                             |
| ------------------------- | ------------------------------------------ | -------------- | -------------------------------------------- | ----------------------------------------- |
| Vercel                    | Web                                        | `VITE_API_URL` | `https://deploypmp-api-qa.vercel.app`        | `https://deploypmp-api.vercel.app`        |
| Netlify                   | Web                                        | `VITE_API_URL` | Vacía: misma URL que la API                  | Vacía: misma URL que la API               |
| AWS Amplify Gen 2         | Web                                        | `VITE_API_URL` | `https://api-qa.<provider>.example.com`      | `https://api.<provider>.example.com`      |
| Render                    | Web (Static)                               | `VITE_API_URL` | `https://deploypmp-api-qa.onrender.com`      | `https://deploypmp-api-prod.onrender.com` |
| Railway                   | Web                                        | `VITE_API_URL` | `https://deploymp-api-qa.up.railway.app`     | `https://deploymp-api.up.railway.app`     |
| DigitalOcean App Platform | Web                                        | `VITE_API_URL` | `https://deploymp-api-qa.ondigitalocean.app` | `https://deploymp-api.ondigitalocean.app` |
| Heroku                    | Web (la sirve la API)                      | `VITE_API_URL` | Vacía: misma URL que la API                  | Vacía: misma URL que la API               |
| Supabase                  | BaaS (Auth/DB/Edge, no hospeda `apps/web`) | `VITE_API_URL` | N/A                                          | N/A                                       |

### Backend (`apps/api` — runtime)

| Proveedor                 | Rol                                  | Variable                                     | QA (`qa`)                                | PROD (`main`)                             |
| ------------------------- | ------------------------------------ | -------------------------------------------- | ---------------------------------------- | ----------------------------------------- |
| Render                    | API                                  | `NODE_ENV`                                   | `production`                             | `production`                              |
| Render                    | API                                  | `HOST`                                       | `0.0.0.0`                                | `0.0.0.0`                                 |
| Render                    | API                                  | `PORT`                                       | Inyectado por Render                     | Inyectado por Render                      |
| Render                    | API                                  | `CORS_ORIGIN`                                | `https://deploypmp-web-qa.onrender.com`  | `https://deploypmp-web-prod.onrender.com` |
| Railway                   | API                                  | `NODE_ENV`                                   | `production`                             | `production`                              |
| Railway                   | API                                  | `HOST`                                       | `0.0.0.0`                                | `0.0.0.0`                                 |
| Railway                   | API                                  | `PORT`                                       | Inyectado por Railway                    | Inyectado por Railway                     |
| Railway                   | API                                  | `CORS_ORIGIN`                                | `https://deploymp-qa.up.railway.app`     | `https://deploymp.up.railway.app`         |
| Heroku                    | API                                  | `NODE_ENV`                                   | `production`                             | `production`                              |
| Heroku                    | API                                  | `HOST`                                       | `0.0.0.0`                                | `0.0.0.0`                                 |
| Heroku                    | API                                  | `PORT`                                       | Inyectado por Heroku                     | Inyectado por Heroku                      |
| Heroku                    | API                                  | `SERVE_STATIC`                               | `true`: la API entrega también la web    | `true`: la API entrega también la web     |
| DigitalOcean App Platform | API                                  | `NODE_ENV`                                   | `production`                             | `production`                              |
| DigitalOcean App Platform | API                                  | `HOST`                                       | `0.0.0.0`                                | `0.0.0.0`                                 |
| DigitalOcean App Platform | API                                  | `PORT`                                       | Inyectado por DigitalOcean               | Inyectado por DigitalOcean                |
| DigitalOcean App Platform | API                                  | `CORS_ORIGIN`                                | `https://deploymp-qa.ondigitalocean.app` | `https://deploymp.ondigitalocean.app`     |
| Vercel                    | API (Vercel Function)                | `APP_ENV`                                    | `qa`                                     | `prod`                                    |
| Vercel                    | API (Vercel Function)                | `CORS_ORIGIN`                                | `https://deploypmp-web-qa.vercel.app`    | `https://deploypmp-web.vercel.app`        |
| Netlify                   | API (función de Netlify)             | `APP_ENV`                                    | `qa`                                     | `prod`                                    |
| AWS Amplify Gen 2         | Web (no hospeda `apps/api`)          | `NODE_ENV` / `PORT` / `HOST` / `CORS_ORIGIN` | N/A                                      | N/A                                       |
| Supabase                  | BaaS (no hospeda `apps/api` Fastify) | `NODE_ENV` / `PORT` / `HOST` / `CORS_ORIGIN` | N/A                                      | N/A                                       |

## Variables para GitHub Environments (`qa` y `production`) (DEP-90)

Los workflows de despliegue leen las URLs de cada proveedor desde **GitHub Environments** (`qa` para la rama `qa`, `production` para la rama `main`). La carga real de estas variables en Settings → Environments del repositorio la realiza el equipo/usuario antes de activar los despliegues.

| Variable                   | Entorno `qa`                                    | Entorno `production`                              | Uso                                                 |
| -------------------------- | ----------------------------------------------- | ------------------------------------------------- | --------------------------------------------------- |
| `VERCEL_WEB_URL`           | `https://deploypmp-web-qa.vercel.app`           | `https://deploypmp-web.vercel.app`                | Alias de QA, `CORS_ORIGIN` y smoke tests            |
| `NETLIFY_WEB_URL`          | `https://qa--<sitio>.netlify.app`               | `https://<sitio>.netlify.app`                     | Smoke tests                                         |
| `AMPLIFY_WEB_URL`          | URL pública QA en Amplify                       | URL pública PROD en Amplify                       | Origen permitido en `CORS_ORIGIN` y smoke tests     |
| `RENDER_API_URL`           | URL API QA en Render                            | URL API PROD en Render                            | `VITE_API_URL` en build del frontend y healthchecks |
| `RENDER_WEB_URL`           | URL Web QA en Render                            | URL Web PROD en Render                            | `CORS_ORIGIN` en Render y smoke tests               |
| `RAILWAY_API_URL`          | URL API QA en Railway                           | URL API PROD en Railway                           | `VITE_API_URL` en build del frontend y healthchecks |
| `RAILWAY_WEB_URL`          | URL Web QA en Railway                           | URL Web PROD en Railway                           | `CORS_ORIGIN` en Railway y smoke tests              |
| `HEROKU_API_URL`           | URL API QA en Heroku                            | URL API PROD en Heroku                            | `VITE_API_URL` en build del frontend y healthchecks |
| `HEROKU_WEB_URL`           | URL Web QA en Heroku                            | URL Web PROD en Heroku                            | `CORS_ORIGIN` en Heroku y smoke tests               |
| `HEROKU_APP`               | Nombre de la app QA                             | Nombre de la app PROD                             | Destino del `git push`                              |
| `DIGITALOCEAN_API_URL`     | URL API QA en DigitalOcean                      | URL API PROD en DigitalOcean                      | `VITE_API_URL` en build del frontend y healthchecks |
| `DIGITALOCEAN_WEB_URL`     | URL Web QA en DigitalOcean                      | URL Web PROD en DigitalOcean                      | `CORS_ORIGIN` en DigitalOcean y smoke tests         |
| `SUPABASE_API_URL`         | `https://<ref-qa>.supabase.co/functions/v1/api` | `https://<ref-prod>.supabase.co/functions/v1/api` | Build del frontend y smoke tests                    |
| `SUPABASE_WEB_URL`         | URL en Netlify de la web QA                     | URL en Netlify de la web PROD                     | `CORS_ORIGIN` de la función y smoke tests           |
| `SUPABASE_PROJECT_REF`     | Referencia del proyecto QA                      | Referencia del proyecto PROD                      | Despliegue de la función                            |
| `SUPABASE_NETLIFY_SITE_ID` | Sitio de Netlify QA                             | Sitio de Netlify PROD                             | Despliegue de la web                                |
| `VERCEL_API_URL`           | `https://deploypmp-api-qa.vercel.app`           | `https://deploypmp-api.vercel.app`                | Alias de QA y smoke tests                           |
| `VERCEL_ORG_ID`            | Team ID de Vercel                               | Team ID de Vercel                                 | Despliegue con la CLI                               |
| `VERCEL_API_PROJECT_ID`    | Proyecto `deploypmp-api`                        | Proyecto `deploypmp-api`                          | Despliegue de la API                                |
| `VERCEL_WEB_PROJECT_ID`    | Proyecto `deploypmp-web`                        | Proyecto `deploypmp-web`                          | Despliegue de la web                                |
| `NETLIFY_API_URL`          | Igual que `NETLIFY_WEB_URL`                     | Igual que `NETLIFY_WEB_URL`                       | Smoke tests                                         |
| `NETLIFY_SITE_ID`          | El mismo sitio que PROD                         | Sitio de Netlify                                  | Despliegue de la web y la función                   |

Secreto de Heroku en cada entorno: `HEROKU_API_KEY`.

Vercel usa dos proyectos (`deploypmp-web` y `deploypmp-api`): QA es un despliegue Preview con
alias fijo y PROD es el despliegue Production. `VITE_API_URL`, `APP_ENV` y `CORS_ORIGIN` se
guardan en Vercel por entorno (Preview y Production). Necesita el secreto `VERCEL_TOKEN`. Ver
`infra/vercel/README.md`.

Netlify usa un solo sitio: QA es el alias `qa` y PROD es la URL principal. Las funciones no leen las
variables de `netlify.toml`, por eso `APP_ENV` se pasa con `--env` en cada despliegue. Necesita el
secreto `NETLIFY_AUTH_TOKEN`.

Secretos de Supabase en cada entorno: `SUPABASE_ACCESS_TOKEN` y `NETLIFY_AUTH_TOKEN`. En el
proyecto de Supabase se configuran `APP_ENV` y `CORS_ORIGIN` con `supabase secrets set`.
