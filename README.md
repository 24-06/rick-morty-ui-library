# UI Component Library & Rick & Morty Explorer

Workspace de **Angular 19** con **TypeScript estricto** y **Tailwind CSS v3** que contiene:

- **`projects/ui-lib/`**: librería de componentes Angular propia, publicable y reutilizable (`<ui-button>`, `<ui-card>`, `<ui-select>`, `<ui-table>`), construida con **Standalone**, **`ChangeDetectionStrategy.OnPush`** y **Signals API** (`input()`, `output()`, `model()`).
- **`projects/demo-app/`**: aplicación demo inspirada en el universo de **Rick & Morty** que consume la librería exclusivamente desde su `public-api.ts` y consulta la [Rick and Morty API](https://rickandmortyapi.com/documentation).

## Estructura del workspace

```text
rick-morty-ui-workspace/
├── projects/
│   ├── ui-lib/          # Librería de componentes (prefijo ui-)
│   │   └── src/
│   │       ├── public-api.ts
│   │       └── lib/
│   │           └── models/
│   └── demo-app/        # App demo que consume ui-lib
│       └── src/app/
│           └── models/
├── angular.json
├── package.json
├── tailwind.config.js
├── tsconfig.json
├── DEVELOPMENT_LOG.md
└── README.md
```

## Requisitos previos

- **Node.js** 18.19+ / 20.11+ / 22+
- **npm** 10+

## Instalación y ejecución

```bash
npm install
```

Para levantar la aplicación demo:

```bash
ng serve demo-app
```

*(Si no tienes Angular CLI instalado globalmente, usa `npm start` o `npx ng serve demo-app`.)*

Para compilar la librería y la aplicación demo:

```bash
npm run build:lib    # Compila projects/ui-lib en dist/ui-lib
npm run build:demo   # Compila projects/demo-app en dist/demo-app
npm run build        # Compila ambos proyectos
```

## Estado del proyecto

- [x] Día 1: Workspace Angular 19, `ui-lib` + `demo-app`, Tailwind CSS v3, `strict: true`, interfaces y modelos base.
- [x] Día 2: Componentes `<ui-button>`, `<ui-card>`, `<ui-select>` y `<ui-table>` con JSDoc.
- [ ] Día 3: Servicio con Signals, integración con Rick & Morty API y diseño UX en `demo-app`.
- [ ] Día 4: Documentación final de API, auditoría de calidad y video explicativo.

Consulta [DEVELOPMENT_LOG.md](./DEVELOPMENT_LOG.md) para ver las decisiones técnicas, el uso documentado de IA y los retos resueltos.
