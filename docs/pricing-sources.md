# Comparativa y fuentes de precios

Precios en USD, sin impuestos, consultados el **2026-12-16**. Los datos que usa la aplicación están en
`packages/core-data/src/platforms.ts`.

**Producción** es el plan de pago más barato para un servicio pequeño que no se suspende.

## Servicios

| Proveedor                 | Frontend | Backend      | Base de datos   | Archivos       | Docker | Plan gratis           |
| ------------------------- | -------- | ------------ | --------------- | -------------- | ------ | --------------------- |
| Vercel                    | Sí       | Funciones    | Por Marketplace | Blob           | Sí (1) | Sí, uso no comercial  |
| Netlify                   | Sí       | Funciones    | Sí              | Blobs (beta)   | No (2) | Sí, 300 créditos      |
| Render                    | Sí       | Servicio web | Sí              | Discos de pago | Sí     | Sí, se duerme         |
| Railway                   | Sí       | Servicio web | Sí              | Volumen/bucket | Sí     | Sí, USD 5 de uso      |
| Heroku                    | Sí       | Dyno         | Sí              | No             | Sí     | No                    |
| DigitalOcean App Platform | Sí       | Contenedor   | Sí              | Spaces, aparte | Sí     | Solo sitios estáticos |
| AWS Amplify Gen 2         | Sí       | Funciones    | Sí              | Amazon S3      | No (2) | Sí, con cuotas        |
| Supabase                  | No       | Edge (Deno)  | Sí              | Sí             | No (2) | Sí, 2 proyectos       |

1. En beta: la imagen corre como función sin estado.
2. No encontramos soporte para imágenes propias en las páginas oficiales consultadas.

## Costos

| Proveedor                 | Entrada | Producción   | Transferencia incluida | GB adicional  | Minuto de build      |
| ------------------------- | ------- | ------------ | ---------------------- | ------------- | -------------------- |
| Vercel                    | 0       | 20 (Pro)     | 1 000 GB               | 0.15          | Desde 0.007          |
| Netlify                   | 0       | 9 (Personal) | 50 GB (3)              | 0.20 (3)      | No se publica        |
| Render                    | 0       | 7 (512 MB)   | 5 GB                   | 0.15          | 500 gratis, 0.005    |
| Railway                   | 0       | 5 (Hobby)    | Usa el crédito de 5    | 0.05          | Gratis               |
| Heroku                    | 5       | 7 (Basic)    | 2 000 GB               | No se publica | No se publica        |
| DigitalOcean App Platform | 0       | 5 (512 MiB)  | 50 GiB                 | 0.02          | No encontrado        |
| AWS Amplify Gen 2         | 0       | 20 (Pro)     | 1 000 GB               | Sin cargo     | Usa horas de cómputo |
| Supabase                  | 0       | 25 (Pro)     | 250 GB                 | 0.09          | No aplica            |

3. Cálculo propio: 1 000 créditos a 20 por GB, y USD 5 por cada 500 créditos adicionales.

## Cuándo usar cada uno

| Proveedor                 | Conviene para                                  | No conviene para                      |
| ------------------------- | ---------------------------------------------- | ------------------------------------- |
| Vercel                    | Frontend React o Next.js con previews          | Uso comercial en el plan gratis       |
| Netlify                   | Sitios estáticos y Jamstack                    | Desplegar una imagen Docker propia    |
| Render                    | API y web sencillas con proceso permanente     | Respuesta inmediata en el plan gratis |
| Railway                   | Prototipos con varios servicios                | Facturas fijas                        |
| Heroku                    | Apps tradicionales con add-ons                 | Pruebas sin presupuesto               |
| DigitalOcean App Platform | Contenedores baratos y con precio fijo         | Backend gratis                        |
| AWS Amplify Gen 2         | Frontend que usa servicios de AWS              | Contenedores propios                  |
| Supabase                  | PostgreSQL, autenticación y archivos ya listos | Alojar el frontend o una API Node.js  |

## Fuentes

| Proveedor                 | Páginas oficiales                                                                                                                                                                                                                                                                                                       |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Vercel                    | [Precios](https://vercel.com/pricing), [plan Hobby](https://vercel.com/docs/plans/hobby), [CDN](https://vercel.com/docs/manage-cdn-usage) (4), [contenedores](https://vercel.com/docs/functions/container-images) (4), [términos](https://vercel.com/legal/terms) (4)                                                   |
| Netlify                   | [Precios](https://www.netlify.com/pricing/), [créditos](https://docs.netlify.com/manage/billing/billing-for-credit-based-plans/credit-based-pricing-plans/), [pausa por límite](https://docs.netlify.com/manage/accounts-and-billing/billing/billing-for-credit-based-plans/billing-faq-for-credit-based-plans/) (4)    |
| Render                    | [Precios](https://render.com/pricing), [plan gratis](https://render.com/docs/free), [discos](https://render.com/docs/disks)                                                                                                                                                                                             |
| Railway                   | [Precios](https://railway.com/pricing), [planes](https://docs.railway.com/reference/pricing/plans), [Dockerfiles](https://docs.railway.com/builds/dockerfiles) (4)                                                                                                                                                      |
| Heroku                    | [Precios](https://www.heroku.com/pricing/), [dynos Eco](https://devcenter.heroku.com/articles/eco-dyno-hours), [tamaños](https://devcenter.heroku.com/articles/dyno-sizes), [límites](https://devcenter.heroku.com/articles/limits), [Docker](https://devcenter.heroku.com/articles/container-registry-and-runtime) (4) |
| DigitalOcean App Platform | [Precios](https://www.digitalocean.com/pricing/app-platform), [precios generales](https://www.digitalocean.com/pricing), [límites](https://docs.digitalocean.com/products/app-platform/details/limits/) (4), [Spaces](https://docs.digitalocean.com/products/spaces/details/pricing/) (4)                               |
| AWS Amplify Gen 2         | [Precios](https://aws.amazon.com/amplify/pricing/), [cuotas](https://docs.aws.amazon.com/amplify/latest/userguide/quotas-chapter.html)                                                                                                                                                                                  |
| Supabase                  | [Precios](https://supabase.com/pricing), [límites de Edge Functions](https://supabase.com/docs/guides/functions/limits), [facturación](https://supabase.com/docs/guides/platform/billing-on-supabase)                                                                                                                   |

4. Consultada mediante los resultados del buscador, no abriendo la página. Conviene confirmarla antes de
   contratar.
