# Registro de validación: NebulaCheckboxGroup

| Campo | Valor |
|---|---|
| Componente | NebulaCheckboxGroup |
| Hito | HITO-004 |
| Fecha | 2026-12-06 |
| Veredicto | cumple los criterios verificables (CL-04 resuelto el 2026-12-07 con `--ring-primary`); la auditoría con lector de pantalla (AC-055.1) y las referencias de capturas de CI siguen pendientes |

Auditoria WCAG 2.2 AA: pendiente

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). La evidencia es un comando o una captura. Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@miguelalrendon/tokens` | `node scripts/check-vue-styles.mjs --base HEAD` y grep de C12 sin coincidencias |
| CL-02 | cumple | Alturas desde `--h-control` y `--sp-*` | `packages/ui/e2e/NebulaCheckboxGroup.density.spec.ts` mide ambos modos |
| CL-03 | cumple | Objetivos de al menos 24x24 px (`--tap`) | `packages/ui/e2e/NebulaCheckboxGroup.density.spec.ts` |
| CL-04 | cumple | Texto 4.5:1, iconos y foco 3:1 medidos; el límite del control y su indicador de estado usan el contorno `--ring-primary` (sombra inset de 1.5 px, `--link` en claro y `--primary-lo` en oscuro) medido contra la superficie exterior: `.cb` 4.25 claro / 7.36 oscuro. Antes, solo sombra: a lo sumo 1.58:1 en claro y 1.15:1 en oscuro | `packages/ui/e2e/NebulaCheckboxGroup.a11y.spec.ts` (`ringSuite`, `expectControlRings`, claro y oscuro) |
| CL-05 | cumple | Teclado completo | `packages/ui/e2e/NebulaCheckboxGroup.a11y.spec.ts` (Tab, flechas, Space/Enter y anillo medido) |
| CL-06 | cumple | Marcada, mixta y vacía con icono distinto además del color | Historias por estado en `NebulaCheckboxGroup.story.vue` |
| CL-07 | cumple | Transiciones de 0,001 ms con movimiento reducido | `packages/ui/e2e/NebulaCheckboxGroup.a11y.spec.ts` (movimiento reducido) |
| CL-08 | no aplica | Sin controles de solo icono | - |
| CL-09 | cumple | «Seleccionar todos» y «n de m seleccionados» salen de `useI18n` | `packages/ui/tests/NebulaCheckboxGroup.test.ts` (diccionario es, en y eco) |
| CL-10 | cumple | Contador con cifras tabulares | Clase `n-num` del contador en `NebulaCheckboxGroup.test.ts` |
| CL-11 | no aplica | Sin estados de negocio | - |
| CL-12 | cumple | Claro y oscuro legibles | `packages/ui/e2e/NebulaCheckboxGroup.visual.spec.ts` con las 8 combinaciones |
| CL-13 | cumple | Sin desbordamiento horizontal | `packages/ui/e2e/NebulaCheckboxGroup.browsers.spec.ts` a 360 px |
| CL-14 | cumple | Reposo, parcial, completo, opción deshabilitada y deshabilitado; hover y presionado son los de `NebulaCheckbox` | Historias y `packages/ui/e2e/NebulaCheckboxGroup.visual.spec.ts` |
| CL-15 | cumple | Umbrales 80 % y 60 % por archivo | Vitest v8: líneas 100 %, ramas 100 %; Stryker: 100.00 % (y choice.ts 99.04 % en su utilidad compartida) |
| CL-16 | cumple | Dentro de 60 kB JS y 10 kB CSS | `npm run perf -w @miguelalrendon/ui -- NebulaCheckboxGroup`: JS 13.36 kB, CSS 0.71 kB |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones | `packages/ui/e2e/NebulaCheckboxGroup.visual.spec.ts` y `NebulaCheckboxGroup.story.vue` |
| CL-18 | cumple | Solo props, slots y eventos; prefijo `Nebula` | `packages/ui/src/index.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | cumple | Radios por token, 0 bordes estructurales | Revisión de estilos |
| CL-22 | cumple | Neumorfismo solo en interactivos; contenedores planos | Revisión de estilos |
| CL-23 | no aplica | No es una superficie flotante | - |
| CL-24 | no aplica | Sin diferencia por país | - |
| CL-25 | cumple | `check` y `minus` vía `NebulaCheckbox`; funciona sin AnimateIcons | `packages/ui/tests/NebulaCheckboxGroup.test.ts` (con y sin registro ampliado) |
