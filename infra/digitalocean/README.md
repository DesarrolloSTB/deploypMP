# DigitalOcean App Platform

Specs versionados de App Platform (una app por entorno):

| App | Spec | Rama | Entorno de GitHub |
| --- | --- | --- | --- |
| `deploypmp-qa` | `infra/digitalocean/app.qa.yaml` | `qa` | `qa` |
| `deploypmp-prod` | `.do/app.yaml` | `main` | `production` |

## Requisitos previos (una sola vez)

1. Crear un token de API de DigitalOcean con permiso de escritura sobre App
   Platform y guardarlo como secreto `DIGITALOCEAN_ACCESS_TOKEN` en el
   environment de GitHub correspondiente. El workflow solo lo lee de ahí.
2. Conectar el repositorio `DesarrolloSTB/deploypMP` a DigitalOcean autorizando
   la GitHub App. El spec fija `deploy_on_push: false`: los despliegues los
   dispara GitHub Actions, no App Platform.
3. Autenticar `doctl` en local: `doctl auth init -t <token>`.

## App de QA (DEP-98)

1. Crear la app desde el spec, solo la primera vez:

   ```powershell
   doctl apps create --spec infra/digitalocean/app.qa.yaml --format ID
   ```

2. Guardar el ID devuelto en la variable `DO_APP_ID` del environment `qa`.
3. Copiar la URL pública (`https://deploypmp-qa-<hash>.ondigitalocean.app`) en
   las variables `DIGITALOCEAN_API_URL` y `DIGITALOCEAN_WEB_URL` del environment
   `qa`, y reemplazar el placeholder `CHANGE_ME` de `VITE_API_URL` en
   `infra/digitalocean/app.qa.yaml`.
4. Verificar tras el primer deploy desde `qa`:
   - `Invoke-RestMethod https://deploypmp-qa-<hash>.ondigitalocean.app/health`
     devuelve 200.
   - La web carga y la tabla comparativa se renderiza con datos de la API.

Los despliegues siguientes los hace el workflow:
`doctl apps update $DO_APP_ID --spec infra/digitalocean/app.qa.yaml` y luego
`doctl apps create-deployment $DO_APP_ID --wait`.

## App de producción (DEP-99)

1. Crear la app desde el spec, solo la primera vez:

   ```powershell
   doctl apps create --spec .do/app.yaml --format ID
   ```

2. Guardar el ID en la variable `DO_APP_ID` del environment `production`.
3. Copiar la URL pública (`https://deploypmp-prod-<hash>.ondigitalocean.app`) en
   `DIGITALOCEAN_API_URL` y `DIGITALOCEAN_WEB_URL` del environment `production`,
   y reemplazar el placeholder `CHANGE_ME` de `VITE_API_URL` en `.do/app.yaml`.
4. El environment `production` exige aprobación: el deploy desde `main` espera a
   que un revisor lo apruebe antes de tocar la app.
5. Verificar: `https://deploypmp-prod-<hash>.ondigitalocean.app/health` devuelve
   200 y la web renderiza la tabla comparativa.

Los despliegues siguientes los hace el workflow con `.do/app.yaml` en lugar del
spec de QA.
