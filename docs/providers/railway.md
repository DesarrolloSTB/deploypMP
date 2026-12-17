# Railway

## Categoría

PaaS. Un proyecto con dos servicios (`api` y `web`) y dos entornos (`qa` y
`production`).

## Archivos de configuración

| Archivo                                 | Uso                                       |
| --------------------------------------- | ----------------------------------------- |
| `infra/railway/api.railway.json`        | Config as code del servicio `api`         |
| `infra/railway/web.railway.json`        | Config as code del servicio `web`         |
| `infra/railway/README.md`               | Guía de creación del proyecto y variables |
| `.github/workflows/deploy-provider.yml` | Paso `Deploy railway` (`railway up`)      |

## Pasos de despliegue

1. Una vez: crear el proyecto, los servicios `api` y `web` con su ruta de config
   as code, y los entornos `qa` y `production`.
2. En cada servicio y entorno, Settings, Networking, Generate Domain.
3. Variables en Railway: en `api`, `NODE_ENV=production`, `HOST=0.0.0.0` y
   `CORS_ORIGIN` con el dominio de `web`; en `web`,
   `VITE_API_URL=https://${{api.RAILWAY_PUBLIC_DOMAIN}}`.
4. Guardar en los GitHub Environments el secreto `RAILWAY_TOKEN` (Project Token
   del entorno) y las variables `RAILWAY_API_URL` y `RAILWAY_WEB_URL`.
5. Fusionar en `qa` o `main`. El workflow ejecuta
   `railway up --ci --service api` y luego `--service web` en el entorno.
6. Verificar `<RAILWAY_API_URL>/health` y abrir la web.

## Rollback

En el servicio, Deployments, elegir un despliegue anterior y "Redeploy" (o
"Rollback"). Repite en `web` si cambió.

## Problemas conocidos

- Desactiva el auto deploy desde Git (Settings, Source) o activa "Wait for CI";
  si no, cada push despliega dos veces.
- Un dominio sin servicio activo responde 404 "The train has not arrived at the
  station": genera el dominio y confirma que el último despliegue terminó.
- `PORT` lo inyecta Railway; no lo fijes en las variables.
