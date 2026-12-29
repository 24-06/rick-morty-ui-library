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

