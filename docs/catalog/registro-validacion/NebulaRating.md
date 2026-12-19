# Registro de validación: NebulaRating

| Campo | Valor |
|---|---|
| Componente | NebulaRating |
| Hito | HITO-005 |
| Fecha | 2026-12-08 |
| Veredicto | cumple los criterios verificables; la auditoría con lector de pantalla (AC-055.1) y las referencias de capturas de CI siguen pendientes |

Auditoria WCAG 2.2 AA: pendiente

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). La evidencia es un comando o una captura. Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@nebulafrw/tokens` | `node scripts/check-vue-styles.mjs --base HEAD` |
| CL-02 | cumple | Alturas desde `--h-control`, `--h-control-sm`, `--h-row` y `--sp-*` | `packages/ui/e2e/NebulaRating.density.spec.ts` mide ambos modos |
| CL-03 | cumple | Estrellas, pasos de nivel y botón limpiar de al menos 24x24 px | `packages/ui/e2e/NebulaRating.density.spec.ts` |
| CL-04 | cumple | Texto 4.5:1, iconos y foco 3:1 medidos; las estrellas llenas se distinguen por relleno además del color (icono 3:1 medido llenas y vacías); contorno contra la superficie exterior: `.rt-clear` 4.25 claro / 7.36 oscuro; `.rt-bar` 4.25 claro / 7.36 oscuro | `packages/ui/e2e/NebulaRating.a11y.spec.ts` (axe, contraste y `ringSuite`) |
| CL-05 | cumple | Tabindex itinerante: flechas, Home, End, Espacio/Enter, Delete/Backspace; solo lectura no cambia; deshabilitado fuera del orden de Tab | `packages/ui/e2e/NebulaRating.a11y.spec.ts` y `packages/ui/tests/NebulaRating.test.ts` |
| CL-06 | no aplica | Sin estados de negocio; la elección se distingue por relleno, valor visible y `aria-checked` | - |
| CL-07 | cumple | Transiciones de 0,001 ms con movimiento reducido | `packages/ui/e2e/NebulaRating.a11y.spec.ts` |
| CL-08 | cumple | El botón limpiar es solo icono con `aria-label` «Limpiar valoración»; cada paso se nombra «n de max» o con su nivel | `packages/ui/tests/NebulaRating.test.ts` y axe |
| CL-09 | cumple | «n de max», «Limpiar valoración», «Nivel n» y «Sin valoración» salen del diccionario es y en | `packages/ui/tests/NebulaRating.test.ts` (diccionario eco e inglés) |
| CL-10 | cumple | Valor visible con `.n-num` y `tabular-nums` medido | `packages/ui/e2e/NebulaRating.density.spec.ts` y `packages/ui/tests/NebulaRating.test.ts` |
| CL-11 | no aplica | Sin estados de negocio | - |
| CL-12 | cumple | Claro y oscuro legibles | `packages/ui/e2e/NebulaRating.visual.spec.ts` con las 8 combinaciones (referencias locales de Chromium y Firefox) |
| CL-13 | cumple | Sin desbordamiento a 360 px | `packages/ui/e2e/NebulaRating.browsers.spec.ts` |
| CL-14 | cumple | Cero, hover, presionado, foco, parcial, máximo, niveles, solo lectura y deshabilitado | `NebulaRating.story.vue` y `NebulaRating.visual.spec.ts` |
| CL-15 | cumple | Umbrales 80 % y 60 % por archivo | Vitest v8: 100 % líneas, 98.33 % ramas; Stryker: 96.49 % |
| CL-16 | cumple | Dentro de 60 kB JS y 10 kB CSS | `npm run perf -w @nebulafrw/ui -- NebulaRating`: JS 15.71 kB, CSS 1.1 kB |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones | `NebulaRating.visual.spec.ts` y `NebulaRating.story.vue` |
| CL-18 | cumple | Solo props y eventos; prefijo `Nebula` | `packages/ui/src/index.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | cumple | Radios por token, 0 bordes estructurales | Revisión de estilos |
| CL-22 | cumple | Interactivos con relieve o hundidos; contenedores planos | Revisión de estilos |
| CL-23 | no aplica | Sin superficie flotante | - |
| CL-24 | no aplica | Sin fechas, importes ni números con formato regional | - |
| CL-25 | cumple | `star` y `close` del registro vía `NebulaIcon` | `packages/ui/tests/NebulaRating.test.ts` |
