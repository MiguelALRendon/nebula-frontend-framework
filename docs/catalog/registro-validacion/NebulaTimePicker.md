# Registro de validación: NebulaTimePicker

| Campo | Valor |
|---|---|
| Componente | NebulaTimePicker |
| Hito | HITO-004 |
| Fecha | 2026-12-06 |
| Veredicto | cumple los criterios verificables (CL-04 resuelto el 2026-12-07 con `--ring-primary`); la auditoría con lector de pantalla (AC-055.1) y las referencias de capturas de CI siguen pendientes |

Auditoria WCAG 2.2 AA: pendiente

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). La evidencia es un comando o una captura. Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@miguelalrendon/tokens` | `node scripts/check-vue-styles.mjs --base HEAD` y grep de C12 sin coincidencias |
| CL-02 | cumple | Alturas desde `--h-control` y `--sp-*` | `packages/ui/e2e/NebulaTimePicker.density.spec.ts` mide ambos modos |
| CL-03 | cumple | Objetivos de al menos 24x24 px (`--tap`) | `packages/ui/e2e/NebulaTimePicker.density.spec.ts` |
| CL-04 | cumple | Texto 4.5:1, iconos y foco 3:1 medidos; el límite del control y su indicador de estado usan el contorno `--ring-primary` (sombra inset de 1.5 px, `--link` en claro y `--primary-lo` en oscuro) medido contra la superficie exterior: `.tc-opt[aria-selected='true']` 4.40 claro / 6.67 oscuro; `.tp-field` 4.25 claro / 7.36 oscuro; `.tp-open` 4.25 claro / 6.81 oscuro. Antes, solo sombra: a lo sumo 1.58:1 en claro y 1.15:1 en oscuro | `packages/ui/e2e/NebulaTimePicker.a11y.spec.ts` (`ringSuite`, `expectControlRings`, claro y oscuro) |
| CL-05 | cumple | Flechas, Home, End, Enter y Escape; Tab recorre horas y minutos dentro de la superficie; foco devuelto al campo; diálogo auditado con axe | `packages/ui/e2e/NebulaTimePicker.a11y.spec.ts` (Tab, flechas, Space/Enter y anillo medido) |
| CL-06 | cumple | El aviso de hora inválida o fuera de rango lleva icono, texto y anillo de error | Historias por estado en `NebulaTimePicker.story.vue` |
| CL-07 | cumple | Transiciones de 0,001 ms con movimiento reducido | `packages/ui/e2e/NebulaTimePicker.a11y.spec.ts` (movimiento reducido) |
| CL-08 | cumple | El único control de solo icono es el botón del reloj, con `aria-label` del diccionario; el campo y las listas tienen nombre propio | `packages/ui/tests/NebulaTimePicker.test.ts` (etiqueta del botón y de las listas) y `packages/ui/e2e/NebulaTimePicker.a11y.spec.ts` (nombre accesible del combobox) |
| CL-09 | cumple | Marcador, etiqueta del botón, nombre del diálogo, nombres de las listas y los dos avisos (hora inválida y fuera de rango) salen del diccionario | `packages/ui/tests/NebulaTimePicker.test.ts` (diccionario eco y en inglés) |
| CL-10 | cumple | Cifras tabulares | `n-num` y `tabular-nums` en `NebulaTimePicker.test.ts` |
| CL-11 | no aplica | Sin estados de negocio | - |
| CL-12 | cumple | Claro y oscuro legibles | `packages/ui/e2e/NebulaTimePicker.visual.spec.ts` con las 8 combinaciones |
| CL-13 | cumple | Sin desbordamiento horizontal | `packages/ui/e2e/NebulaTimePicker.browsers.spec.ts` a 360 px |
| CL-14 | cumple | Historias de reposo/vacío, hover, presionado, foco y deshabilitado con gestos reales de Playwright, abierto y con valor elegido; sin estado de carga | Historias y `packages/ui/e2e/NebulaTimePicker.visual.spec.ts` |
| CL-15 | cumple | Umbrales 80 % y 60 % por archivo | Vitest v8: líneas 100 %, ramas 90 %; Stryker: 81.31 % (y calendar.ts 90.51 %, popoverLayer.ts 89.47 %, TimeColumns.vue 91.92 % en sus utilidades) |
| CL-16 | cumple | Dentro de 60 kB JS y 10 kB CSS | `npm run perf -w @miguelalrendon/ui -- NebulaTimePicker`: JS 16.86 kB, CSS 0.84 kB |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones | `packages/ui/e2e/NebulaTimePicker.visual.spec.ts` y `NebulaTimePicker.story.vue` |
| CL-18 | cumple | Solo props, slots y eventos; prefijo `Nebula` | `packages/ui/src/index.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | cumple | Radios por token, 0 bordes estructurales | Revisión de estilos |
| CL-22 | cumple | Neumorfismo solo en interactivos; contenedores planos | Revisión de estilos |
| CL-23 | cumple | Superficie flotante de vidrio con `--glass-bg-strong` y capa del servicio de capas (ADR 0026) | `packages/ui/e2e/NebulaTimePicker.visual.spec.ts` |
| CL-24 | no aplica | La hora se muestra siempre en 24 h (`hourCycle: h23`) y no hay día ni mes: no hay diferencia por país | `packages/ui/tests/NebulaTimePicker.test.ts` (14:30 igual en mx, us y ca) |
| CL-25 | cumple | Usa los iconos `clock` y `error` del registro base; no hay una prueba específica con y sin `registerIcons` | `packages/ui/tests/NebulaTimePicker.test.ts` (icono clock) y `packages/ui/tests/NebulaTimePicker.test.ts` (icono error) |
