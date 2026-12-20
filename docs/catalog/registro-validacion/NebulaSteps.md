# Registro de validación: NebulaSteps

| Campo | Valor |
|---|---|
| Componente | NebulaSteps |
| Hito | HITO-010 |
| Fecha | 2026-12-13 |
| Veredicto | no se acepta todavía: CL-15 no cumple hasta que CI mida la mutación; el resto de criterios verificables cumple en local; siguen pendientes la auditoría con lector de pantalla (AC-055.1), WebKit (CI) y las referencias de capturas de CI |

Auditoria WCAG 2.2 AA: pendiente

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). La evidencia es un comando o una captura. Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@miguelalrendon/tokens` | `node scripts/check-vue-styles.mjs --base e9d5f40` |
| CL-02 | cumple | Alturas y espaciados por tokens | `packages/ui/e2e/NebulaSteps.density.spec.ts` |
| CL-03 | cumple | Sin controles; los marcadores miden al menos 24 px | `packages/ui/e2e/NebulaSteps.density.spec.ts` |
| CL-04 | cumple | Texto 4.5:1 y controles e iconos 3:1 en claro y oscuro | `packages/ui/e2e/NebulaSteps.a11y.spec.ts` |
| CL-05 | no aplica | No es interactivo | - |
| CL-06 | cumple | Icono, texto y tono en completado, actual y con error | `packages/ui/tests/NebulaSteps.test.ts` |
| CL-07 | cumple | Sin animaciones propias; rige la regla global de movimiento reducido | Revisión de estilos |
| CL-08 | no aplica | Sin controles | - |
| CL-09 | cumple | Posición y estados del diccionario es y en | `packages/ui/tests/NebulaSteps.test.ts` |
| CL-10 | cumple | El número de paso usa `.n-num` | `packages/ui/tests/NebulaSteps.test.ts` |
| CL-11 | cumple | `completado`, `en-proceso` y `fallido` del catálogo | `packages/ui/tests/NebulaSteps.test.ts` |
| CL-12 | cumple | Claro y oscuro legibles | `packages/ui/e2e/NebulaSteps.visual.spec.ts` (la comparación corre en CI; referencias pendientes de generar) y `packages/ui/e2e/NebulaSteps.a11y.spec.ts` |
| CL-13 | cumple | Sin desbordamiento a 360 px | `packages/ui/e2e/NebulaSteps.browsers.spec.ts` |
| CL-14 | cumple | Pendiente, actual, completado y con error; sin interacción | `packages/ui/src/components/NebulaSteps.story.vue` |
| CL-15 | no cumple | Cobertura de 80 % cumplida en local; la mutación de 60 % se mide en CI y todavía no se ha ejecutado | `npm run check:changed -w @miguelalrendon/ui -- --base e9d5f40` |
| CL-16 | cumple | Dentro de 60 kB JS y 10 kB CSS | `npm run perf -w @miguelalrendon/ui -- NebulaSteps`: JS 19.33 kB, CSS 0.73 kB |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones | `packages/ui/src/components/NebulaSteps.story.vue` y `packages/ui/e2e/NebulaSteps.visual.spec.ts` |
| CL-18 | cumple | Solo props, eventos y slots; prefijo `Nebula` | `packages/ui/src/index.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | cumple | Marcadores circulares | Revisión de estilos |
| CL-22 | cumple | Componente plano, sin interactivos | Revisión de estilos |
| CL-23 | no aplica | Sin superficies flotantes | - |
| CL-24 | no aplica | Sin fechas ni números con formato regional | - |
| CL-25 | cumple | Iconos del registro, sin `registerIcons` | `packages/ui/tests/NebulaSteps.test.ts` |
