# Netlify

## Categoría

Frontend. Un solo sitio sirve la web y la API como Netlify Function en la misma
URL.

## Archivos de configuración

| Archivo                                 | Uso                                                   |
| --------------------------------------- | ----------------------------------------------------- |
| `netlify.toml`                          | Build de la web, carpeta de funciones y redirecciones |
| `infra/netlify/functions/`              | Función `api` que envuelve la app Fastify             |
| `.github/workflows/deploy-provider.yml` | Paso `Deploy netlify`                                 |

## Pasos de despliegue

1. Una vez: crear el sitio en Netlify sin build automático desde Git.
2. Guardar en los GitHub Environments el secreto `NETLIFY_AUTH_TOKEN` y las
   variables `NETLIFY_SITE_ID`, `NETLIFY_WEB_URL` y `NETLIFY_API_URL` (la misma
   URL que la web).
3. Fusionar en `qa` o `main`. El workflow ejecuta:
   - QA: `netlify deploy --alias qa --filter=web --env APP_ENV=qa`
   - PROD: `netlify deploy --prod --filter=web --env APP_ENV=prod`
4. Verificar `<url>/health` y abrir la web. QA vive en `https://qa--<sitio>.netlify.app`.

## Rollback

- PROD: en el dashboard, Deploys, elegir un despliegue anterior y "Publish
  deploy". Es inmediato y no reconstruye.
- QA: el alias `qa` apunta al último despliegue con ese alias; vuelve a
  desplegar el commit anterior (`git revert` en `qa`).

## Problemas conocidos

- `VITE_API_URL` va vacía: la web llama a `/api/*` en su propio dominio y
  `netlify.toml` lo redirige a la función.
- Las funciones no leen las variables de `[build.environment]` de
  `netlify.toml`; por eso `APP_ENV` se pasa con `--env` en cada despliegue.
- El orden de las redirecciones importa: `/api/*` y `/health` van antes que la
  regla SPA `/* -> /index.html`, o la API devolvería HTML.
