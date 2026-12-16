# Arquitectura del Monorepo

`deployMP` está organizado como un monorepo con **Turborepo** y **pnpm workspaces** (`apps/*` y `packages/*`).

## Estructura

| Ruta                 | Nombre del paquete     | Responsabilidad                                                  |
| -------------------- | ---------------------- | ---------------------------------------------------------------- |
| `apps/web`           | `web`                  | Frontend React + Vite                                            |
| `apps/api`           | `api`                  | API HTTP con Fastify                                             |
| `packages/core-data` | `@deploypmp/core-data` | Tipos, catálogo de plataformas y estimador de costos compartidos |
| `packages/config`    | `@deploypmp/config`    | Configuración compartida del monorepo                            |
| `infra`              | —                      | Infraestructura y Dockerfiles                                    |

## Regla de dependencias e imports

- **`apps` pueden importar `packages`**: las aplicaciones (`web`, `api`) consumen paquetes compartidos mediante dependencias `workspace:*` (por ejemplo, `@deploypmp/core-data`).
- **`packages` nunca importan `apps`**: ningún paquete dentro de `packages/*` puede importar ni depender de código o paquetes dentro de `apps/*`.
- **`apps/web/amplify` importa `apps/api`**: la función Gen 2 en `apps/web/amplify` importa `buildApp` desde `api/app` (`app -> app`, permitido por la regla).

```text
apps/web  ──┐
            ├──▶ packages/core-data, packages/config
apps/api  ──┘
```
