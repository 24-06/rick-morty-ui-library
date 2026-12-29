# ui-lib

Librería de componentes Angular **standalone** con `ChangeDetectionStrategy.OnPush`, **Signals API** (`input()`, `output()`, `model()`) y estilos con **Tailwind CSS v3**.

## Componentes

- `<ui-button>` — Botón con variantes (`primary`, `secondary`, `danger`), tamaños (`sm`, `md`, `lg`), estado `disabled` y `loading` con spinner.
- `<ui-card>` — Tarjeta con título, subtítulo opcional, elevación (`flat`, `raised`, `outlined`), evento `headerClicked` y proyección `<ng-content>`.
- `<ui-select>` — Selector con two-way binding (`model()`), `placeholder`, estado `loading`, `disabled` y evento `selectionChange`.
- `<ui-table>` — Tabla genérica tipada con skeleton loading, estado vacío, estado de error y acciones `view` / `delete`.

## Compilación

```bash
ng build ui-lib
```

La documentación completa, instalación y ejemplos de uso están en el [README principal](../../README.md).
