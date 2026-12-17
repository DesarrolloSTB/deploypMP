# Render

## Categoría

PaaS. La API corre como servicio Docker y la web como Static Site.

## Archivos de configuración

| Archivo                                 | Uso                                                           |
| --------------------------------------- | ------------------------------------------------------------- |
| `render.yaml`                           | Blueprint: 4 servicios (API y web, QA y PROD) y sus variables |
| `infra/docker/Dockerfile`               | Imagen de la API                                              |
| `.github/workflows/deploy-provider.yml` | Paso `Deploy render` (deploy hooks)                           |

## Pasos de despliegue

1. Una vez: en Render, New, Blueprint, con este repositorio. Crea
   `deploypmp-api-qa`, `deploypmp-api-prod`, `deploypmp-web-qa` y
   `deploypmp-web-prod` con los grupos de variables `deploypmp-qa` y
   `deploypmp-prod`.
2. Copiar el Deploy Hook de cada servicio (Settings, Deploy Hook) como secretos
   `RENDER_DEPLOY_HOOK_API` y `RENDER_DEPLOY_HOOK_WEB` en el GitHub Environment
   del entorno.
3. Guardar las variables `RENDER_API_URL` y `RENDER_WEB_URL` en cada environment.
4. Fusionar en `qa` o `main`. El workflow llama a los dos hooks con
   `curl -X POST` y Render construye desde la rama del servicio.
5. Verificar `<RENDER_API_URL>/health` y abrir la web.

## Rollback

En el dashboard del servicio, Events, elegir un despliegue anterior y
"Rollback to this deploy". Hazlo en la API y en la web si cambiaron las dos.

## Problemas conocidos

- El plan gratis duerme el servicio tras un rato sin tráfico; la primera
  petición puede tardar cerca de un minuto. Los smoke tests reintentan por eso.
- `NODE_ENV=production` hace que pnpm no instale las dependencias de desarrollo,
  y la web las necesita para construir: el build usa `--prod=false`.
- `autoDeployTrigger: "off"` evita un segundo despliegue en cada push; solo
  despliega el workflow.
- `VITE_API_URL` se incrusta en el build: si cambia la URL de la API, hay que
  volver a desplegar la web.
