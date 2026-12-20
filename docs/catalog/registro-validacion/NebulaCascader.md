# Registro de validación: NebulaCascader

| Campo | Valor |
|---|---|
| Componente | NebulaCascader |
| Hito | HITO-005 |
| Fecha | 2026-12-07 |
| Veredicto | cumple los criterios verificables; la auditoría con lector de pantalla (AC-055.1) y las referencias de capturas de CI siguen pendientes |

Auditoria WCAG 2.2 AA: pendiente

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). La evidencia es un comando o una captura. Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@miguelalrendon/tokens` | `node scripts/check-vue-styles.mjs --base HEAD` |
| CL-02 | cumple | Alturas desde `--h-control`, `--h-control-sm`, `--h-row` y `--sp-*` | `packages/ui/e2e/NebulaCascader.density.spec.ts` mide ambos modos |
| CL-03 | cumple | Disparador, nodos y botón «Volver» de al menos 24x24 px | `packages/ui/e2e/NebulaCascader.density.spec.ts` |
| CL-04 | cumple | Texto 4.5:1, iconos y foco 3:1 medidos; límite del control e indicadores de estado con `--ring-primary` (y `--ring-control` en las etiquetas) contra la superficie exterior: `.cs-field` 4.25 claro / 7.36 oscuro; `.cs-node.is-open, .cs-node.is-selected` 4.40 claro / 6.67 oscuro | `packages/ui/e2e/NebulaCascader.a11y.spec.ts` (axe, contraste y `ringSuite` en claro y oscuro) |
| CL-05 | cumple | ↓/↑, Home, End, → entra, ← regresa, Enter y Espacio eligen, Escape cierra con foco al disparador; Tab y Shift+Tab fuera cierran; cierre por foco movido por código | `packages/ui/e2e/NebulaCascader.a11y.spec.ts` y `packages/ui/tests/NebulaCascader.test.ts` |
| CL-06 | cumple | Error con icono `warning`, rol alert y texto; nodos elegidos con fondo, contorno y marca `check` | `packages/ui/tests/NebulaCascader.test.ts` |
| CL-07 | cumple | Transiciones de 0,001 ms con movimiento reducido | `packages/ui/e2e/NebulaCascader.a11y.spec.ts` (movimiento reducido) |
| CL-08 | no aplica | Sin controles de solo icono; «Volver» lleva icono y texto | - |
| CL-09 | cumple | Separador, sin opciones, placeholder, «Nivel n», «Volver» y nombre del diálogo salen del diccionario es y en | `packages/ui/tests/NebulaCascader.test.ts` (diccionario eco e inglés) |
| CL-10 | no aplica | Sin cifras | - |
| CL-11 | no aplica | Error y máximo son estados del control, no de negocio | - |
| CL-12 | cumple | Claro y oscuro legibles | `packages/ui/e2e/NebulaCascader.visual.spec.ts` con las 8 combinaciones (referencias locales de Chromium) |
| CL-13 | cumple | Sin desbordamiento horizontal a 360 px; a 390 px el panel ocupa la ventana con un nivel a la vez | `packages/ui/e2e/NebulaCascader.browsers.spec.ts` |
| CL-14 | cumple | Historias cerrado, hover, presionado, foco, con ruta, abierto en cada nivel, nodo deshabilitado, vacío, error y deshabilitado | `NebulaCascader.story.vue` y `packages/ui/e2e/NebulaCascader.visual.spec.ts` |
| CL-15 | cumple | Umbrales 80 % y 60 % por archivo | Vitest v8: líneas 100 %, ramas 97.72 %; Stryker: 88.71 % |
| CL-16 | cumple | Dentro de 60 kB JS y 10 kB CSS | `npm run perf -w @miguelalrendon/ui -- NebulaCascader`: JS 17.73 kB, CSS 1.11 kB |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones | `NebulaCascader.visual.spec.ts` y `NebulaCascader.story.vue` |
| CL-18 | cumple | Solo props y eventos; prefijo `Nebula` | `packages/ui/src/index.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | cumple | Radios por token, 0 bordes estructurales | Revisión de estilos |
| CL-22 | cumple | Campo hundido, contenedores planos | Revisión de estilos |
| CL-23 | cumple | Panel flotante de vidrio con `--glass-bg-strong` y capa del servicio de capas (ADR 0026); en móvil pantalla completa | `NebulaCascader.visual.spec.ts` y `NebulaCascader.browsers.spec.ts` |
| CL-24 | no aplica | Sin fechas, importes ni números con formato regional | - |
| CL-25 | cumple | `down`, `right`, `check`, `left` y `warning` del registro vía `NebulaIcon` | `packages/ui/tests/NebulaCascader.test.ts` (iconos y fuente sin Lucide) |
