# Registro de validación: NebulaTagInput

| Campo | Valor |
|---|---|
| Componente | NebulaTagInput |
| Hito | HITO-005 |
| Fecha | 2026-12-07 |
| Veredicto | cumple los criterios verificables; la auditoría con lector de pantalla (AC-055.1) y las referencias de capturas de CI siguen pendientes |

Auditoria WCAG 2.2 AA: pendiente

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). La evidencia es un comando o una captura. Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@nebulafrw/tokens` | `node scripts/check-vue-styles.mjs --base HEAD` |
| CL-02 | cumple | Alturas desde `--h-control`, `--h-control-sm`, `--h-row` y `--sp-*` | `packages/ui/e2e/NebulaTagInput.density.spec.ts` mide ambos modos |
| CL-03 | cumple | Campo y botones «quitar» de al menos 24x24 px | `packages/ui/e2e/NebulaTagInput.density.spec.ts` |
| CL-04 | cumple | Texto 4.5:1, iconos y foco 3:1 medidos; límite del control e indicadores de estado con `--ring-primary` (y `--ring-control` en las etiquetas) contra la superficie exterior: `.tg-field` 4.25 claro / 7.36 oscuro; `.tag-chip` 4.25 claro / 10.37 oscuro | `packages/ui/e2e/NebulaTagInput.a11y.spec.ts` (axe, contraste y `ringSuite` en claro y oscuro) |
| CL-05 | cumple | Enter agrega, Backspace en vacío quita la última, Tab alcanza cada «quitar»; sin capa flotante | `packages/ui/e2e/NebulaTagInput.a11y.spec.ts` y `packages/ui/tests/NebulaTagInput.test.ts` |
| CL-06 | cumple | El motivo de rechazo lleva tono error, icono `warning` y texto con rol status | `packages/ui/tests/NebulaTagInput.test.ts` |
| CL-07 | cumple | Transiciones de 0,001 ms con movimiento reducido | `packages/ui/e2e/NebulaTagInput.a11y.spec.ts` (movimiento reducido) |
| CL-08 | cumple | Cada «quitar» es solo icono con `aria-label` «Quitar {etiqueta}» | `packages/ui/tests/NebulaTagInput.test.ts` y axe |
| CL-09 | cumple | Quitar, contador y los motivos `empty`, `duplicate`, `too-long` y `max` salen del diccionario es y en; un motivo propio pasa por `t` | `packages/ui/tests/NebulaTagInput.test.ts` (diccionario eco e inglés) |
| CL-10 | cumple | Contador «n/max» con `.n-num` | `packages/ui/tests/NebulaTagInput.test.ts` (clase tabular) |
| CL-11 | no aplica | Error y máximo son estados del control, no de negocio | - |
| CL-12 | cumple | Claro y oscuro legibles | `packages/ui/e2e/NebulaTagInput.visual.spec.ts` con las 8 combinaciones (referencias locales de Chromium y Firefox) |
| CL-13 | cumple | Sin desbordamiento horizontal a 360 px | `packages/ui/e2e/NebulaTagInput.browsers.spec.ts` |
| CL-14 | cumple | Historias vacío, hover, presionado, foco, con etiquetas, máximo, error y deshabilitado | `NebulaTagInput.story.vue` y `packages/ui/e2e/NebulaTagInput.visual.spec.ts` |
| CL-15 | cumple | Umbrales 80 % y 60 % por archivo | Vitest v8: líneas 100 %, ramas 98.55 %; Stryker: 92.26 % |
| CL-16 | cumple | Dentro de 60 kB JS y 10 kB CSS | `npm run perf -w @nebulafrw/ui -- NebulaTagInput`: JS 16.19 kB, CSS 1.15 kB |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones | `NebulaTagInput.visual.spec.ts` y `NebulaTagInput.story.vue` |
| CL-18 | cumple | Solo props y eventos; prefijo `Nebula` | `packages/ui/src/index.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | cumple | Radios por token, 0 bordes estructurales | Revisión de estilos |
| CL-22 | cumple | Campo hundido, contenedores planos | Revisión de estilos |
| CL-23 | no aplica | Sin superficie flotante | - |
| CL-24 | no aplica | Sin fechas, importes ni números con formato regional | - |
| CL-25 | cumple | `close` y `warning` del registro vía `NebulaIcon` | `packages/ui/tests/NebulaTagInput.test.ts` (iconos y fuente sin Lucide) |
