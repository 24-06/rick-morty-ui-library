# Bitácora de Desarrollo — `DEVELOPMENT_LOG.md`

Registro ordenado del proceso de construcción, decisiones técnicas, **uso transparente de herramientas de IA**, y retos resueltos para **UI Component Library & Rick & Morty Explorer**.

> **Nota sobre uso de IA:** Durante el desarrollo se utilizó un **asistente de IA** como apoyo de análisis, diseño, generación de código y auditoría. Cada propuesta fue revisada, ajustada a los requisitos de la prueba y verificada mediante compilación estricta (`ng build ui-lib`, `ng build demo-app`), auditoría estática y pruebas manuales en el navegador.

---

## Resumen de uso de IA

| # | Etapa | Objetivo | Verificación aplicada |
|---|---|---|---|
| 1 | Día 1 | Análisis del enunciado, plan de 4 días y configuración base del workspace | `ng build ui-lib` + verificación de Tailwind `3.4.19` |
| 2 | Día 2 | Implementación de `<ui-button>`, `<ui-card>`, `<ui-select>` y `<ui-table>` | `ng build ui-lib` (Ivy partial compilation) |
| 3 | Día 3 | Servicio con Signals (`RickMortyExplorerService`) y UI de `demo-app` | `ng build demo-app` (con y sin `dist/ui-lib`) + auditoría estática |
| 4 | Día 4 | `README.md` en español con tablas de API, revisión visual y guion del video | Verificación manual en `http://localhost:4200/` |

---

## Día 1 — Configuración del Workspace y Arquitectura Base

### Decisiones técnicas tomadas
1. **Angular 19.2 con workspace multi-proyecto** (`--create-application=false`):
   - Separación clara entre `projects/ui-lib` (librería publicable con `ng-packagr 19.2.2`) y `projects/demo-app` (aplicación consumidora).
   - Se eligió Angular 19 porque ya ofrece de forma estable la Signals API completa (`input()`, `output()`, `model()`), es compatible con Node `v22.19.0` y funciona sin fricción con Tailwind CSS v3.
2. **Tailwind CSS v3 (`3.4.19`)**:
   - Se fijó explícitamente la rama v3 (`tailwindcss@^3.4.17`) en `package.json` para evitar instalar v4 (restricción obligatoria de la prueba).
   - `tailwind.config.js` escanea tanto `projects/demo-app/src/**/*.{html,ts}` como `projects/ui-lib/src/**/*.{html,ts}` para que todas las clases de la librería se compilen en la app demo.
3. **Resolución de `ui-lib` en `tsconfig.json`**:
   - Se configuró `"paths": { "ui-lib": ["./dist/ui-lib", "./projects/ui-lib/src/public-api.ts"] }`.
   - `demo-app` importa únicamente desde `'ui-lib'` (nunca rutas internas) y funciona tanto con el paquete compilado (`dist/ui-lib`) como al ejecutar `npm install && ng serve demo-app` en un clon limpio.
4. **Tipado estricto y prefijo propio `ui-`**:
   - `strict: true`, `strictTemplates: true`, `strictInputAccessModifiers: true` y `noPropertyAccessFromIndexSignature: true`.
   - Se definieron modelos genéricos en `projects/ui-lib/src/lib/models/` e interfaces de dominio (`Character`, `Episode`, `Location`, `ApiResponse<T>`) en `projects/demo-app/src/app/models/rick-morty.models.ts`.

### Registro de uso de IA — Día 1
- **Herramienta:** Asistente de IA
- **Solicitud / prompt formulado:** *«Analizar los requisitos de la prueba técnica, identificar restricciones y puntos críticos, y definir un plan de trabajo paso a paso para 4 días con el fin de entregar el repositorio y el video explicativo sin errores.»*
- **Qué se aceptó y por qué:**
  - El desglose de los 7 criterios de evaluación y el plan en 4 días.
  - La elección de Angular 19.2 + Tailwind CSS v3 y la estructura de workspace sin aplicación raíz por defecto.
  - La detección temprana de particularidades de la Rick and Morty API (`404` cuando no hay coincidencias y filtro `?status=` soportado únicamente por `/character`).
- **Qué se rechazó o modificó:**
  - Se mantuvo el PDF original fuera de la carpeta `rick-morty-ui-workspace/` para no versionar el enunciado en GitHub.
  - Se reemplazó el `projects/ui-lib/README.md` autogenerado en inglés por una versión breve en español para mantener consistencia documental.
  - Se renombró la rama inicial `master` a `main` antes del primer `git push`.

### Retos y soluciones
- **Bandera `--skip-tests` no soportada en `ng generate library`:** Angular CLI 19 arrojó `Unknown argument: skip-tests`. Se generó la librería sin esa bandera, se eliminaron los archivos boilerplate (`ui-lib.component.*`, `ui-lib.service.*`) y se aplicó `--skip-tests=true` únicamente en `demo-app`.
- **Disco `C:` lleno (`0,00 GB` libres) durante `npm install`:** Se canceló la instalación de inmediato para evitar corrupción de `node_modules`. Tras medir carpetas temporales (`npm-cache`: 0,72 GB y `%TEMP%`: 1,83 GB), se ejecutó `npm cache clean --force` y se eliminaron únicamente archivos temporales no bloqueados en `%TEMP%`, recuperando **2,25 GB** antes de completar `npm install`.
- **Angular CLI no instalado globalmente:** Se usó `npx @angular/cli@19` para inicializar el workspace; todos los comandos del proyecto corren con el `@angular/cli` local vía `npm start` o `npx ng`.

---

## Día 2 — Librería de Componentes (`projects/ui-lib`)

### Decisiones técnicas tomadas
1. **Signals API + `OnPush` en los 4 componentes:**
   - Cero decoradores `@Input()` / `@Output()`.
   - Uso de `input.required<T>()` en `label` (`<ui-button>`), `title` (`<ui-card>`) y `columns` (`<ui-table>`) para validar contratos obligatorios en compilación.
2. **Diseño de cada componente:**
   - **`<ui-button>`:** clases dinámicas y bloqueo de interacción con `computed()`, `type="button"` por defecto, `aria-busy` y spinner SVG inline en `loading`.
   - **`<ui-card>`:** header implementado como `<button type="button">` semántico (accesible con `Enter` / `Space`) y proyección con `<ng-content />`.
   - **`<ui-select>`:** IDs únicos (`nextSelectId`) conectando `<label>` y `<select>`, binding directo con `[value]="value() ?? ''"` y `(change)` sin `ngModel` (permite resetear desde el padre con `value.set(null)` sin desincronizaciones) y emisión del `SelectOption` completo mediante `selectionChange`.
   - **`<ui-table>`:** genérica (`TableComponent<T extends object>`), `getCellValue(row, key)` usando `unknown` y *type narrowing* estricto (cero `any`), composición interna con `<ui-button>` para `Ver` y `Eliminar`, y los tres estados requeridos (`errorMessage`, skeleton `loading` de 6 filas y `emptyMessage`).

### Registro de uso de IA — Día 2
- **Herramienta:** Asistente de IA
- **Solicitud / prompt formulado:** *«Implementar los cuatro componentes de `ui-lib` (`<ui-button>`, `<ui-card>`, `<ui-select>` y `<ui-table>` genérica) usando Angular 19 standalone, `OnPush`, Signals API (`input`, `output`, `model`), Tailwind CSS v3, tipado estricto sin `any` y JSDoc.»*
- **Qué se aceptó y por qué:**
  - La arquitectura `standalone: true` + `ChangeDetectionStrategy.OnPush`, el cálculo reactivo de clases Tailwind con `computed()` y la composición interna de `<ui-button>` dentro de `<ui-table>`.
  - El *type narrowing* sobre `unknown` en `getCellValue` para garantizar tipado estricto sin `any`.
- **Qué se rechazó o modificó:**
  - Se tradujeron los textos visibles por defecto de `<ui-select>` y `<ui-table>` de inglés a español (`Selecciona una opción`, `Acciones`, `Ver`, `Eliminar`, `No se encontraron registros.`, `Error al cargar los datos`) para mantener coherencia con el idioma del enunciado.
  - Se evitó inspeccionar propiedades de dominio (como `origin.name`) dentro de `<ui-table>` para preservar su desacoplamiento total.

### Retos y soluciones
- **Exportación limpia:** Todos los componentes y modelos se re-exportaron únicamente desde `projects/ui-lib/src/public-api.ts` y se verificó la compilación en modo *Ivy partial compilation* con `ng build ui-lib` (sin errores ni warnings).

---

## Día 3 — Servicio con Signals e Integración en `demo-app`

### Decisiones técnicas tomadas
1. **Servicio centralizado (`RickMortyExplorerService`):**
   - Administra el estado mediante signals privadas expuestas con `.asReadonly()` y `computed()`.
   - Cancela peticiones anteriores en vuelo (`this.activeRequest?.unsubscribe()`) ante cambios rápidos de recurso o filtro para evitar *race conditions*.
   - Ningún componente inyecta ni llama a `HttpClient`.
2. **Tablas estrictamente tipadas con `@switch`:**
   - `AppComponent` renderiza `<ui-table>` por recurso con `TableColumn<Character>[]`, `TableColumn<Episode>[]` y `TableColumn<Location>[]`, evitando casts inseguros (`as unknown as ...`) y manteniendo inferencia estricta en `rows` y `actionTriggered`.
3. **Comportamiento real de la Rick and Morty API:**
   - Solo `/character` soporta `?status=alive|dead|unknown`. Al cambiar a `Episodes` o `Locations`, el filtro se resetea a `null`, se deshabilita y muestra un aviso informativo.
   - HTTP `404` se interpreta como ausencia de resultados (**empty state**), reservando el estado rojo de error para fallos reales de red o servidor.
4. **Modales y confirmación de acciones:**
   - Modal de detalle construido con `<ui-card elevation="raised">` + `<ng-content>`, mostrando todos los campos según el tipo de recurso y conectando `(headerClicked)`.
   - Modal de confirmación al pulsar `Eliminar`: retira la fila del estado local y muestra un banner confirmando la emisión de `delete` (la API pública es de solo lectura).
   - Ambos modales cierran con botón, clic en el backdrop y tecla `Escape`.

### Registro de uso de IA — Día 3
- **Herramienta:** Asistente de IA
- **Solicitud / prompt formulado:** *«Construir el servicio de estado con Signals para consumir la Rick and Morty API y desarrollar `demo-app` integrando los cuatro componentes de `ui-lib`, modal de detalle con `<ng-content>`, confirmación de eliminación y auditoría de convenciones.»*
- **Qué se aceptó y por qué:**
  - El patrón de signals privadas con `.asReadonly()`, la cancelación de peticiones con `Subscription.unsubscribe()`, el uso de `@switch` por recurso y los *type guards* (`isCharacter`, `isEpisode`, `isLocation`) para proyectar cada vista de detalle en `<ng-content>`.
- **Qué se rechazó o modificó:**
  - Se descartó enviar `?status=` a `/episode` y `/location` porque la API oficial no filtra esos endpoints por estado; en su lugar se deshabilita el selector con un mensaje claro.
  - Se corrigió el script de auditoría para usar `Get-ChildItem -Recurse` en PowerShell, ya que el glob inicial `projects\**\*.ts` no cubría todos los subdirectorios.

### Retos y soluciones
- **Prueba de clonado limpio sin `dist/ui-lib`:** Se renombró temporalmente `dist/ui-lib`, se ejecutó `ng build demo-app` (exit code `0`, bundle inicial `240.94 kB` / `68.16 kB` comprimido) y se restauró `dist/ui-lib`, confirmando que `npm install && ng serve demo-app` funciona desde el primer intento.
- **Auditoría estática de los 14 archivos `.ts` en `projects/`:** `0` usos de `any`, `0` decoradores `@Input()` / `@Output()`, `0` imports internos de `ui-lib`, `HttpClient` únicamente en `app.config.ts` y `RickMortyExplorerService`, y `standalone: true` + `OnPush` en los 5 componentes.
- **Endpoints verificados en vivo:** `/character` (`826`), `/character?status=alive` (`439`), `/episode` (`51`) y `/location` (`126`).

---

## Día 4 — Documentación Final, Revisión Visual y Video Explicativo

### Decisiones técnicas tomadas
1. **`README.md` completo en español:** arquitectura, convenciones, instalación y ejecución, tablas de API completas por componente (`inputs`, `outputs`, `model`, modelos y ejemplos HTML) y decisiones de diseño.
2. **Validación manual en vivo (`http://localhost:4200/`):** se probó la carga inicial en `Characters`, filtros `status`, reseteo y bloqueo en `Episodes` / `Locations`, modal de detalle (`<ng-content>` + `headerClicked`), confirmación de eliminación con banner de feedback y vista responsiva.

### Registro de uso de IA — Día 4
- **Herramienta:** Asistente de IA
- **Solicitud / prompt formulado:** *«Completar el `README.md` en español con tablas de API y ejemplos HTML, revisar la organización de `DEVELOPMENT_LOG.md`, levantar la app demo para verificación visual y preparar un guion para el video explicativo.»*
- **Qué se aceptó y por qué:** La documentación detallada por componente, la tabla resumen de uso de IA y la guía estructurada para presentar el video explicativo.
- **Qué se rechazó o modificó:** Se contrastaron todos los nombres de inputs, outputs, tipos y valores por defecto contra el código fuente real, y se reorganizaron los registros de IA para que cada entrada incluya herramienta, contexto del prompt, decisiones aceptadas y ajustes realizados.

### Retos y soluciones
- **Acceso local en Windows:** Se inició `npx ng serve demo-app --port 4200` en un proceso persistente accesible desde el navegador local para la revisión visual y la grabación del video explicativo.
