# DigitalOcean App Platform

## Categoría

PaaS. Una app por entorno con dos componentes: `api` (Docker) y `web` (static
site), en el mismo dominio.

## Archivos de configuración

| Archivo                                 | Uso                                           |
| --------------------------------------- | --------------------------------------------- |
| `infra/digitalocean/app.qa.yaml`        | Spec de la app `deploypmp-qa` (rama `qa`)     |
| `.do/app.yaml`                          | Spec de la app `deploypmp-prod` (rama `main`) |
| `infra/docker/Dockerfile`               | Imagen de la API                              |
| `infra/digitalocean/README.md`          | Guía de creación de las apps                  |
| `.github/workflows/deploy-provider.yml` | Paso `Deploy digitalocean` (`doctl`)          |

## Pasos de despliegue

1. Una vez: autorizar la GitHub App de DigitalOcean y crear cada app desde su
   spec: `doctl apps create --spec <spec> --format ID`.
2. Guardar en el GitHub Environment el secreto `DIGITALOCEAN_ACCESS_TOKEN` y las
   variables `DO_APP_ID`, `DIGITALOCEAN_API_URL` y `DIGITALOCEAN_WEB_URL`.
3. Poner la URL pública de la app en `VITE_API_URL` y `CORS_ORIGIN` del spec.
4. Fusionar en `qa` o `main`. El workflow ejecuta
   `doctl apps update $DO_APP_ID --spec <spec>` y
   `doctl apps create-deployment $DO_APP_ID --wait`.
5. Verificar `https://deploypmp-qa-vneyd.ondigitalocean.app/health` (QA) o
   `https://deploypmp-prod-sjmpq.ondigitalocean.app/health` (PROD) y abrir la web.

## Rollback

En el panel de la app, Activity, elegir un despliegue anterior y "Rollback".
Revierte también el spec en Git si el cambio estaba ahí, o el siguiente
`doctl apps update` lo volverá a aplicar.

## Problemas conocidos

- `deploy_on_push: false`: App Platform no despliega solo; si el workflow no
  corre, no hay despliegue.
- El ingress envía `/health` y `/api` a la API y el resto a la web; no quites
  `preserve_path_prefix`, o la API recibe rutas sin prefijo.
- `VITE_API_URL` es de build (`BUILD_TIME`): si cambia la URL de la app, hay
  que volver a desplegar la web.
- `CORS_ORIGIN` también incluye el origen de Amplify, que usa esta API.
