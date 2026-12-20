# Registro de validación: NebulaRadioGroup

| Campo | Valor |
|---|---|
| Componente | NebulaRadioGroup |
| Hito | HITO-004 |
| Fecha | 2026-12-06 |
| Veredicto | cumple los criterios verificables; la auditoría con lector de pantalla (AC-055.1) y las referencias de capturas de CI quedan pendientes |

Auditoria WCAG 2.2 AA: pendiente

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). La evidencia es un comando o una captura. Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@miguelalrendon/tokens` | `node scripts/check-vue-styles.mjs --base HEAD` y grep de C12 sin coincidencias |
| CL-02 | cumple | Alturas desde `--h-control` y `--sp-*` | `packages/ui/e2e/NebulaRadioGroup.density.spec.ts` mide ambos modos |
| CL-03 | cumple | Objetivos de al menos 24x24 px (`--tap`) | `packages/ui/e2e/NebulaRadioGroup.density.spec.ts` |
| CL-04 | cumple | Texto 4.5:1 y punto 3:1 medidos; el contorno del control usa `--ring-control` (3:1 medido en `NebulaRadio`) | `packages/ui/e2e/NebulaRadioGroup.a11y.spec.ts` (axe y contraste medido en claro y oscuro) |
| CL-05 | cumple | Roving tabindex, flechas, Home y End | `packages/ui/e2e/NebulaRadioGroup.a11y.spec.ts` (Chromium desde 2026-12-07) (Tab, flechas, Space/Enter y anillo medido) |
| CL-06 | cumple | Elegida = hundida con punto interno | Historias por estado en `NebulaRadioGroup.story.vue` |
| CL-07 | cumple | Transiciones de 0,001 ms con movimiento reducido | `packages/ui/e2e/NebulaRadioGroup.a11y.spec.ts` (movimiento reducido) |
| CL-08 | no aplica | Sin controles de solo icono | - |
| CL-09 | no aplica | Sin textos propios: etiqueta y leyenda las da el consumidor | - |
| CL-10 | no aplica | Sin cifras ni importes | - |
| CL-11 | no aplica | Sin estados de negocio | - |
| CL-12 | cumple | Claro y oscuro legibles | `packages/ui/e2e/NebulaRadioGroup.visual.spec.ts` con las 8 combinaciones |
| CL-13 | cumple | Sin desbordamiento horizontal | `packages/ui/e2e/NebulaRadioGroup.browsers.spec.ts` a 360 px |
| CL-14 | cumple | Hover, presionado y foco con gestos reales; deshabilitado en historia | Historias y `packages/ui/e2e/NebulaRadioGroup.visual.spec.ts` |
| CL-15 | cumple | Umbrales 80 % y 60 % por archivo | Vitest v8: líneas 100 %, ramas 87.5 %; Stryker: 90.38 % (y choice.ts 99.04 % en su utilidad compartida) |
| CL-16 | cumple | Dentro de 60 kB JS y 10 kB CSS | `npm run perf -w @miguelalrendon/ui -- NebulaRadioGroup`: JS 1.9 kB, CSS 0.7 kB |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones | `packages/ui/e2e/NebulaRadioGroup.visual.spec.ts` y `NebulaRadioGroup.story.vue` |
| CL-18 | cumple | Solo props, slots y eventos; prefijo `Nebula` | `packages/ui/src/index.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | cumple | Radios por token, 0 bordes estructurales | Revisión de estilos |
| CL-22 | cumple | Neumorfismo solo en interactivos; contenedores planos | Revisión de estilos |
| CL-23 | no aplica | No es una superficie flotante | - |
| CL-24 | no aplica | Sin diferencia por país | - |
| CL-25 | no aplica | Sin iconos | - |
