# Heroku

## Categoría

PaaS. Una sola app por entorno: la API sirve también la web.

## 4.1 Qué es

Heroku (de Salesforce) es una Plataforma como Servicio (PaaS): subes el código
con `git push` y Heroku detecta el lenguaje, lo construye y lo ejecuta en
contenedores llamados _dynos_. Soporta Node.js, Python, Java, Ruby, PHP y Go,
entre otros. Sirve para backend y, como en nuestro caso, para una web que
entrega el mismo servidor.

## 4.2 Cómo lo usamos

- **Arquitectura:** una app por entorno. La API (Fastify) también entrega la web
  ya construida (`SERVE_STATIC=true`), así que web y API comparten URL.
- **Entornos:** un _pipeline_ `deploypmp` con `deploypmp-qa` en _staging_ y
  `deploypmp-prod` en _production_.
- **Variables:** se guardan como _Config Vars_ en cada app. `VITE_HOST_PLATFORM`
  se lee al construir la web, así que un cambio necesita un nuevo despliegue.
- **CI/CD:** GitHub Actions hace `git push` a Heroku con `HEROKU_API_KEY`.
  Heroku también puede conectarse directo a GitHub, pero preferimos un solo
  workflow para las 8 plataformas.
- **Escalabilidad:** se suben dynos o se cambia a uno más grande desde
  _Resources_. Nosotros usamos un dyno _Basic_, que no se duerme.
- **Planes:** ya no hay plan gratis. _Eco_ cuesta 5 USD al mes (1000 horas
  compartidas y el dyno se duerme a los 30 minutos sin uso). _Basic_ cuesta
  unos 0,01 USD por hora, máximo 7 USD al mes por app: unos 14 USD si QA y
  PROD usan Basic.

## 4.3 Casos de uso reales

- **Hotel Engine:** empezó en Heroku con poca inversión y creció sin contratar
  un equipo de DevOps.
- **Belly:** se pasó de AWS a Heroku y dejó de necesitar tres ingenieros solo
  para mantener la infraestructura.
- **Greystone:** su sistema de préstamos en Heroku procesó más de 800 millones
  de dólares en sus primeros cuatro meses.

## Archivos de configuración

| Archivo                                 | Uso                                             |
| --------------------------------------- | ----------------------------------------------- |
| `Procfile`                              | Proceso `web: node apps/api/dist/index.js`      |
| `apps/api/src/app.ts`                   | Con `SERVE_STATIC=true` entrega `apps/web/dist` |
| `.github/workflows/deploy-provider.yml` | Paso `Deploy heroku` (`git push` a Heroku)      |

## Pasos de despliegue

1. Una vez: crear una app para QA y otra para PROD, con Node.js 22.
2. Config Vars de cada app: `APP_ENV` (`qa` o `prod`), `CORS_ORIGIN` (la URL
   de la app), `SERVE_STATIC=true` y `VITE_HOST_PLATFORM=heroku`. `PORT` lo
   pone Heroku y `NODE_ENV=production` lo pone el buildpack de Node.js.
3. Guardar en los GitHub Environments el secreto `HEROKU_API_KEY` y las
   variables `HEROKU_APP`, `HEROKU_API_URL` y `HEROKU_WEB_URL` (la misma URL).
4. Fusionar en `qa` o `main`. El workflow hace `git fetch --unshallow` y
   `git push https://heroku:$HEROKU_API_KEY@git.heroku.com/$HEROKU_APP.git HEAD:refs/heads/main`.
5. Verificar `<HEROKU_API_URL>/health` y abrir la web en la misma URL.

## 4.4 Crear, actualizar y ver logs

1. **Crear:** en dashboard.heroku.com, _New_ → _Create new app_, elegir nombre
   y región, y añadirla al pipeline.
2. **Actualizar:** cambiar el código, fusionar en `dev` y luego `dev` en `qa`.
   El workflow hace el `git push` y en _Activity_ aparece «Build succeeded» y
   la nueva versión (por ejemplo `v11`).
3. **Ver logs:** _More_ → _View logs_. Sale cada petición, por ejemplo
   `method=GET path="/health" status=200`.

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
- El build avisa que la app usa el stack Heroku-24 y que ya hay uno más nuevo.
  Funciona igual; se puede actualizar más adelante.

## Referencias

- Heroku. (s.f.). _Pricing_. Recuperado el 21 de diciembre de 2026, de
  https://www.heroku.com/pricing/
- Heroku. (s.f.). _Eco dyno hours_. Recuperado el 21 de diciembre de 2026, de
  https://devcenter.heroku.com/articles/eco-dyno-hours
- Heroku. (s.f.). _Customer stories_. Recuperado el 21 de diciembre de 2026, de
  https://www.heroku.com/case-studies/
- Heroku. (s.f.). _Hotel Engine_. Recuperado el 21 de diciembre de 2026, de
  https://www.heroku.com/customers/hotelengine/
- Heroku. (s.f.). _Belly_. Recuperado el 21 de diciembre de 2026, de
  https://www.heroku.com/customers/belly/
- Heroku. (s.f.). _Greystone_. Recuperado el 21 de diciembre de 2026, de
  https://www.heroku.com/customers/greystone/
