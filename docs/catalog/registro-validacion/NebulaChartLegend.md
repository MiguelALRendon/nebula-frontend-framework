# Registro de validación: NebulaChartLegend

| Campo | Valor |
|---|---|
| Componente | NebulaChartLegend |
| Hito | HITO-014 |
| Fecha | 2026-12-18 |
| Veredicto | no cumple CL-15 (mutación pendiente de CI); la revisión con lector de pantalla (AC-055.1) y las referencias de capturas de CI siguen pendientes |

Auditoria WCAG 2.2 AA: pendiente

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). La evidencia es un comando o una captura. Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@miguelalrendon/tokens`; los colores de serie llegan por `style` desde la paleta o el consumidor | `node scripts/check-vue-styles.mjs --base HEAD` |
| CL-02 | cumple | Espaciados y altura mínima desde `--sp-*`, `--h-row` y `--tap`; los items se ajustan en varias filas | `packages/ui/e2e/NebulaChartLegend.browsers.spec.ts` |
| CL-03 | cumple | Cada item de al menos 24×24 px CSS en cómodo y compacto | `packages/ui/e2e/NebulaChartLegend.density.spec.ts` |
| CL-04 | cumple | Texto del item sobre la superficie, muestra de color 3:1 y icono de ojo atenuado con el color de texto secundario; axe en claro y oscuro | `packages/ui/e2e/NebulaChartLegend.a11y.spec.ts` |
| CL-05 | cumple | Una sola parada de tabulación, flechas, Inicio y Fin; Enter y Espacio llegan como clic nativo del botón; anillo de foco de 3:1 | `packages/ui/e2e/NebulaChartLegend.a11y.spec.ts` |
| CL-06 | cumple | El valor se lee como cifra y la tabla de datos oculta lo repite; el color nunca es el único canal | `packages/ui/tests/NebulaChartLegend.test.ts` |
| CL-07 | cumple | Las transiciones usan tokens que bajan a 1 ms con movimiento reducido | `packages/ui/e2e/NebulaChartLegend.visual.spec.ts` (combinaciones con movimiento reducido) |
| CL-08 | no aplica | Sin controles de solo icono | - |
| CL-09 | cumple | Textos `nebula.chart.*` en es y en | `packages/ui/tests/NebulaChartLegend.test.ts` |
| CL-10 | no aplica | Sin cifras | - |
| CL-11 | no aplica | Activo e inactivo no son estados de negocio | - |
| CL-12 | cumple | Claro y oscuro legibles | `packages/ui/e2e/NebulaChartLegend.a11y.spec.ts`; la comparación visual corre en CI (referencias pendientes de generar) |
| CL-13 | cumple | Sin desbordamiento a 320 px, con textos sin espacios | `packages/ui/e2e/NebulaChartLegend.browsers.spec.ts` |
| CL-14 | cumple | Ninguna operación depende solo de hover: el teclado y la tabla ofrecen lo mismo | `packages/ui/e2e/NebulaChartLegend.a11y.spec.ts` |
| CL-15 | no cumple | Cobertura al menos 88 % de ramas y 100 % de líneas; la mutación se mide solo en CI | `npm run check:changed -w @miguelalrendon/ui -- --base d563326` |
| CL-16 | cumple | Dentro de 60 kB JS y 10 kB CSS | `npm run perf -w @miguelalrendon/ui -- NebulaChartLegend`: JS 21.59 kB, CSS 0.55 kB |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones | `packages/ui/e2e/NebulaChartLegend.visual.spec.ts` y `NebulaChartLegend.story.vue` |
| CL-18 | cumple | Solo props, eventos y slots; prefijo `Nebula` | `packages/ui/src/index.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | cumple | Radios por token y 0 bordes estructurales | Revisión de estilos |
| CL-22 | cumple | Contenedor plano; solo lo interactivo lleva relieve | Revisión de estilos |
| CL-23 | no aplica | No flota | - |
| CL-24 | no aplica | Sin cifras ni fechas | - |
| CL-25 | cumple | El icono `eye` sale del registro `icons` y funciona con un registro vacío | `packages/ui/tests/NebulaChartLegend.test.ts` |
