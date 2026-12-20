# Registro de validación: NebulaContextMenu

| Campo | Valor |
|---|---|
| Componente | NebulaContextMenu |
| Hito | HITO-013 |
| Fecha | 2026-12-14 |
| Veredicto | no cumple CL-15 (mutación pendiente de CI); la revisión con lector de pantalla (AC-055.1) y las referencias de capturas de CI siguen pendientes |

Auditoria WCAG 2.2 AA: pendiente

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). La evidencia es un comando o una captura. Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@miguelalrendon/tokens` | `node scripts/check-vue-styles.mjs --base f1d33db` |
| CL-02 | cumple | Sin medidas propias; los elementos son de `NebulaGlassMenu` | `e2e/NebulaContextMenu.density.spec.ts` |
| CL-03 | cumple | Elementos del menú de al menos 24x24 px | `e2e/NebulaContextMenu.density.spec.ts` |
| CL-04 | cumple | Texto 4.5:1, iconos y foco 3:1 en claro y oscuro | `e2e/NebulaContextMenu.a11y.spec.ts` |
| CL-05 | cumple | Área enfocable, tecla de menú o Mayús+F10, flechas y Escape con retorno | `e2e/NebulaContextMenu.a11y.spec.ts` |
| CL-06 | no aplica | Sin estados semánticos | - |
| CL-07 | cumple | Sin movimiento propio; el menú usa las transiciones globales que respetan el ajuste | `NebulaGlassMenu.vue` |
| CL-08 | no aplica | Sin controles de solo icono | - |
| CL-09 | cumple | Sin textos propios; el nombre del menú lo pone `NebulaGlassMenu` | `tests/NebulaContextMenu.test.ts` |
| CL-10 | no aplica | Sin cifras | - |
| CL-11 | no aplica | Sin estados de negocio | - |
| CL-12 | cumple | Claro y oscuro; la comparación de capturas corre en CI con referencias pendientes de generar | `e2e/NebulaContextMenu.visual.spec.ts` |
| CL-13 | cumple | El menú cabe a 320 px | `e2e/NebulaContextMenu.browsers.spec.ts` |
| CL-14 | cumple | Reposo, foco y deshabilitado (deja el menú nativo) | `NebulaContextMenu.story.vue` |
| CL-15 | no cumple | Cobertura sobre 80 %; la mutación se mide solo en CI | `npm run check:changed -w @miguelalrendon/ui -- --base f1d33db` |
| CL-16 | cumple | Dentro de 60 kB JS y 10 kB CSS | `npm run perf -w @miguelalrendon/ui -- NebulaContextMenu`: JS 1.4 kB, CSS 0 kB |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones | `NebulaContextMenu.story.vue` |
| CL-18 | cumple | Solo props, eventos y slots; prefijo `Nebula` | `packages/ui/src/index.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | cumple | Radios por token, botones circulares y sin bordes estructurales | Revisión de estilos |
| CL-22 | cumple | El área no añade superficie; el menú es de vidrio | Captura de revisión |
| CL-23 | cumple | Vidrio de `NebulaGlassMenu` | Estilos |
| CL-24 | no aplica | Sin valores regionales | - |
| CL-25 | cumple | Los iconos llegan por `MenuItem.icon` del registro | `NebulaContextMenu.story.vue` |
