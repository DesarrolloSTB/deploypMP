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
