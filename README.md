# deployMP

Monorepo de referencia para comparar Vercel, Netlify, Render, Railway, Heroku,
DigitalOcean App Platform, AWS Amplify Gen 2 y Supabase.

La aplicación presenta filosofía, casos de uso, capacidades y referencias de
precio. El frontend React consume una API Fastify; ambas aplicaciones comparten
el catálogo y el cálculo de costos mediante `@deploypmp/core-data`.

## Resumen

- **Qué es**: una aplicación de referencia que se despliega igual en 8
  proveedores para comparar su filosofía, configuración y costo.
- **Qué hace**: catálogo filtrable y ordenable, ficha de cada plataforma, guía de
  decisión (PaaS, Jamstack o BaaS) y estimador de costos por uso.
- **Cómo se publica**: cada proveedor tiene un entorno QA (rama `qa`) y uno PROD
  (rama `main`). GitHub Actions valida y despliega en todos.

## Arquitectura

```mermaid
flowchart LR
  user[Navegador] --> web[apps/web<br/>React + Vite]
  web -- "fetch VITE_API_URL" --> api[apps/api<br/>Fastify]
  web --> core[packages/core-data<br/>tipos, catálogo, estimador]
  api --> core
  config[packages/config<br/>tsconfig, ESLint, Vitest] -.-> web
  config -.-> api
  gh[GitHub Actions<br/>ci.yml + deploy-*.yml] --> providers[8 proveedores<br/>QA y PROD]
  providers --> web
  providers --> api
```

- `apps/web` es una SPA estática: se construye con `VITE_API_URL` apuntando a la
  API del mismo proveedor y entorno.
- `apps/api` expone `/health` y `/api/*`. Se ejecuta como contenedor (Render,
  Railway, Heroku, DigitalOcean) o como función (Vercel, Netlify, Amplify,
  Supabase).
- Las reglas de dependencias entre paquetes están en
  [docs/architecture.md](docs/architecture.md).

## Requisitos

- Node.js 22 o posterior
- Corepack habilitado (incluido con Node.js)
- pnpm 9.15.4, fijado en `package.json`

## Inicio rápido (Windows PowerShell)

Desde la carpeta raíz del repositorio:

```powershell
corepack enable
pnpm install
pnpm dev
```

Abre <http://localhost:5173>. La API escucha en <http://localhost:3000>.
Las variables locales de la API están en `apps/api/.env`; el frontend local
utiliza `apps/web/.env.local`.

También puedes iniciar cada aplicación por separado desde la raíz:

```powershell
pnpm --filter api dev
```

En otra terminal:

```powershell
pnpm --filter web dev
```

Si clonas el repositorio, crea la configuración local a partir de las
plantillas:

```powershell
Copy-Item apps\api\.env.example apps\api\.env
Copy-Item apps\web\.env.example apps\web\.env.local
```

## Comandos

| Comando          | Descripción                               |
| ---------------- | ----------------------------------------- |
| `pnpm dev`       | Inicia API y frontend con Turborepo       |
| `pnpm typecheck` | Comprueba los tipos de todos los paquetes |
| `pnpm build`     | Construye catálogo, API y frontend        |
| `pnpm start:api` | Inicia la API compilada                   |

## Variables de entorno

| Archivo/variable        | Uso                                                                        |
| ----------------------- | -------------------------------------------------------------------------- |
| `apps/api/.env`         | Configuración local: `NODE_ENV`, `APP_ENV`, `HOST`, `PORT` y `CORS_ORIGIN` |
| `apps/api/.env.example` | Plantilla versionada para crear el archivo local                           |
| `apps/web/.env.local`   | API local `http://localhost:3000`                                          |
| `apps/web/.env.example` | Plantilla versionada para el frontend local                                |
| `VITE_API_URL`          | URL pública de la API usada durante el build del frontend                  |

En cada proveedor de hosting configura `VITE_API_URL` con la URL real de la API
antes de construir el frontend. Vite incluye estas variables en los archivos
públicos del build: nunca pongas secretos en variables `VITE_*`.

La API acepta una lista de orígenes separados por coma en `CORS_ORIGIN`.
Configura los valores de QA y producción en el panel de secretos/variables del
proveedor, no en archivos versionados. El archivo `apps/api/.env` es solo para
desarrollo local y está excluido de Git.

## QA y producción

| Entorno | Rama   | Workflow                            | GitHub Environment |
| ------- | ------ | ----------------------------------- | ------------------ |
| QA      | `qa`   | `.github/workflows/deploy-qa.yml`   | `qa`               |
| PROD    | `main` | `.github/workflows/deploy-prod.yml` | `production`       |

- `.github/workflows/ci.yml` ejecuta lint, tipos, tests y build en cada pull
  request y push a `qa` y `main`.
- Después de CI, `.github/workflows/deploy-provider.yml` despliega en los 8
  proveedores en paralelo y comprueba `<API>/health` y la web de cada uno.
- Cada proveedor lee sus URLs de las variables `<PROVEEDOR>_API_URL` y
  `<PROVEEDOR>_WEB_URL` del GitHub Environment; los tokens son secretos del
  environment. El detalle está en [infra/ENVIRONMENTS.md](infra/ENVIRONMENTS.md).
- El environment `production` pide la aprobación de un revisor antes de
  desplegar. El flujo de ramas está en [docs/branching.md](docs/branching.md).

## URLs de QA y producción

Fuente de verdad: variables `*_WEB_URL` y `*_API_URL` de los GitHub Environments
`qa` y `production`. "Pendiente" significa que el despliegue de ese proveedor
todavía no responde o no está confirmado; actualiza la fila cuando lo esté.
Enlaces comprobados el 21/12/2026 (HTTP 200).

| Proveedor             | Categoría | Web QA                                                                                                                    | API QA                                                                           | Web PROD                                                                                       | API PROD                                                                    |
| --------------------- | --------- | ------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| DigitalOcean          | PaaS      | [deploypmp-qa-vneyd.ondigitalocean.app](https://deploypmp-qa-vneyd.ondigitalocean.app)                                    | [/health](https://deploypmp-qa-vneyd.ondigitalocean.app/health)                  | [deploypmp-prod-sjmpq.ondigitalocean.app](https://deploypmp-prod-sjmpq.ondigitalocean.app)     | [/health](https://deploypmp-prod-sjmpq.ondigitalocean.app/health)           |
| Vercel                | Frontend  | [deploypmp-web-qa.vercel.app](https://deploypmp-web-qa.vercel.app)                                                        | [/health](https://deploypmp-api-qa.vercel.app/health)                            | [deploypmp-web.vercel.app](https://deploypmp-web.vercel.app)                                   | [/health](https://deploypmp-api.vercel.app/health)                          |
| Supabase              | BaaS      | [deploypmp-supabase-qa.netlify.app](https://deploypmp-supabase-qa.netlify.app)                                            | [/health](https://xuvdphzwsjxkmbzsikko.supabase.co/functions/v1/api/health)      | [deploypmp-supabase-prod.netlify.app](https://deploypmp-supabase-prod.netlify.app)             | [/health](https://fcrprqfkmhwujromcjlf.supabase.co/functions/v1/api/health) |
| Railway               | PaaS      | [web-qa-df28c5b0.up.railway.app](https://web-qa-df28c5b0.up.railway.app)                                                  | [/health](https://api-qa-74267cca.up.railway.app/health)                         | Pendiente                                                                                      | Pendiente                                                                   |
| Netlify               | Frontend  | [qa--deploypmp.netlify.app](https://qa--deploypmp.netlify.app)                                                            | [/health](https://qa--deploypmp.netlify.app/health)                              | [deploypmp.netlify.app](https://deploypmp.netlify.app)                                         | [/health](https://deploypmp.netlify.app/health)                             |
| Heroku                | PaaS      | [deploypmp-qa-c7bd98459317.herokuapp.com](https://deploypmp-qa-c7bd98459317.herokuapp.com)                                | [/health](https://deploypmp-qa-c7bd98459317.herokuapp.com/health)                | [deploypmp-prod-ffc603da7571.herokuapp.com](https://deploypmp-prod-ffc603da7571.herokuapp.com) | [/health](https://deploypmp-prod-ffc603da7571.herokuapp.com/health)         |
| AWS Elastic Beanstalk | PaaS      | [deploymp-qa.eba-jpmufpmr.us-east-2.elasticbeanstalk.com](http://deploymp-qa.eba-jpmufpmr.us-east-2.elasticbeanstalk.com) | [/health](http://deploymp-qa.eba-jpmufpmr.us-east-2.elasticbeanstalk.com/health) | Pendiente                                                                                      | Pendiente                                                                   |
| AWS Amplify           | Cloud     | [preview-rvmb--deploypmp.amplify.app](https://preview-rvmb--deploypmp.amplify.app)                                        | [/health](https://deploypmp-qa-vneyd.ondigitalocean.app/health)                  | [deploypmp.amplify.app](https://deploypmp.amplify.app)                                         | [/health](https://deploypmp-prod-sjmpq.ondigitalocean.app/health)           |
| Render (extra)        | PaaS      | [deploypmp-web-qa.onrender.com](https://deploypmp-web-qa.onrender.com)                                                    | [/health](https://deploypmp-api-qa.onrender.com/health)                          | [deploypmp-web-prod.onrender.com](https://deploypmp-web-prod.onrender.com)                     | [/health](https://deploypmp-api-prod.onrender.com/health)                   |

Guías de cada proveedor: [infra/vercel](infra/vercel/README.md),
[infra/digitalocean](infra/digitalocean/README.md),
[infra/railway](infra/railway/README.md), [infra/amplify](infra/amplify/README.md)
y [infra/ENVIRONMENTS.md](infra/ENVIRONMENTS.md).

## API

| Método | Ruta                   | Respuesta                            |
| ------ | ---------------------- | ------------------------------------ |
| `GET`  | `/health`              | Estado, entorno y versión            |
| `GET`  | `/api/platforms`       | Catálogo, con filtros opcionales     |
| `GET`  | `/api/platforms/:slug` | Detalle de una plataforma            |
| `POST` | `/api/estimate`        | Costo de una plataforma según su uso |

Filtros de `/api/platforms`, que se pueden combinar: `category`, `maxMonthlyUsd`
(precio de producción), `supportsDocker` y `freeTier`. Por ejemplo:
`/api/platforms?category=PaaS&freeTier=true`. Un valor inválido devuelve 400.

Ejemplo PowerShell para consultar el catálogo:

```powershell
Invoke-RestMethod http://localhost:3000/api/platforms
```

Ejemplo PowerShell para estimar:

```powershell
$body = @{
  platformId = "render"
  instances = 1
  bandwidthGb = 20
  buildMinutes = 100
  environments = @("qa", "prod")
} | ConvertTo-Json

Invoke-RestMethod `
  -Uri http://localhost:3000/api/estimate `
  -Method Post `
  -ContentType "application/json" `
  -Body $body
```

El frontend consume estos endpoints con el cliente tipado de
`apps/web/src/lib/api.ts`. Las rutas y el uso del cliente están en
[apps/web/README.md](apps/web/README.md).

`/api/estimate` usa el plan de producción. El uso se indica por entorno, y la cuota
incluida se reparte entre los entornos. Las plataformas serverless cobran un solo plan;
las demás, cada instancia.

Son referencias, no cotizaciones: no incluyen impuestos, servicios adicionales ni
diferencias regionales. Revisa las páginas oficiales antes de contratar.

## Docker

La imagen es multi-stage (`infra/docker/Dockerfile`): recorta el monorepo con
`turbo prune` y deja solo dependencias de producción. Construye desde la raíz:

```powershell
docker build -f infra/docker/Dockerfile -t deploypmp-api .
```

La API lee `PORT` del entorno y escucha en `0.0.0.0`, así que puedes publicarla en
el puerto que quieras:

```powershell
docker run --rm -e PORT=8080 -p 8080:8080 deploypmp-api
curl.exe -f http://localhost:8080/health
```

Sin `PORT` la API usa 3001; `EXPOSE 3001` es solo documental. La imagen corre
como usuario `node` con `NODE_ENV=production` e inicia solo la API: el frontend
se construye y despliega por separado.

## Estructura

```text
apps/
  api/                 API Fastify y rutas HTTP
  web/                 Interfaz React + Vite (ver apps/web/README.md)
    src/pages/         Una página por ruta
    src/lib/           Cliente API tipado
packages/
  config/              Configuración compartida del monorepo
  core-data/           Tipos, catálogo y estimador compartidos
docs/ux/              Wireframes de las vistas principales (ver docs/ux/README.md)
docs/adr/             Decisiones de arquitectura (ver docs/adr/README.md)
docs/process/         Definition of Done y guía del tablero y los PRs
docs/content/         Guía de textos y revisión del contenido del catálogo
infra/docker/          Imagen de producción de la API
infra/vercel/          Despliegue en Vercel: web y API como función (ver infra/vercel/README.md)
.github/workflows/     Validación CI para QA y PROD
```
