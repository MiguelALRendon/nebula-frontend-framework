# Nébula · sistema de diseño

Monorepo (npm workspaces):

| Paquete | Descripción |
|---|---|
| `packages/tokens` → `@miguelalrendon/tokens` | Tokens CSS y estilos base (claro/oscuro). |
| `packages/ui` → `@miguelalrendon/ui` | Componentes Vue 3, servicios y directivas. |
| `apps/demo` → `@miguelalrendon/demo` | Nébula: aplicación ficticia que consume la librería. |

`DESIGN.md` es la especificación visual (fuente de verdad). `DEMO-NOTES.md` documenta supuestos y calibraciones.

```bash
npm install
npm run dev          # demo en http://localhost:5173 (consume @miguelalrendon/ui desde el código fuente)
npm run build:lib    # construye @miguelalrendon/ui (dist/)
npm run build        # librería + demo
npm run typecheck
NEBULA_DIST=1 npm run build -w @miguelalrendon/demo   # demo contra el paquete construido (valida el empaquetado)
```

## Documentación

- `DESIGN.md`: especificación visual (fuente de verdad).
- `docs/constitution.md`: constitución del proyecto.
- `docs/adr/README.md`: decisiones de arquitectura.
- `docs/ARCHITECTURE.md`: arquitectura y puntos de entrada.
- `docs/README.md`: guía de la documentación (catálogo, conceptos, guías y explicaciones).
