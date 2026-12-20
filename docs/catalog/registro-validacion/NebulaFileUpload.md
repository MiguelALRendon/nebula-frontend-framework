# Registro de validación: NebulaFileUpload

| Campo | Valor |
|---|---|
| Componente | NebulaFileUpload |
| Hito | HITO-005 |
| Fecha | 2026-12-08 |
| Veredicto | cumple los criterios verificables; la auditoría con lector de pantalla (AC-055.1) y las referencias de capturas de CI siguen pendientes |

Auditoria WCAG 2.2 AA: pendiente

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). La evidencia es un comando o una captura. Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@miguelalrendon/tokens` | `node scripts/check-vue-styles.mjs --base HEAD` |
| CL-02 | cumple | Alturas desde `--h-control`, `--h-control-sm`, `--h-row` y `--sp-*` | `packages/ui/e2e/NebulaFileUpload.density.spec.ts` mide ambos modos |
| CL-03 | cumple | Botón elegir archivos y botones por fila de al menos 24x24 px | `packages/ui/e2e/NebulaFileUpload.density.spec.ts` |
| CL-04 | cumple | Texto 4.5:1, iconos y foco 3:1 medidos; la zona de arrastre se identifica por su contorno `--ring-primary` y la barra de progreso por `--ring-control`; contorno contra la superficie exterior: `.fu-zone` 4.25 claro / 7.36 oscuro; `.fu-choose` 4.03 claro / 7.23 oscuro; `.fu-action` 4.44 claro / 6.80 oscuro; `.fu-bar` 4.44 claro / 10.36 oscuro | `packages/ui/e2e/NebulaFileUpload.a11y.spec.ts` (axe, contraste y `ringSuite`) |
| CL-05 | cumple | La zona expone el botón «Elegir archivos»: Enter y Espacio abren el selector; cada acción de fila es un botón con nombre | `packages/ui/e2e/NebulaFileUpload.a11y.spec.ts` y `packages/ui/tests/NebulaFileUpload.test.ts` |
| CL-06 | cumple | Cada estado usa tono, icono y texto de `resolveStatus`; el rechazo lleva icono `warning`, texto y rol alert | `packages/ui/tests/NebulaFileUpload.test.ts` |
| CL-07 | cumple | Transiciones de 0,001 ms con movimiento reducido | `packages/ui/e2e/NebulaFileUpload.a11y.spec.ts` |
| CL-08 | cumple | Cancelar, reintentar y quitar son solo icono con `aria-label` «… {nombre}» | `packages/ui/tests/NebulaFileUpload.test.ts` y axe |
| CL-09 | cumple | Zona, botón, límites, motivos de rechazo, progreso y acciones salen del diccionario es y en; los estados salen de `nebula.status.<id>` | `packages/ui/tests/NebulaFileUpload.test.ts` (diccionario eco e inglés) |
| CL-10 | cumple | Tamaño y porcentaje con `.n-num` | `packages/ui/tests/NebulaFileUpload.test.ts` |
| CL-11 | cumple | `en-cola` y `subiendo` (información), `completado` (éxito) y `fallido` (error) del catálogo de sub-estados | `packages/ui/tests/NebulaFileUpload.test.ts` (resolveStatus por id) |
| CL-12 | cumple | Claro y oscuro legibles | `packages/ui/e2e/NebulaFileUpload.visual.spec.ts` con las 8 combinaciones (referencias locales de Chromium) |
| CL-13 | cumple | Sin desbordamiento a 360 px | `packages/ui/e2e/NebulaFileUpload.browsers.spec.ts` |
| CL-14 | cumple | Vacío, hover, presionado, foco, arrastrando, lista con los cuatro sub-estados, subiendo, rechazo, deshabilitado y sin arrastre | `NebulaFileUpload.story.vue` y `NebulaFileUpload.visual.spec.ts` |
| CL-15 | cumple | Umbrales 80 % y 60 % por archivo | Vitest v8: 100 % líneas, 98.46 % ramas; Stryker: 90.10 % |
| CL-16 | cumple | Dentro de 60 kB JS y 10 kB CSS | `npm run perf -w @miguelalrendon/ui -- NebulaFileUpload`: JS 17.37 kB, CSS 1.44 kB |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones | `NebulaFileUpload.visual.spec.ts` y `NebulaFileUpload.story.vue` |
| CL-18 | cumple | Solo props y eventos; prefijo `Nebula` | `packages/ui/src/index.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | cumple | Radios por token, 0 bordes estructurales | Revisión de estilos |
| CL-22 | cumple | Interactivos con relieve o hundidos; contenedores planos | Revisión de estilos |
| CL-23 | no aplica | Sin superficie flotante | - |
| CL-24 | cumple | Tamaños con `formatNumber` y unidades de base 1024: «1.5 MB» en mx, us y ca y «1,5 MB» en una región española registrada | `packages/ui/tests/NebulaFileUpload.test.ts` |
| CL-25 | cumple | `upload`, `file` (añadido al registro), `trash`, `close`, `refresh`, `warning` y los iconos de estado del catálogo | `packages/ui/tests/NebulaFileUpload.test.ts` |
