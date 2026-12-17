# Benchmark de despliegues de producción

Medición del **16 de diciembre de 2026, 21:20 (hora de Ecuador)** con `pnpm benchmark`. El script
está en `scripts/benchmark/run.ts` y los datos, en [results.json](./results.json).

## Resultados

| Puesto por p95 | Proveedor | Región         | Primera petición (ms) | p50 (ms) | p95 (ms) | Errores | Deploy | Costo mensual estimado |
| -------------: | --------- | -------------- | --------------------: | -------: | -------: | ------: | -----: | ---------------------: |
|              1 | Heroku    | Estados Unidos |                   421 |       89 |      176 |     0 % |   97 s |              USD 14.00 |
|              2 | Supabase  | `us-east-1`    |                   663 |      137 |      210 |     0 % |   69 s |              USD 25.00 |
|              3 | Render    | Oregón         |                   732 |      192 |      407 |     0 % | 21 s\* |              USD 19.26 |
|              — | Netlify   | `us-east-2`    |             No medido |        — |        — |       — |   61 s |               USD 9.00 |

\* GitHub solo avisa a Render, que construye después por su cuenta. No es el tiempo real del deploy.

- **Netlify:** durante la prueba, los sitios `netlify.app` dejaron de aceptar conexiones desde la red
  que medía, sin incidentes en su página de estado. Creemos que bloqueó la IP por la carga, pero no
  está confirmado. Por eso no está en el script.
- **Render dormido:** en la [medición anterior](./results-1901Z.json), su primera petición tardó
  12 810 ms, porque el plan gratis se duerme sin tráfico.
- **Faltan** Vercel, Railway, DigitalOcean y Amplify, que aún no tienen una URL de producción.

## Método

- Se consulta `GET /api/platforms`. La primera petición se mide aparte; solo es un inicio en frío si
  el servicio estaba dormido.
- La carga usa 10 conexiones durante 30 segundos, tres veces por proveedor. p50 y p95 salen de las
  tres ejecuciones. Los errores incluyen respuestas no 2xx y errores de conexión.
- La duración del deploy es la del trabajo de GitHub Actions en el último deploy a producción.
- El costo sale de `POST /api/estimate` para 1 instancia, 20 GB de transferencia, 100 minutos de
  build y los entornos QA y producción. Es una estimación, no una cotización.
- La región de Heroku y la de Render son las predeterminadas de cada proveedor.
- Todo se midió desde un solo equipo en Ecuador. Las regiones son distintas, así que la distancia
  también influye en la latencia.

Para repetirlo, ejecuta `pnpm benchmark`: actualiza `results.json`. Para añadir un proveedor, agrega
su URL de producción en `scripts/benchmark/run.ts`.
