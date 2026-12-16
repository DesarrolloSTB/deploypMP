# Railway — Guía de Despliegue (QA y PROD)

## 1. Proyecto, servicios y entornos (DEP-110)

1. **Crear proyecto en Railway**: crea un proyecto nuevo (`deploymp`) conectado al repositorio de GitHub.
2. **Servicios**: crea dos servicios dentro del mismo proyecto:
   - `api` (Config-as-Code path: `infra/railway/api.railway.json`)
   - `web` (Config-as-Code path: `infra/railway/web.railway.json`)
3. **Entornos**:
   - `qa`: vinculado a la rama `qa`.
   - `production`: vinculado a la rama `main`.
4. **Evitar doble despliegue**: en la configuración de ambos servicios (`Settings → Source`), desactiva el auto-deploy desde Git o activa **Wait for CI**, ya que el despliegue se ejecuta desde GitHub Actions con `railway up`.

## 2. Variables, dominios y verificación (DEP-111)

1. **Dominios públicos** (*Settings → Networking → Generate Domain* en cada servicio y entorno):
   - `api` QA: `https://deploypmp-api-qa.up.railway.app`
   - `api` PROD: `https://deploypmp-api.up.railway.app`
   - `web` QA / PROD: dominios generados en Railway para `web`.
2. **Variables en Railway (por entorno `qa` y `production`)**:
   - Servicio `api`:
     - `NODE_ENV=production`
     - `HOST=0.0.0.0`
     - `CORS_ORIGIN=https://<web-domain-del-entorno>`
     - (`PORT` lo inyecta Railway automáticamente; no fijarlo).
   - Servicio `web`:
     - `VITE_API_URL=https://${{api.RAILWAY_PUBLIC_DOMAIN}}`
3. **Tokens y variables en GitHub Environments (`qa` y `production`)**:
   - Secret: `RAILWAY_TOKEN` (Project Token generado para el entorno correspondiente `qa` o `production`).
   - Variables: `RAILWAY_API_URL` y `RAILWAY_WEB_URL` (además de `QA_API_URL`/`QA_WEB_URL` o `PROD_API_URL`/`PROD_WEB_URL` usados en smoke tests).
4. **Verificación**:
   - QA: `curl -fsS https://deploypmp-api-qa.up.railway.app/health` devuelve `200` y el dominio `web` de QA renderiza la SPA.
   - PROD: `curl -fsS https://deploypmp-api.up.railway.app/health` devuelve `200` y el dominio `web` de PROD renderiza la SPA.
