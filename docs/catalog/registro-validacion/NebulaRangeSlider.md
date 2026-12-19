# Registro de validación: NebulaRangeSlider

| Campo | Valor |
|---|---|
| Componente | NebulaRangeSlider |
| Hito | HITO-004 |
| Fecha | 2026-12-06 |
| Veredicto | cumple los criterios verificables; la auditoría con lector de pantalla (AC-055.1) y las referencias de capturas de CI quedan pendientes |

Auditoria WCAG 2.2 AA: pendiente

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). La evidencia es un comando o una captura. Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@nebulafrw/tokens` | `node scripts/check-vue-styles.mjs --base HEAD` y grep de C12 sin coincidencias |
| CL-02 | cumple | Alturas desde `--h-control` y `--sp-*` | `packages/ui/e2e/NebulaRangeSlider.density.spec.ts` mide ambos modos |
| CL-03 | cumple | Objetivos de al menos 24x24 px (`--tap`) | `packages/ui/e2e/NebulaRangeSlider.density.spec.ts` |
| CL-04 | cumple | Texto 4.5:1 y foco 3:1 medidos; riel, perillas y relleno miden al menos 3:1 contra el fondo (contorno `--ring-control` y relleno `--link`) | `packages/ui/e2e/NebulaRangeSlider.a11y.spec.ts` (axe y contraste medido en claro y oscuro) |
| CL-05 | cumple | Flechas, PageUp/PageDown, Home, End y clic en marcas; anillo de foco medido | `packages/ui/e2e/NebulaRangeSlider.a11y.spec.ts` (Chromium y Firefox desde 2026-12-07) (Tab, flechas, Space/Enter y anillo medido) |
| CL-06 | cumple | Los estados llevan icono y texto además del color | Historias por estado en `NebulaRangeSlider.story.vue` |
| CL-07 | cumple | Transiciones de 0,001 ms con movimiento reducido | `packages/ui/e2e/NebulaRangeSlider.a11y.spec.ts` (movimiento reducido) |
| CL-08 | no aplica | Sin controles de solo icono | - |
| CL-09 | cumple | `aria-valuetext` y etiquetas mínimo/máximo del diccionario | `packages/ui/tests/NebulaRangeSlider.test.ts` (diccionario es, en y eco) |
| CL-10 | cumple | Valor mostrado tabular con formato regional | `.n-num` y `formatNumber` en `NebulaRangeSlider.test.ts` |
| CL-11 | no aplica | Sin estados de negocio | - |
| CL-12 | cumple | Claro y oscuro legibles | `packages/ui/e2e/NebulaRangeSlider.visual.spec.ts` con las 8 combinaciones |
| CL-13 | cumple | Sin desbordamiento horizontal | `packages/ui/e2e/NebulaRangeSlider.browsers.spec.ts` a 360 px |
| CL-14 | cumple | Hover, presionado y foco con gestos reales; deshabilitado en historia | Historias y `packages/ui/e2e/NebulaRangeSlider.visual.spec.ts` |
| CL-15 | cumple | Umbrales 80 % y 60 % por archivo | Vitest v8: líneas 100 %, ramas 97.91 %; Stryker: 88.12 % (y slider.ts 95.40 %, useSliderDrag.ts 83.67 % en su utilidad compartida) |
| CL-16 | cumple | Dentro de 60 kB JS y 10 kB CSS | `npm run perf -w @nebulafrw/ui -- NebulaRangeSlider`: JS 4.87 kB, CSS 0.77 kB |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones | `packages/ui/e2e/NebulaRangeSlider.visual.spec.ts` y `NebulaRangeSlider.story.vue` |
| CL-18 | cumple | Solo props, slots y eventos; prefijo `Nebula` | `packages/ui/src/index.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | cumple | Radios por token, 0 bordes estructurales | Revisión de estilos |
| CL-22 | cumple | Neumorfismo solo en interactivos; contenedores planos | Revisión de estilos |
| CL-23 | no aplica | No es una superficie flotante | - |
| CL-24 | cumple | `1234.5` se muestra `1,234.5` en mx y us y `1.234,5` en `test-de` | `packages/ui/tests/NebulaRangeSlider.test.ts` (mx, us, ca y `test-de`) |
| CL-25 | no aplica | Sin iconos | - |
