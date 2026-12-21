# Heroku

## Categoría

PaaS. Una sola app por entorno: la API sirve también la web.

## Archivos de configuración

| Archivo                                 | Uso                                             |
| --------------------------------------- | ----------------------------------------------- |
| `Procfile`                              | Proceso `web: node apps/api/dist/index.js`      |
| `apps/api/src/app.ts`                   | Con `SERVE_STATIC=true` entrega `apps/web/dist` |
| `.github/workflows/deploy-provider.yml` | Paso `Deploy heroku` (`git push` a Heroku)      |

## Pasos de despliegue

1. Una vez: crear una app para QA y otra para PROD, con Node.js 22.
2. Config Vars de cada app: `NODE_ENV=production`, `HOST=0.0.0.0`,
   `APP_ENV` (`qa` o `prod`) y `SERVE_STATIC=true`. `PORT` lo pone Heroku.
3. Guardar en los GitHub Environments el secreto `HEROKU_API_KEY` y las
   variables `HEROKU_APP`, `HEROKU_API_URL` y `HEROKU_WEB_URL` (la misma URL).
4. Fusionar en `qa` o `main`. El workflow hace `git fetch --unshallow` y
   `git push https://heroku:$HEROKU_API_KEY@git.heroku.com/$HEROKU_APP.git HEAD:refs/heads/main`.
5. Verificar `<HEROKU_API_URL>/health` y abrir la web en la misma URL.

## Rollback

```bash
heroku releases -a <app>
heroku rollback v<N> -a <app>
```

O en el dashboard, Activity, "Roll back to here".

## Problemas conocidos

- Heroku rechaza clones parciales: el checkout de Actions es superficial, por
  eso el paso hace `git fetch --unshallow` antes del push.
- Heroku solo despliega su rama `main`; QA también empuja a `refs/heads/main`
  de su propia app.
- `VITE_API_URL` va vacía porque la web y la API comparten URL.
