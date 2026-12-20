# Registro de validación: NebulaOtpInput

| Campo | Valor |
|---|---|
| Componente | NebulaOtpInput |
| Hito | HITO-005 |
| Fecha | 2026-12-08 |
| Veredicto | cumple los criterios verificables; la auditoría con lector de pantalla (AC-055.1) y las referencias de capturas de CI siguen pendientes |

Auditoria WCAG 2.2 AA: pendiente

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). La evidencia es un comando o una captura. Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@miguelalrendon/tokens` | `node scripts/check-vue-styles.mjs --base HEAD` |
| CL-02 | cumple | Alturas desde `--h-control`, `--h-control-sm`, `--h-row` y `--sp-*` | `packages/ui/e2e/NebulaOtpInput.density.spec.ts` mide ambos modos |
| CL-03 | cumple | Cada casilla mide al menos 24x24 px | `packages/ui/e2e/NebulaOtpInput.density.spec.ts` |
| CL-04 | cumple | Texto 4.5:1, iconos y foco 3:1 medidos; las casillas en error usan `--ring-error`; contorno contra la superficie exterior: `.otp-box` 3.61 claro / 5.54 oscuro | `packages/ui/e2e/NebulaOtpInput.a11y.spec.ts` (axe, contraste y `ringSuite`) |
| CL-05 | cumple | Avance automático, Backspace retrocede, ←/→, Home y End; pegado reparte el código; el foco nunca salta a una casilla después de la primera vacía | `packages/ui/e2e/NebulaOtpInput.a11y.spec.ts` y `packages/ui/tests/NebulaOtpInput.test.ts` |
| CL-06 | cumple | El error lleva icono `warning`, texto con rol alert y `aria-invalid` | `packages/ui/tests/NebulaOtpInput.test.ts` |
| CL-07 | cumple | Transiciones de 0,001 ms con movimiento reducido | Sin transiciones propias; el anillo de foco no anima |
| CL-08 | no aplica | Sin controles de solo icono | - |
| CL-09 | cumple | «Dígito n de m» y el mensaje de error genérico salen del diccionario es y en | `packages/ui/tests/NebulaOtpInput.test.ts` (diccionario eco e inglés) |
| CL-10 | cumple | Casillas con `.n-num` y `tabular-nums` centradas, medido | `packages/ui/e2e/NebulaOtpInput.density.spec.ts` |
| CL-11 | no aplica | Sin estados de negocio | - |
| CL-12 | cumple | Claro y oscuro legibles | `packages/ui/e2e/NebulaOtpInput.visual.spec.ts` con las 8 combinaciones (referencias locales de Chromium) |
| CL-13 | cumple | Sin desbordamiento a 360 px | `packages/ui/e2e/NebulaOtpInput.browsers.spec.ts` |
| CL-14 | cumple | Vacío, hover, foco, parcial, completo, error y deshabilitado (no hay estado presionado en una casilla de texto) | `NebulaOtpInput.story.vue` y `NebulaOtpInput.visual.spec.ts` |
| CL-15 | cumple | Umbrales 80 % y 60 % por archivo | Vitest v8: 100 % líneas y ramas; Stryker: 82.12 % |
| CL-16 | cumple | Dentro de 60 kB JS y 10 kB CSS | `npm run perf -w @miguelalrendon/ui -- NebulaOtpInput`: JS 15.7 kB, CSS 0.95 kB |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones | `NebulaOtpInput.visual.spec.ts` y `NebulaOtpInput.story.vue` |
| CL-18 | cumple | Solo props y eventos; prefijo `Nebula` | `packages/ui/src/index.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | cumple | Radios por token, 0 bordes estructurales | Revisión de estilos |
| CL-22 | cumple | Interactivos con relieve o hundidos; contenedores planos | Revisión de estilos |
| CL-23 | no aplica | Sin superficie flotante | - |
| CL-24 | no aplica | Sin fechas, importes ni números con formato regional | - |
| CL-25 | cumple | Solo `warning` del registro en el error | `packages/ui/tests/NebulaOtpInput.test.ts` |
