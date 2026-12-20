# Registro de validación: NebulaCombobox

| Campo | Valor |
|---|---|
| Componente | NebulaCombobox |
| Hito | HITO-005 |
| Fecha | 2026-12-06 |
| Veredicto | cumple los criterios verificables (CL-04 resuelto con `--ring-primary`); la auditoría con lector de pantalla (AC-055.1) y las referencias de capturas de CI siguen pendientes |

Auditoria WCAG 2.2 AA: pendiente

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). La evidencia es un comando o una captura. Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@miguelalrendon/tokens` | `node scripts/check-vue-styles.mjs --base HEAD` |
| CL-02 | cumple | Alturas desde `--h-control`, `--h-row` y `--sp-*` | `packages/ui/e2e/NebulaCombobox.density.spec.ts` mide ambos modos |
| CL-03 | cumple | Campo, filas, fila «Crear», estado de carga y botón limpiar de al menos 24x24 px | `packages/ui/e2e/NebulaCombobox.density.spec.ts` |
| CL-04 | cumple | Texto 4.5:1, iconos y foco 3:1 medidos; el límite del control y su indicador de estado usan el contorno `--ring-primary` (sombra inset de 1.5 px, `--link` en claro y `--primary-lo` en oscuro) medido contra la superficie exterior: `.cb-option.is-active` 4.40 claro / 6.67 oscuro; `.cb-clear` 4.25 claro / 6.81 oscuro; `.cb-field` 4.25 claro / 7.36 oscuro. Antes, solo sombra: a lo sumo 1.58:1 en claro y 1.15:1 en oscuro | `packages/ui/e2e/NebulaCombobox.a11y.spec.ts` (`ringSuite`, `expectControlRings`, claro y oscuro) |
| CL-05 | cumple | Flechas, Home, End, Enter, Escape; Tab y Shift+Tab fuera cierran la lista, Tab al botón limpiar no; cierre por foco movido por código; el foco queda en el campo | `packages/ui/e2e/NebulaCombobox.a11y.spec.ts` y `packages/ui/tests/popoverLayer.test.ts` |
| CL-06 | cumple | Error con icono `warning`, rol alert y texto; cargando con isotipo y texto | `packages/ui/tests/NebulaCombobox.test.ts` (estados) |
| CL-07 | cumple | Transiciones de 0,001 ms con movimiento reducido | `packages/ui/e2e/NebulaCombobox.a11y.spec.ts` (movimiento reducido) |
| CL-08 | cumple | El botón limpiar es solo icono con `aria-label` del diccionario | `packages/ui/tests/NebulaCombobox.test.ts` y axe |
| CL-09 | cumple | Todos los textos propios salen del diccionario es y en | `packages/ui/tests/NebulaCombobox.test.ts` (diccionario eco e inglés) |
| CL-10 | no aplica | Texto libre sin cifras | - |
| CL-11 | no aplica | Cargando y error son estados del control, no de negocio | - |
| CL-12 | cumple | Claro y oscuro legibles | `packages/ui/e2e/NebulaCombobox.visual.spec.ts` con las 8 combinaciones (referencias locales de Chromium) |
| CL-13 | cumple | Sin desbordamiento horizontal a 360 px, lista abierta dentro de la ventana | `packages/ui/e2e/NebulaCombobox.browsers.spec.ts` |
| CL-14 | cumple | Historias de reposo, hover, presionado, foco, abierto, cargando, vacío, error, con «Crear» y deshabilitado | `NebulaCombobox.story.vue` |
| CL-15 | cumple | Umbrales 80 % y 60 % por archivo | Vitest v8: líneas 100 %, ramas 99.26 %; Stryker: NebulaCombobox 86.80 %, popoverLayer 88.00 %, textFilter 100 %, useListbox 89.84 % |
| CL-16 | cumple | Dentro de 60 kB JS y 10 kB CSS | `npm run perf -w @miguelalrendon/ui -- NebulaCombobox`: JS 18.77 kB, CSS 1.57 kB |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones | `NebulaCombobox.visual.spec.ts` y `NebulaCombobox.story.vue` |
| CL-18 | cumple | Solo props y eventos; la aplicación consulta y guarda; prefijo `Nebula` | `packages/ui/src/index.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | cumple | Radios por token, 0 bordes estructurales | Revisión de estilos |
| CL-22 | cumple | Campo hundido, contenedores planos | Revisión de estilos |
| CL-23 | cumple | Lista flotante de vidrio con `--glass-bg-strong` y capa del servicio de capas (ADR 0026) | `NebulaCombobox.visual.spec.ts` |
| CL-24 | no aplica | No muestra fechas, importes ni números | - |
| CL-25 | cumple | Usa los iconos `search`, `down`, `plus`, `close`, `check`, `warning` del registro; sustituir `search` con `registerIcons` funciona | `packages/ui/tests/NebulaCombobox.test.ts` (registerIcons) |
