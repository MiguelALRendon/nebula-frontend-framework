# Registro de validación: NebulaDateTimePicker

| Campo | Valor |
|---|---|
| Componente | NebulaDateTimePicker |
| Hito | HITO-004 |
| Fecha | 2026-12-06 |
| Veredicto | cumple los criterios verificables (CL-04 resuelto el 2026-12-07 con `--ring-primary`); la auditoría con lector de pantalla (AC-055.1) y las referencias de capturas de CI siguen pendientes |

Auditoria WCAG 2.2 AA: pendiente

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). La evidencia es un comando o una captura. Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@miguelalrendon/tokens` | `node scripts/check-vue-styles.mjs --base HEAD` y grep de C12 sin coincidencias |
| CL-02 | cumple | Alturas desde `--h-control` y `--sp-*` | `packages/ui/e2e/NebulaDateTimePicker.density.spec.ts` mide ambos modos |
| CL-03 | cumple | Objetivos de al menos 24x24 px (`--tap`) | `packages/ui/e2e/NebulaDateTimePicker.density.spec.ts` |
| CL-04 | cumple | Texto 4.5:1, iconos y foco 3:1 medidos; el límite del control y su indicador de estado usan el contorno `--ring-primary` (sombra inset de 1.5 px, `--link` en claro y `--primary-lo` en oscuro) medido contra la superficie exterior: `.cg-day.is-edge` 4.40 claro / 6.67 oscuro; `.cg-day.is-today` 4.40 claro / 6.67 oscuro; `.dt-field` 4.25 claro / 7.36 oscuro; `.tc-opt[aria-selected='true']` 4.40 claro / 6.67 oscuro. Antes, solo sombra: a lo sumo 1.58:1 en claro y 1.15:1 en oscuro | `packages/ui/e2e/NebulaDateTimePicker.a11y.spec.ts` (`ringSuite`, `expectControlRings`, claro y oscuro) |
| CL-05 | cumple | Flechas, Home, End, RePág/AvPág, Enter y Escape; Tab fuera de la superficie la cierra (`focusout`); foco devuelto al campo; diálogo auditado con axe. Comportamiento intencional: Tab desde el último elemento cierra la superficie y devuelve el foco al campo; un segundo Tab avanza al siguiente elemento de la página | `packages/ui/e2e/NebulaDateTimePicker.a11y.spec.ts` (Tab, flechas, Space/Enter y anillo medido) |
| CL-06 | no aplica | Sin estados de error o éxito: el contrato no los define; el día, rango y mes elegidos se distinguen por relleno y borde además del color | - |
| CL-07 | cumple | Transiciones de 0,001 ms con movimiento reducido | `packages/ui/e2e/NebulaDateTimePicker.a11y.spec.ts` (movimiento reducido) |
| CL-08 | cumple | Los botones de mes del calendario interno son solo icono con `aria-label` del diccionario | `packages/ui/tests/CalendarGrid.test.ts` (etiquetas eco) |
| CL-09 | cumple | Marcador, nombre del diálogo, nombres de lista y de mes y día salen del diccionario y del formato regional | `packages/ui/tests/NebulaDateTimePicker.test.ts` (diccionario eco y en inglés) |
| CL-10 | cumple | Cifras tabulares | `n-num` y `tabular-nums` en `NebulaDateTimePicker.test.ts` |
| CL-11 | no aplica | Sin estados de negocio | - |
| CL-12 | cumple | Claro y oscuro legibles | `packages/ui/e2e/NebulaDateTimePicker.visual.spec.ts` con las 8 combinaciones |
| CL-13 | cumple | Sin desbordamiento horizontal | `packages/ui/e2e/NebulaDateTimePicker.browsers.spec.ts` a 360 px |
| CL-14 | cumple | Historias de reposo/vacío, hover, presionado, foco y deshabilitado con gestos reales de Playwright, abierto y con valor elegido; sin estado de carga | Historias y `packages/ui/e2e/NebulaDateTimePicker.visual.spec.ts` |
| CL-15 | cumple | Umbrales 80 % y 60 % por archivo | Vitest v8: líneas 96.96 %, ramas 93.54 %; Stryker: 82.88 % (y calendar.ts 90.51 %, popoverLayer.ts 89.47 % en sus utilidades) |
| CL-16 | cumple | Dentro de 60 kB JS y 10 kB CSS | `npm run perf -w @miguelalrendon/ui -- NebulaDateTimePicker`: JS 19.25 kB, CSS 2.05 kB |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones | `packages/ui/e2e/NebulaDateTimePicker.visual.spec.ts` y `NebulaDateTimePicker.story.vue` |
| CL-18 | cumple | Solo props, slots y eventos; prefijo `Nebula` | `packages/ui/src/index.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | cumple | Radios por token, 0 bordes estructurales | Revisión de estilos |
| CL-22 | cumple | Neumorfismo solo en interactivos; contenedores planos | Revisión de estilos |
| CL-23 | cumple | Superficie flotante de vidrio con `--glass-bg-strong` y capa del servicio de capas (ADR 0026) | `packages/ui/e2e/NebulaDateTimePicker.visual.spec.ts` |
| CL-24 | cumple | Primer día de la semana (lunes en mx, domingo en us), nombres de mes y hora de 24 h | `packages/ui/tests/NebulaDateTimePicker.test.ts` y `packages/ui/tests/CalendarGrid.test.ts` (cabeceras L y D) |
| CL-25 | cumple | Usa `calendar-clock`, `left` y `right`; no hay una prueba específica con y sin `registerIcons` | `packages/ui/tests/NebulaDateTimePicker.test.ts` (icono calendar-clock) |
