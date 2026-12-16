# Ramas y entornos

Convenciones de ramas, entornos de GitHub y secretos para `deployMP`.

## Protección de ramas `qa` y `main`

`qa` y `main` son ramas protegidas: ningún cambio entra por push directo.

- **PR obligatorio**: todo cambio llega mediante pull request revisado.
- **Status check `ci` obligatorio**: el workflow `.github/workflows/ci.yml` debe
  pasar antes de fusionar.
- **Force push deshabilitado**: no se permite `git push --force` ni reescribir el
  historial de la rama.
