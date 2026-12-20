# Registro de validación: NebulaTooltipHost

| Campo | Valor |
|---|---|
| Componente | NebulaTooltipHost |
| Hito | HITO-019, incremento 3 |
| Fecha | 2026-12-19 |
| Veredicto | no cumple CL-15 (mutación pendiente de CI); la revisión con lector de pantalla (AC-055.1) y las referencias de capturas de CI siguen pendientes |

Auditoria WCAG 2.2 AA: automática (axe, contraste medido, teclado y movimiento reducido) en verde; revisión con lector de pantalla pendiente

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@miguelalrendon/tokens` | `node scripts/check-vue-styles.mjs --base ec66caa` |
| CL-02 | no aplica | el tooltip tiene `pointer-events: none` y no es un objetivo táctil | `packages/ui/tests/NebulaTooltipHost.test.ts` y `packages/ui/e2e/NebulaTooltipHost.a11y.spec.ts` |
| CL-03 | no aplica | no recibe el puntero | `packages/ui/tests/NebulaTooltipHost.test.ts` y `packages/ui/e2e/NebulaTooltipHost.a11y.spec.ts` |
| CL-04 | cumple | Texto 4.5:1 sobre el vidrio en claro y oscuro; axe con el tooltip abierto por foco | `packages/ui/e2e/NebulaTooltipHost.a11y.spec.ts` |
| CL-05 | cumple | Aparece al enfocar con Tab y Escape lo descarta sin mover el foco (WCAG 1.4.13) | `packages/ui/e2e/NebulaTooltipHost.a11y.spec.ts` y `packages/ui/tests/NebulaTooltipHost.test.ts` |
| CL-06 | no aplica | texto del llamador sin estado | `packages/ui/tests/NebulaTooltipHost.test.ts` y `packages/ui/e2e/NebulaTooltipHost.a11y.spec.ts` |
| CL-07 | cumple | La apertura se reduce con movimiento reducido (regla global de `base.css`) | `packages/ui/e2e/NebulaTooltipHost.a11y.spec.ts` (matriz de ocho combinaciones con movimiento reducido) |
| CL-08 | no aplica | Es texto; el control que lo dispara lleva su propia etiqueta | `packages/ui/e2e/NebulaTooltipHost.a11y.spec.ts` |
| CL-09 | no aplica | El texto lo aporta el llamador | `packages/ui/tests/NebulaTooltipHost.test.ts` |
| CL-10 | no aplica | sin cifras propias | `packages/ui/tests/NebulaTooltipHost.test.ts` y `packages/ui/e2e/NebulaTooltipHost.a11y.spec.ts` |
| CL-11 | no aplica | sin estados | `packages/ui/tests/NebulaTooltipHost.test.ts` y `packages/ui/e2e/NebulaTooltipHost.a11y.spec.ts` |
| CL-12 | cumple | Claro y oscuro legibles | `packages/ui/e2e/NebulaTooltipHost.visual.spec.ts` (la comparación corre en CI; referencias pendientes de generar) |
| CL-13 | cumple | Cabe en 360 px sin desbordar y sin errores de consola | `packages/ui/e2e/NebulaExistentes.browsers.spec.ts` |
| CL-14 | no aplica | No es interactivo (`pointer-events: none`); la historia cubre el tooltip visible | `NebulaTooltipHost.story.vue` |
| CL-15 | no cumple | Cobertura de líneas 100 %, ramas 100 % y funciones 100 %; la mutación se mide solo en CI | `npm run check:changed -w @miguelalrendon/ui -- --base ec66caa` |
| CL-16 | cumple | Dentro de 60 kB JS y 10 kB CSS | `npm run perf -w @miguelalrendon/ui -- NebulaTooltipHost`: JS 1.13 kB, CSS 0.24 kB |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones: visible | `NebulaTooltipHost.story.vue` y `packages/ui/e2e/NebulaTooltipHost.visual.spec.ts` |
| CL-18 | cumple | Solo props, eventos y slots; prefijo `Nebula` | `packages/ui/src/index.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | cumple | Cápsula por `--r-pill` | Revisión de estilos |
| CL-22 | cumple | Vidrio sin relieve neumórfico | Revisión de estilos |
| CL-23 | cumple | Tooltip de vidrio (DESIGN.md §6.1) | Revisión de estilos |
| CL-24 | no aplica | Sin formatos que cambien por país | - |
| CL-25 | no aplica | Sin iconos | `packages/ui/tests/NebulaTooltipHost.test.ts` |
