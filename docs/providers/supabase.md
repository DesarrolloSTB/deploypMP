# Supabase

## Categoría

Backend as a Service. La API corre como Edge Function (Deno); Supabase no aloja
sitios, así que la web se publica en Netlify.

## 4.1 Qué es

Supabase es un Backend as a Service (BaaS): da una base de datos Postgres,
autenticación, almacenamiento de archivos, tiempo real y Edge Functions. Las
Edge Functions se escriben en TypeScript y corren en Deno, cerca del usuario.
No sirve para alojar una web: solo el backend.

## 4.2 Cómo lo usamos

- **Arquitectura:** la API es la Edge Function `api`. La web se publica en
  Netlify porque Supabase no aloja sitios (punto 5.1 del enunciado).
- **Entornos:** QA y PROD son dos proyectos distintos de Supabase, cada uno con
  su función `api` y su sitio de Netlify.
- **Variables:** `APP_ENV` y `CORS_ORIGIN` se guardan como secretos de la
  función. El panel solo muestra su hash, nunca el valor.
- **Seguridad:** `verify_jwt = false` porque la API es pública y no guarda
  datos: solo lee el catálogo y calcula costos.
- **CI/CD:** GitHub Actions despliega con `supabase functions deploy api`.
  Supabase tiene su propia integración con GitHub, pero sus ramas de preview
  piden el plan Pro, y ya desplegamos las 8 plataformas desde un solo workflow.
- **Escalabilidad y límites:** Supabase escala las funciones solo. Cada
  ejecución tiene 256 MB de memoria, 2 s de CPU y 150 s de duración en el plan
  Free.
- **Planes:** Free incluye 2 proyectos activos, 500 000 invocaciones al mes y
  500 MB de base de datos, pero pausa el proyecto tras una semana con poca
  actividad. Pro cuesta desde 25 USD al mes y no pausa.

## 4.3 Casos de uso reales

- **VideoGen:** migró 3,3 millones de usuarios desde Firebase a Supabase.
- **Assignar:** software de construcción que rehízo su producto sobre Supabase.
- **Rally:** fintech de pagos de flotas que llegó a producción sin equipo de
  backend propio.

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

## 4.4 Crear, actualizar y ver logs

1. **Crear:** entrar en supabase.com con GitHub, pulsar _New project_ y elegir
   nombre, región y contraseña de la base de datos.
2. **Actualizar:** cambiar el código, fusionar en `dev` y luego `dev` en `qa`.
   El workflow _Deploy QA_ vuelve a desplegar la función y la web.
3. **Ver logs:** en el panel, _Edge Functions_ → `api` → _Logs_. Cada petición
   sale con su ruta y su código, por ejemplo
   `GET /functions/v1/api/health 200`.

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

## Referencias

- Supabase. (s.f.). _Edge Functions limits_. Recuperado el 21 de diciembre de
  2026, de https://supabase.com/docs/guides/functions/limits
- Supabase. (s.f.). _GitHub integration_. Recuperado el 21 de diciembre de 2026,
  de https://supabase.com/docs/guides/deployment/branching/github-integration
- Supabase. (s.f.). _Pricing & fees_. Recuperado el 21 de diciembre de 2026, de
  https://supabase.com/pricing
- Supabase. (s.f.). _Project pausing_. Recuperado el 21 de diciembre de 2026, de
  https://supabase.com/docs/guides/platform/free-project-pausing
- Supabase. (s.f.). _Customer stories_. Recuperado el 21 de diciembre de 2026,
  de https://supabase.com/customers
