# Supabase

## Categoría

Backend as a Service. La API corre como Edge Function (Deno); Supabase no aloja
sitios, así que la web se publica en Netlify.

## Archivos de configuración

| Archivo                                 | Uso                                                          |
| --------------------------------------- | ------------------------------------------------------------ |
| `supabase/config.toml`                  | Proyecto y `verify_jwt = false` para la función `api`        |
| `supabase/functions/api/index.ts`       | Mismo contrato que `apps/api`, usando `@deploypmp/core-data` |
| `supabase/functions/api/deno.json`      | Importaciones de Deno                                        |
| `.github/workflows/deploy-provider.yml` | Paso `Deploy supabase` (función y web en Netlify)            |

## Pasos de despliegue

1. Una vez: crear un proyecto de Supabase para QA y otro para PROD, y un sitio
   de Netlify para cada entorno.
2. En cada proyecto: `supabase secrets set APP_ENV=<qa|prod> CORS_ORIGIN=<web>`.
3. Guardar en el GitHub Environment los secretos `SUPABASE_ACCESS_TOKEN` y
   `NETLIFY_AUTH_TOKEN`, y las variables `SUPABASE_PROJECT_REF`,
   `SUPABASE_NETLIFY_SITE_ID`, `SUPABASE_API_URL` y `SUPABASE_WEB_URL`.
4. Fusionar en `qa` o `main`. El workflow construye la web con `VITE_API_URL`
   sin el `/api` final, despliega la función con `supabase functions deploy api`
   y publica `apps/web/dist` en Netlify.
5. Verificar `<SUPABASE_API_URL>/health` y abrir la web.

## Rollback

- Función: no tiene historial de versiones. Vuelve al commit anterior
  (`git revert`) y deja que el workflow la despliegue otra vez.
- Web: en Netlify, Deploys, publicar el despliegue anterior.

## Problemas conocidos

- La URL de la función ya termina en `/functions/v1/api` y la web añade `/api`
  a cada ruta: por eso el build usa `VITE_API_URL="${API_URL%/api}"`.
- Fastify no corre en Deno: la función reimplementa las rutas. Si cambia el
  contrato de `apps/api`, cambia también `supabase/functions/api/index.ts`.
- `verify_jwt = false` deja la API pública; sin eso, cada petición pide un token
  de Supabase.
- Hay que construir `@deploypmp/core-data` antes de desplegar, porque la función
  importa su `dist`.
