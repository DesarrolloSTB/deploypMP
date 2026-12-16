# Ramas y entornos

Convenciones de ramas, entornos de GitHub y secretos para `deployMP`.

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
