# AWS Amplify Gen 2 — Guía de Despliegue (QA y PROD)

## 1. Configuración inicial de la app y ramas (DEP-127)

1. **Crear app en AWS Amplify Console**: conecta el repositorio de GitHub y selecciona la rama `qa`. Luego conecta la rama `main` (cada rama genera su propio stack de backend Gen 2).
2. **Rol de servicio**: asigna o crea un IAM Service Role para Amplify con permisos de despliegue de backend Gen 2 (CloudFormation, Lambda, IAM, S3).
3. **Variables globales de la app** (_App settings → Environment variables_):
   - `AMPLIFY_MONOREPO_APP_ROOT=apps/web`
   - Seleccionar imagen/versión de **Node.js 22** en _Build settings_ (o `_LIVE_UPDATES` para Node 22).
4. **Primer deploy y `VITE_API_URL` por rama**:
   - Tras el primer deploy de cada rama (`qa` y `main`), copia la `apiUrl` (Lambda Function URL) generada por `apps/web/amplify/backend.ts`.
   - Configura `VITE_API_URL=<Function URL de la rama>` a nivel de rama (`qa` y `main`) y relanza el build del frontend para que Vite incruste la URL correspondiente.
   - Opcionalmente, ajusta `CORS_ORIGIN` en la función Lambda si deseas restringir orígenes específicos.
5. **Regla de rewrite para SPA** (_Hosting → Rewrites and redirects_):
   - Source: `/<*>` → Target: `/index.html` → Type: `200 (Rewrite)` para que funcionen las rutas profundas.
6. **Variables en GitHub Environments** (`qa` y `production`):
   - `AMPLIFY_WEB_URL`: `https://qa.<appId>.amplifyapp.com` (QA) / `https://main.<appId>.amplifyapp.com` (PROD)
   - `AMPLIFY_API_URL`: Function URL de la rama `qa` / `main`

## 2. Verificación de QA y PROD (DEP-128)

### QA (`qa`)

- Frontend: abrir `https://qa.<appId>.amplifyapp.com` y comprobar que renderiza la SPA sin errores de consola y carga el catálogo desde la Function URL de QA.
- API (Function URL QA):

```powershell
Invoke-RestMethod "<AMPLIFY_API_URL_QA>/health"
```

Debe responder `200 OK` con `{"status":"ok","service":"deploymp-api"}`.

### PROD (`main`)

- Frontend: abrir `https://main.<appId>.amplifyapp.com` y comprobar que renderiza la SPA, el catálogo y el estimador de costos.
- API (Function URL PROD):

```powershell
Invoke-RestMethod "<AMPLIFY_API_URL_PROD>/health"
```

Debe responder `200 OK` con `{"status":"ok","service":"deploymp-api"}`.
