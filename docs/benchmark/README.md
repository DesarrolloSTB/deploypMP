# Benchmark de despliegues de producción

Medición ejecutada el **16 de diciembre de 2026** con `pnpm benchmark`. El script está en
`scripts/benchmark/run.ts` y los datos están en las capturas de [19:01 UTC](./results-1901Z.json) y [20:00 UTC](./results.json).

## Resultados disponibles

| Puesto por p95 | Proveedor | Primera petición (ms) | p50 (ms) | p95 (ms) | Errores | Duración del deploy | Costo mensual estimado |
| -------------: | --------- | --------------------: | -------: | -------: | ------: | ------------------- | ---------------------: |
|              1 | Supabase  |                   794 |      157 |      324 |     0 % | No disponible       |              USD 25.00 |
|              2 | Heroku    |                   991 |      165 |      337 |     0 % | 129 s               |              USD 14.00 |
|              3 | Render    |                12 810 |      215 |      355 |     0 % | No disponible       |              USD 19.26 |

Supabase y Render se midieron a las 19:01 UTC y Heroku a las 20:00 UTC. En la segunda ejecución, las peticiones a Supabase y Render fallaron antes de guardar sus resultados. El orden por p95 combina ambas capturas. Faltan cinco proveedores. La duración de Heroku corresponde al trabajo completo de GitHub Actions.

## Método

- Se consulta `GET /platforms` para medir el primer request y la carga.
- El primer request se registra como inicio en frío; puede no representar un inicio realmente frío
  si el servicio recibió tráfico poco antes.
- La carga usa 10 conexiones concurrentes durante 30 segundos, repetida tres veces por proveedor.
- p50 y p95 se calculan sobre las latencias observadas en las tres ejecuciones. Los errores incluyen
  respuestas no 2xx y errores de conexión.
- El costo se consulta a `POST /estimate` para 1 instancia, 20 GB de transferencia, 100 minutos de
  build y los entornos QA y producción. Es una estimación de la aplicación, no una cotización del
  proveedor.
- La región no se registró en esta ejecución, así que las latencias no deben compararse como una
  prueba controlada entre regiones.

Para repetir la medición, configura las URLs de las APIs de producción en `scripts/benchmark/run.ts`
y ejecuta `pnpm benchmark`. El script actualiza `results.json`.
