# Ramas y entornos

Convenciones de ramas, entornos de GitHub y secretos para `deployMP`.

## Flujo de ramas

```text
feature/DEP-XX-descripcion --PR--> qa --PR--> main
```

1. Cada tarea se desarrolla en una rama `tipo/DEP-XX-descripcion`, creada desde
   `qa` (por ejemplo `docs/DEP-20-branching-environments`).
2. Pull request de la rama de feature hacia `qa`. `qa` es la fuente del entorno
   de QA.
3. Cuando QA valida, pull request de `qa` hacia `main`. `main` es la fuente de
   producción.

No hay rama `develop` separada: `qa` cumple ese rol. La rama `dev` existe hoy en
el remoto y queda pendiente que el equipo decida retirarla.

## Protección de ramas `qa` y `main`

`qa` y `main` son ramas protegidas: ningún cambio entra por push directo.

- **PR obligatorio**: todo cambio llega mediante pull request revisado.
- **Status check `ci` obligatorio**: el workflow `.github/workflows/ci.yml` debe
  pasar antes de fusionar.
- **Force push deshabilitado**: no se permite `git push --force` ni reescribir el
  historial de la rama.

## GitHub Environments

| Entorno | Rama | Reglas |
| --- | --- | --- |
| `qa` | `qa` | Despliegue del build de QA |
| `production` | `main` | 1 revisor obligatorio antes de desplegar |

Los workflows de despliegue leen sus credenciales del entorno correspondiente,
no de secretos de repositorio.

## Secretos

Todos los tokens de proveedores (hosting, base de datos, APIs externas) van como
secretos de **environment**; nunca en el repositorio.

- `QA_*` en el entorno `qa` y `PROD_*` en el entorno `production`.
- Los `.env` locales están en `.gitignore`; solo se versionan plantillas sin
  valores reales.
- Las variables `VITE_*` acaban en el build público: no sirven para secretos.

## Convención de commits

`type(scope): DEP-XX descripción`

- `type`: `feat`, `fix`, `docs`, `chore`, `refactor`, `test`, `ci`.
- `scope`: área afectada (`web`, `api`, `core-data`, `infra`, `branching`).
- `DEP-XX`: clave de Jira justo después de los dos puntos, sin corchetes.

Ejemplo: `docs(branching): DEP-79 document qa/main branch protection`

## Pasos manuales

Checklist del administrador del repositorio; se ejecuta una sola vez a mano:

1. Crear la rama `qa` desde `main`.
2. Crear rulesets para `qa` y `main` con PR obligatorio, status check `ci`
   obligatorio y force push deshabilitado.
   - El check `ci` solo aparece seleccionable después de que el workflow de CI
     haya corrido al menos una vez sobre la rama.
3. Crear los environments `qa` (rama `qa`) y `production` (rama `main`, 1
   revisor obligatorio).
   - Los revisores requeridos en un repositorio privado necesitan plan Team o
     Pro.
4. Cargar los placeholders de secretos en cada environment (`QA_*`, `PROD_*`)
   con los valores reales de cada proveedor.
