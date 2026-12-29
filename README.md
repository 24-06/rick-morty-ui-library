# UI Component Library & Rick & Morty Explorer

Workspace de **Angular 19** con **TypeScript estricto** y **Tailwind CSS v3** que reúne una librería propia de componentes reutilizables (`ui-lib`) y una aplicación demo (`demo-app`) inspirada en el universo de **Rick & Morty**.

---

## Arquitectura del proyecto

```text
rick-morty-ui-workspace/
├── projects/
│   ├── ui-lib/                          # Librería publicable de componentes (prefijo ui-)
│   │   ├── ng-package.json
│   │   ├── package.json
│   │   └── src/
│   │       ├── public-api.ts            # Única entrada pública de la librería
│   │       └── lib/
│   │           ├── models/              # Interfaces y tipos reutilizables
│   │           │   ├── button.models.ts
│   │           │   ├── card.models.ts
│   │           │   ├── select.models.ts
│   │           │   └── table.models.ts
│   │           └── components/
│   │               ├── button/button.component.ts
│   │               ├── card/card.component.ts
│   │               ├── select/select.component.ts
│   │               └── table/table.component.ts
│   └── demo-app/                        # App demo que consume exclusivamente 'ui-lib'
│       └── src/app/
│           ├── app.config.ts            # Configura provideHttpClient()
│           ├── app.component.ts         # Componente raíz (Standalone + OnPush)
│           ├── app.component.html       # Explorer responsivo y modales
│           ├── models/
│           │   └── rick-morty.models.ts # Interfaces Character, Episode, Location, ApiResponse
│           └── services/
│               └── rick-morty-explorer.service.ts  # Estado global con Signals + HTTP
├── angular.json
├── package.json
├── tailwind.config.js                   # Tailwind CSS v3 escaneando ui-lib y demo-app
├── tsconfig.json                        # strict: true + paths alias hacia ui-lib
├── DEVELOPMENT_LOG.md                   # Bitácora de decisiones, IA y retos
└── README.md
```

### Convenciones aplicadas

- **Standalone + `ChangeDetectionStrategy.OnPush`** en todos los componentes.
- **Signals API** (`input()`, `output()`, `model()`, `signal()`, `computed()`) — cero `@Input()` / `@Output()`.
- **Prefijo consistente `ui-`** en los cuatro componentes de la librería.
- **API pública limpia**: `demo-app` importa únicamente desde `'ui-lib'`, nunca desde rutas internas.
- **Tipado estricto**: `strict: true`, `strictTemplates: true` y **cero `any`**.
- **Sin librerías externas de UI**: estilos implementados con **Tailwind CSS v3 (`3.4.19`)**.
- **Estado desacoplado**: ningún componente realiza llamadas HTTP directas; todo se gestiona en `RickMortyExplorerService`.

---

## Requisitos previos

- **Node.js** `18.19+` / `20.11+` / `22+`
- **npm** `10+`

## Instalación y ejecución

1. Instala las dependencias:

   ```bash
   npm install
   ```

2. Levanta la aplicación demo:

   ```bash
   ng serve demo-app
   ```

   *(Si no tienes Angular CLI global, usa `npm start` o `npx ng serve demo-app`.)*

3. Abre [http://localhost:4200](http://localhost:4200) en tu navegador.

### Otros scripts útiles

```bash
npm run build:lib    # Compila projects/ui-lib en dist/ui-lib
npm run build:demo   # Compila projects/demo-app en dist/demo-app
npm run build        # Compila ambos proyectos en orden
```

---

## API de Componentes (`ui-lib`)

Todos los componentes y modelos se importan desde `'ui-lib'`:

```ts
import {
  ButtonComponent,
  CardComponent,
  SelectComponent,
  TableComponent,
  ButtonSize,
  ButtonVariant,
  CardElevation,
  SelectOption,
  TableAction,
  TableColumn,
} from 'ui-lib';
```

### 1. `<ui-button>`

Botón reutilizable con soporte para variantes visuales, tamaños, estado deshabilitado y spinner inline durante `loading`.

| Tipo | Nombre | Tipo TS | Default | Descripción |
|---|---|---|---|---|
| `input()` | `label` | `string` | *(requerido)* | Texto visible del botón |
| `input()` | `variant` | `ButtonVariant` (`'primary' \| 'secondary' \| 'danger'`) | `'primary'` | Estilo visual del botón |
| `input()` | `size` | `ButtonSize` (`'sm' \| 'md' \| 'lg'`) | `'md'` | Escala de tamaño del botón |
| `input()` | `disabled` | `boolean` | `false` | Bloquea la interacción |
| `input()` | `loading` | `boolean` | `false` | Muestra spinner inline y bloquea el clic |
| `output()` | `clicked` | `void` | — | Se emite solo si no está `disabled` ni `loading` |

**Ejemplo HTML:**

```html
<ui-button
  label="Recargar"
  variant="primary"
  size="md"
  [disabled]="false"
  [loading]="isLoading()"
  (clicked)="reload()"
/>
```

---

### 2. `<ui-card>`

Contenedor visual con header clickeable accesible por teclado, subtítulo opcional, elevación configurable y proyección `<ng-content>`.

| Tipo | Nombre | Tipo TS | Default | Descripción |
|---|---|---|---|---|
| `input()` | `title` | `string` | *(requerido)* | Título mostrado en el header |
| `input()` | `subtitle` | `string \| null` | `null` | Subtítulo opcional bajo el título |
| `input()` | `elevation` | `CardElevation` (`'flat' \| 'raised' \| 'outlined'`) | `'outlined'` | Estilo visual del contenedor |
| `output()` | `headerClicked` | `void` | — | Se emite al hacer clic o activar el header |
| `ng-content` | — | — | — | Proyecta contenido arbitrario en el body |

**Ejemplo HTML:**

```html
<ui-card
  title="Rick Sanchez"
  subtitle="Human · Alive"
  elevation="raised"
  (headerClicked)="onHeaderClick()"
>
  <p>Contenido proyectado vía ng-content.</p>
</ui-card>
```

---

### 3. `<ui-select>`

Selector desplegable accesible con two-way binding mediante `model()`, estado de carga skeleton/spinner y emisión del objeto completo al cambiar.

| Tipo | Nombre | Tipo TS | Default | Descripción |
|---|---|---|---|---|
| `input()` | `options` | `SelectOption[]` | `[]` | Lista de opciones `{ label, value }` |
| `input()` | `label` | `string` | `''` | Etiqueta visible vinculada al control |
| `input()` | `placeholder` | `string` | `'Selecciona una opción'` | Texto mostrado cuando no hay selección |
| `input()` | `loading` | `boolean` | `false` | Muestra skeleton/spinner y bloquea interacción |
| `input()` | `disabled` | `boolean` | `false` | Bloquea el selector |
| `model()` | `value` | `string \| null` | `null` | Two-way binding del valor seleccionado |
| `output()` | `selectionChange` | `SelectOption` | — | Emite el objeto `{ label, value }` completo al cambiar |

**Modelo `SelectOption`:**

```ts
export interface SelectOption {
  label: string;
  value: string;
}
```

**Ejemplo HTML:**

```html
<ui-select
  label="Recurso"
  placeholder="Selecciona un recurso"
  [options]="resourceOptions"
  [(value)]="selectedResource"
  [loading]="false"
  (selectionChange)="onResourceChange($event)"
/>
```

---

### 4. `<ui-table>`

Tabla genérica y agnóstica al dominio (`TableComponent<T extends object>`) con skeleton loading, estado vacío ilustrativo, alerta de error visible y acciones `view` / `delete`.

| Tipo | Nombre | Tipo TS | Default | Descripción |
|---|---|---|---|---|
| `input()` | `columns` | `TableColumn<T>[]` | *(requerido)* | Definición de columnas `{ key, header }` |
| `input()` | `rows` | `T[]` | `[]` | Arreglo genérico de registros a renderizar |
| `input()` | `loading` | `boolean` | `false` | Muestra 6 filas skeleton animadas |
| `input()` | `emptyMessage` | `string` | `'No se encontraron registros.'` | Mensaje cuando `rows` está vacío |
| `input()` | `errorMessage` | `string \| null` | `null` | Mensaje de error de red visible en la tabla |
| `output()` | `actionTriggered` | `TableAction<T>` | — | Emite `{ action: 'view' \| 'delete', row: T }` |

**Modelos `TableColumn<T>` y `TableAction<T>`:**

```ts
export interface TableColumn<T extends object = Record<string, unknown>> {
  key: keyof T & string;
  header: string;
}

export type TableActionType = 'view' | 'delete';

export interface TableAction<T = Record<string, unknown>> {
  action: TableActionType;
  row: T;
}
```

**Ejemplo HTML:**

```html
<ui-table
  [columns]="characterColumns"
  [rows]="characters()"
  [loading]="loading()"
  emptyMessage="No se encontraron personajes."
  [errorMessage]="error()"
  (actionTriggered)="onTableAction($event)"
/>
```

---

## Decisiones de diseño relevantes

1. **Resolución directa y empaquetable de `ui-lib`:** En `tsconfig.json`, el alias `"ui-lib"` apunta primero a `./dist/ui-lib` y como respaldo a `./projects/ui-lib/src/public-api.ts`. Esto garantiza que `demo-app` nunca haga imports internos y que funcione tanto tras ejecutar `ng build ui-lib` como en un clon limpio corriendo directamente `npm install && ng serve demo-app`.
2. **Estado centralizado con Signals y cancelación de peticiones:** `RickMortyExplorerService` mantiene signals privadas expuestas con `.asReadonly()`, cancela peticiones en vuelo con `unsubscribe()` ante cambios rápidos y mantiene cero llamadas HTTP dentro de los componentes.
3. **Filtro `status` fiel a la API real:** En la [Rick and Morty API](https://rickandmortyapi.com/documentation), solo `/character` soporta `?status=alive|dead|unknown`. Al cambiar a `Episodes` o `Locations`, el filtro se reinicia automáticamente a `null`, se deshabilita y se explica el motivo al usuario.
4. **Diferenciación entre `404` (vacío) y error real:** La API responde HTTP `404` cuando un filtro no arroja coincidencias; el servicio traduce ese caso al **empty state** de `<ui-table>` y reserva el **error state** rojo para fallos reales de red o servidor.
5. **Tipado estricto en `<ui-table>` mediante `@switch`:** En lugar de recurrir a `any` o casts inseguros para mezclar `Character | Episode | Location`, `demo-app` renderiza `<ui-table>` con las columnas y filas tipadas de cada recurso.
6. **Confirmación de eliminación y feedback claro:** Al pulsar `Eliminar`, se abre un modal con `<ui-card>` y `<ui-button>`. Al confirmar, se retira la fila del estado local y se muestra un banner aclarando que la acción `delete` fue emitida (la API pública es de solo lectura).
7. **Accesibilidad:** Header de `<ui-card>` como `<button>` nativo, IDs únicos conectando `<label>` y `<select>` en `<ui-select>`, `aria-busy` en `<ui-button>`, `role="alert"` en errores de tabla y cierre de modales con tecla `Escape`.

---

## Bitácora y uso de IA

El proceso de desarrollo se apoyó en **Antigravity (Gemini)** como herramienta de asistencia técnica. Para mantener el `README.md` limpio y enfocado en la documentación de uso y API, el registro detallado de cada uso de IA (herramienta, prompt, qué se aceptó y por qué, qué se rechazó o modificó), junto con los retos y soluciones, se documenta de forma ordenada en [DEVELOPMENT_LOG.md](./DEVELOPMENT_LOG.md).
