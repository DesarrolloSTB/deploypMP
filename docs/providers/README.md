# Runbooks por proveedor

Un archivo por proveedor con la misma estructura: categoría, archivos de
configuración, pasos de despliegue, rollback y problemas conocidos.

| Proveedor         | Categoría            | Runbook                            |
| ----------------- | -------------------- | ---------------------------------- |
| Vercel            | Frontend             | [vercel.md](vercel.md)             |
| Netlify           | Frontend             | [netlify.md](netlify.md)           |
| Render            | PaaS                 | [render.md](render.md)             |
| Railway           | PaaS                 | [railway.md](railway.md)           |
| Heroku            | PaaS                 | [heroku.md](heroku.md)             |
| DigitalOcean      | PaaS                 | [digitalocean.md](digitalocean.md) |
| AWS Amplify Gen 2 | Cloud                | [amplify.md](amplify.md)           |
| Supabase          | Backend as a Service | [supabase.md](supabase.md)         |

## Lo común a todos

- QA se despliega desde la rama `qa` (environment `qa`) y PROD desde `main`
  (environment `production`, con aprobación de un revisor).
- `.github/workflows/deploy-provider.yml` despliega los 8 proveedores en
  paralelo después de CI y termina con dos smoke tests:
  `curl $API_URL/health` y `curl $WEB_URL`.
- Las URLs salen de las variables `<PROVEEDOR>_API_URL` y `<PROVEEDOR>_WEB_URL`
  del GitHub Environment. Ver [infra/ENVIRONMENTS.md](../../infra/ENVIRONMENTS.md).
- Rollback que sirve en todos: `git revert <commit>` en `qa` o `main` mediante
  un PR. Al fusionarlo, el workflow vuelve a desplegar la versión anterior. Usa
  el rollback del proveedor cuando necesites volver atrás sin esperar a CI.
