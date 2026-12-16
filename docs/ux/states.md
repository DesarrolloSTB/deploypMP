# Loading, error and empty states

Components: `apps/web/src/components/Status.tsx` (DEP-65).
The same states are used in every view, inside the area that is loading.

## Loading

```text
+--------------------------------------------+
|  (o)  Cargando plataformas...              |   role="status", aria-live="polite"
+--------------------------------------------+     spinner is aria-hidden
```

## Error

```text
+--------------------------------------------+
| No se pudieron cargar las plataformas.     |   role="alert"
| No se pudo conectar con la API. Comprueba  |
| que el servicio esté en ejecución.         |
| [Reintentar]                               |   only when the error can be retried
+--------------------------------------------+   (no connection or 5xx)
```

## Empty

```text
+--------------------------------------------+
| No hay plataformas que coincidan con tu    |   shown when search or category
| búsqueda.                                  |   leave no results
+--------------------------------------------+
```

## Messages per view

| View | Loading | Error title |
| --- | --- | --- |
| `/` | Cargando plataformas... | No se pudieron cargar las plataformas. |
| `/estimate` | Calculando... | No se pudo calcular la estimación. |
| `/platforms/:id` | Cargando plataforma... | No se pudo mostrar la plataforma. |
