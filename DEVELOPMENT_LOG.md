# Development Log — UI Component Library & Rick & Morty Explorer

Bitácora del proceso de desarrollo, decisiones técnicas, uso de herramientas de IA y retos resueltos.

---

## Día 1 — Configuración del Workspace y Arquitectura Base

### Decisiones técnicas tomadas
1. **Angular 19.2 con workspace multi-proyecto** (`--create-application=false`):
   - Separación estricta entre `projects/ui-lib` (librería publicable con `ng-packagr`) y `projects/demo-app` (aplicación consumidora).
   - Se eligió Angular 19 porque ya ofrece de forma estable la Signals API completa (`input()`, `output()`, `model()`), es compatible con Node 22 y funciona sin fricción con Tailwind CSS v3.
2. **Tailwind CSS v3 (`^3.4.17`)**:
   - Se fijó explícitamente la versión 3 en `package.json` para evitar instalar v4 (restricción explícita de la prueba).
   - `tailwind.config.js` incluye las rutas de `projects/demo-app/src/**/*.{html,ts}` y `projects/ui-lib/src/**/*.{html,ts}` para que todas las clases de utilidad usadas en la librería se compilen en la app demo.
3. **Resolución de `ui-lib` en `tsconfig.json`**:
   - Se configuró `"paths": { "ui-lib": ["./dist/ui-lib", "./projects/ui-lib/src/public-api.ts"] }`.
   - Así, `demo-app` siempre importa exclusivamente desde la API pública (`'ui-lib'`), nunca desde rutas internas. Además, si alguien clona el repo y ejecuta `ng serve demo-app` antes de correr `ng build ui-lib`, la resolución funciona de inmediato, sin sacrificar el build empaquetado con `ng build ui-lib`.
4. **Tipado estricto (cero `any`)**:
   - `strict: true`, `strictTemplates: true`, `strictInputAccessModifiers: true`, `noPropertyAccessFromIndexSignature: true`.
   - Se definieron modelos genéricos para la librería (`TableColumn<T>`, `TableAction<T>`, `SelectOption`, `ButtonVariant`, `ButtonSize`, `CardElevation`) e interfaces de dominio para la API (`Character`, `Episode`, `Location`, `ApiResponse<T>`).
5. **Prefijo propio `ui-`**:
   - Configurado en `angular.json` para `ui-lib` (`<ui-button>`, `<ui-card>`, `<ui-select>`, `<ui-table>`).

### Uso de herramientas de IA

#### Registro 1 — Análisis de requerimientos y diseño del plan de 4 días
- **Prompt utilizado:** *"Deseo hacer esta prueba técnica paso a paso para no tener inconvenientes al momento de mandar la evidencia, y poder hacer bien el video explicativo. Tengo plazo de 4 días empezando desde hoy. Quiero que todo salga bien sin dañar nada. Examina la prueba."*
- **Qué se aceptó y por qué:** La revisión de los 7 criterios de evaluación, el desglose en 4 días, la elección de Angular 19 + Tailwind CSS v3 y la detección temprana de particularidades de la Rick and Morty API (404 cuando no hay resultados y soporte de `?status=` solo en `/character`).
- **Qué se rechazó o modificó:** Se descartó instalar `skip-tests` en `ng generate library` porque Angular CLI 19 no soporta esa bandera para librerías; se optó por crear la librería sin bandera y luego limpiar los archivos boilerplate innecesarios. También se decidió mantener el PDF original fuera de la carpeta del repositorio Git para no versionar el enunciado.

### Retos y soluciones
- **Bandera `--skip-tests` no soportada en `ng generate library`:** El comando falló con `Unknown argument: skip-tests`. Se re-ejecutó sin esa bandera y se aplicó `--skip-tests=true` únicamente en `demo-app`.
- **Disco `C:` al 100% (`0,00 GB` libres) durante `npm install`:** Se detuvo el proceso de inmediato para evitar corrupción de `node_modules`. Se diagnosticó el peso de cachés temporales (`npm-cache` 0,72 GB y `%TEMP%` 1,83 GB), se ejecutó `npm cache clean --force` y se eliminaron únicamente archivos temporales no bloqueados en `%TEMP%`, liberando **2,25 GB** antes de retomar la instalación.
- **Angular CLI no instalado globalmente:** Se utilizó `npx @angular/cli@19` para crear el workspace; los comandos internos funcionan con `@angular/cli` local vía `npx ng` o scripts `npm`.

---

## Día 2 — Librería de Componentes (`projects/ui-lib`)

### Decisiones técnicas tomadas
1. **Signals API en los 4 componentes (`input()`, `output()`, `model()`)**:
   - Cero uso de decoradores `@Input()` / `@Output()`.
   - `input.required<T>()` en propiedades esenciales (`label` en `<ui-button>`, `title` en `<ui-card>`, `columns` en `<ui-table>`) para detectar omisiones en tiempo de compilación con `strictTemplates: true`.
2. **`<ui-button>`**:
   - Estados calculados con `computed()` (`isInteractionBlocked` y `buttonClasses`) para garantizar reactividad mínima bajo `ChangeDetectionStrategy.OnPush`.
   - Usa `type="button"` por defecto, `aria-busy` durante `loading` y spinner SVG inline sin dependencias externas.
3. **`<ui-card>`**:
   - El header se implementó como un `<button type="button">` semántico en lugar de un `<div>` clickeable para asegurar navegación por teclado (`Enter` / `Space`) y foco visible.
   - El body proyecta contenido arbitrario con `<ng-content />`.
4. **`<ui-select>`**:
   - Generador incremental de IDs (`nextSelectId`) para vincular `<label [for]>` con `<select [id]>` de forma única y accesible.
   - Binding directo con `[value]="value() ?? ''"` y `(change)` sin `ngModel`, evitando conflictos al resetear el filtro desde el componente padre (`value.set(null)`).
   - Emite el objeto completo `SelectOption` mediante `selectionChange` únicamente cuando el usuario elige una opción válida.
5. **`<ui-table>` genérica**:
   - Declarada como `TableComponent<T extends object>` con `getCellValue(row: T, key: keyof T & string): string` usando `unknown` y *type narrowing* estricto (cero `any`).
   - Reutiliza `<ui-button>` para las acciones `Ver` y `Eliminar` (composición interna sin dependencias circulares).
   - Implementa los tres estados requeridos: `errorMessage` (alerta roja con `role="alert"`), `loading` (6 filas skeleton con `animate-pulse`) y estado vacío ilustrativo (`emptyMessage`).

### Uso de herramientas de IA

#### Registro 2 — Implementación de los 4 componentes base de `ui-lib`
- **Prompt utilizado:** *"listo. Sigamos"* (continuación del plan acordado para implementar `<ui-button>`, `<ui-card>`, `<ui-select>` y `<ui-table>` según las especificaciones del PDF).
- **Qué se aceptó y por qué:** La estructura standalone + `OnPush`, el uso de `computed()` para clases Tailwind dinámicas, la composición de `<ui-button>` dentro de `<ui-table>` y el *type narrowing* de `unknown` en `getCellValue` para evitar `any`.
- **Qué se rechazó o modificó:** Se cambiaron los textos visibles predeterminados de `<ui-select>` y `<ui-table>` de inglés a español (`Selecciona una opción`, `Acciones`, `Ver`, `Eliminar`, `No se encontraron registros.`, `Error al cargar los datos`) para mantener coherencia con el idioma del enunciado y la experiencia de usuario.

### Retos y soluciones
- **Desacoplamiento estricto en `<ui-table>`:** Se evitó inspeccionar propiedades de dominio (como `origin.name`) dentro de `getCellValue` para que la tabla siga siendo completamente agnóstica al dominio de Rick & Morty.
- **Compilación de librería:** Se verificó con `ng build ui-lib` en modo `Ivy partial compilation mode`, compilando los 4 componentes y sus tipos públicos en `dist/ui-lib` sin errores.

---

## Día 3 — Servicio con Signals e Integración en `demo-app`

### Decisiones técnicas tomadas
1. **Servicio de estado reactivo (`RickMortyExplorerService`)**:
   - Centraliza todas las signals privadas (`_activeResource`, `_statusFilter`, `_characters`, `_episodes`, `_locations`, `_totalCount`, `_loading`, `_error`, `_selectedRecord`, `_pendingDelete`, `_feedbackMessage`) y expone únicamente vistas de solo lectura (`.asReadonly()`) y `computed()`.
   - Cancela peticiones anteriores en vuelo (`this.activeRequest?.unsubscribe()`) cuando el usuario cambia rápidamente de recurso o filtro, evitando *race conditions*.
   - Ningún componente usa `HttpClient` directamente.
2. **Tablas tipadas por recurso mediante `@switch`**:
   - En lugar de forzar un cast inseguro (`as unknown as TableColumn<ResourceRecord>[]`), `AppComponent` renderiza `<ui-table>` según `explorer.activeResource()` con arrays tipados (`TableColumn<Character>[]`, `TableColumn<Episode>[]`, `TableColumn<Location>[]`).
   - Esto garantiza inferencia estricta de tipos en `rows`, `columns` y `actionTriggered` con cero `any`.
3. **Manejo real de la Rick and Morty API**:
   - Solo `/character` soporta `?status=alive|dead|unknown`. Al cambiar a `Episodes` o `Locations`, el filtro se resetea a `null`, se deshabilita y se muestra un aviso informativo claro.
   - HTTP `404` se traduce en estado vacío (`empty state`, `error = null`), mientras que otros errores HTTP o de red activan el estado rojo de error en `<ui-table>`.
4. **Modales accesibles con `<ui-card>` y `<ng-content>`**:
   - **Modal de detalle**: muestra todos los campos del registro seleccionado (personaje con imagen, status badge, especie, tipo, género, origen, ubicación, episodios, fecha y URL; episodio y ubicación con todos sus campos) y conecta `(headerClicked)`.
   - **Modal de confirmación de eliminación**: confirma la acción `delete`, emite el flujo y elimina la fila del estado local mostrando un banner de feedback (aclarando que la API pública es de solo lectura).
   - Ambos modales soportan cierre por botón `Cerrar`/`Cancelar`, clic fuera del card y tecla `Escape`.
5. **Compatibilidad para clonado limpio (`fresh clone`)**:
   - Se comprobó que `ng build demo-app` compila con éxito **incluso si `dist/ui-lib` no existe aún**, gracias al fallback configurado en `tsconfig.json` `paths`.

### Uso de herramientas de IA

#### Registro 3 — Servicio de Signals y UI del Explorer (`demo-app`)
- **Prompt utilizado:** *"listo"* (continuación del Día 3 según el plan acordado).
- **Qué se aceptó y por qué:** El patrón de signals privadas con `.asReadonly()`, la cancelación de peticiones con `Subscription.unsubscribe()`, el uso de `@switch` para mantener tipado estricto sin casts y los *type guards* (`isCharacter`, `isEpisode`, `isLocation`) para proyectar cada vista de detalle en `<ng-content>`.
- **Qué se rechazó o modificó:** Se descartó enviar `?status=` en `/episode` y `/location` porque la API oficial de Rick & Morty no filtra esos endpoints por estado; en su lugar se deshabilita el selector con un aviso explicativo y se reinicia automáticamente el filtro. También se ajustó la búsqueda recursiva del script de auditoría (`Get-ChildItem -Recurse`) porque el glob inicial `projects\**\*.ts` en PowerShell no escaneaba todos los niveles.

### Retos y soluciones
- **Validación de compilación sin `dist/ui-lib`:** Se renombró temporalmente `dist/ui-lib`, se ejecutó `ng build demo-app` (exit code `0`, `240.94 kB` inicial) y se restauró `dist/ui-lib`, confirmando que `npm install && ng serve demo-app` funciona desde el primer intento.
- **Auditoría estática de reglas:** Se revisaron los 14 archivos `.ts` en `projects/`: `0` usos de `any`, `0` decoradores `@Input()` / `@Output()`, `0` imports internos de `ui-lib`, `HttpClient` únicamente en `app.config.ts` y `RickMortyExplorerService`, y `standalone: true` + `OnPush` en los 5 componentes.

---

## Día 4 — Documentación Final, Revisión Visual y Preparación de Entrega

### Decisiones técnicas tomadas
1. **`README.md` completo en español**:
   - Incluye arquitectura del workspace, convenciones aplicadas, instrucciones de instalación y ejecución (`npm install` + `ng serve demo-app`), tablas de API completas por componente (`inputs`, `outputs`, `model`, modelos y ejemplos HTML) y decisiones de diseño relevantes.
2. **Revisión visual en vivo (`localhost:4200`)**:
   - Verificación manual del flujo completo (carga inicial en `Characters`, cambio de filtro `status`, cambio a `Episodes` / `Locations` con reseteo automático de filtro, modal de detalle vía `<ng-content>`, modal de confirmación de eliminación, responsividad mobile/desktop y tecla `Escape`).

### Uso de herramientas de IA

#### Registro 4 — Cierre documental y guion para video explicativo
- **Prompt utilizado:** *"listo"* (cierre del Día 4: levantar la app demo, completar el `README.md` en español con tablas de API y preparar la entrega y el video explicativo).
- **Qué se aceptó y por qué:** La documentación detallada en español para los cuatro componentes con ejemplos HTML copiables y una guía breve para estructurar el video explicativo enfocada en las decisiones técnicas.
- **Qué se rechazó o modificó:** Se verificaron todos los nombres exactos de inputs, outputs, modelos y valores por defecto contra el código fuente antes de documentarlos en el `README.md`, evitando cualquier discrepancia entre la documentación y la implementación.

### Retos y soluciones
- **Consistencia de ejecución en Windows:** Se levantó el servidor de desarrollo (`npx ng serve demo-app --port 4200`) en modo persistente accesible desde el navegador local para la revisión visual y la grabación del video explicativo.

