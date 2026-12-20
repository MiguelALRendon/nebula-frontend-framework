# Registro de validación: NebulaTreemapChart

| Campo | Valor |
|---|---|
| Componente | NebulaTreemapChart |
| Hito | HITO-014 |
| Fecha | 2026-12-18 |
| Veredicto | no cumple CL-15 (mutación pendiente de CI); la revisión con lector de pantalla (AC-055.1) y las referencias de capturas de CI siguen pendientes |

Auditoria WCAG 2.2 AA: pendiente

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). La evidencia es un comando o una captura. Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@miguelalrendon/tokens`; los colores de serie llegan por `style` desde la paleta o el consumidor | `node scripts/check-vue-styles.mjs --base HEAD` |
| CL-02 | cumple | Márgenes y filas desde `--sp-*`, `--h-row` y `--tap`; la geometría SVG usa un `viewBox` fijo con ancho mínimo | `packages/ui/e2e/NebulaTreemapChart.browsers.spec.ts` |
| CL-03 | cumple | Hojas de la historia `jerarquia` de al menos 24×24 px CSS; los rectángulos diminutos conservan su proporción y se eligen desde la tabla de datos oculta (decisión del responsable) | `packages/ui/e2e/NebulaTreemapChart.density.spec.ts` |
| CL-04 | cumple | Marcas 3:1 con la paleta por defecto; las etiquetas llevan un halo del color de la tarjeta (el contraste del texto SVG no lo mide axe) | `packages/ui/e2e/NebulaTreemapChart.a11y.spec.ts` |
| CL-05 | cumple | Una sola parada de tabulación, flechas, Inicio y Fin, y anillo de foco de 3:1 | `packages/ui/e2e/NebulaTreemapChart.a11y.spec.ts` |
| CL-06 | cumple | El valor se lee como cifra y la tabla de datos oculta lo repite; el color nunca es el único canal | `packages/ui/tests/NebulaTreemapChart.test.ts` |
| CL-07 | cumple | Las transiciones usan tokens que bajan a 1 ms con movimiento reducido | `packages/ui/e2e/NebulaTreemapChart.visual.spec.ts` (combinaciones con movimiento reducido) |
| CL-08 | no aplica | Sin controles de solo icono | - |
| CL-09 | cumple | Textos `nebula.chart.*` en es y en | `packages/ui/tests/NebulaTreemapChart.test.ts` |
| CL-10 | cumple | Cifras con `.n-num` (`text-anchor="end"` en los ejes SVG) | `packages/ui/tests/NebulaTreemapChart.test.ts` |
| CL-11 | no aplica | Las áreas no son estados de negocio | - |
| CL-12 | cumple | Claro y oscuro legibles | `packages/ui/e2e/NebulaTreemapChart.a11y.spec.ts`; la comparación visual corre en CI (referencias pendientes de generar) |
| CL-13 | cumple | Sin desbordamiento a 320 px, con textos sin espacios y desplazamiento interno cuando el `viewBox` es más ancho | `packages/ui/e2e/NebulaTreemapChart.browsers.spec.ts` |
| CL-14 | cumple | Ninguna operación depende solo de hover: el teclado y la tabla ofrecen lo mismo | `packages/ui/e2e/NebulaTreemapChart.a11y.spec.ts` |
| CL-15 | no cumple | Cobertura al menos 88 % de ramas y 100 % de líneas; la mutación se mide solo en CI | `npm run check:changed -w @miguelalrendon/ui -- --base d563326` |
| CL-16 | cumple | Dentro de 60 kB JS y 10 kB CSS | `npm run perf -w @miguelalrendon/ui -- NebulaTreemapChart`: JS 24.9 kB, CSS 2.12 kB |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones | `packages/ui/e2e/NebulaTreemapChart.visual.spec.ts` y `NebulaTreemapChart.story.vue` |
| CL-18 | cumple | Solo props, eventos y slots; prefijo `Nebula` | `packages/ui/src/index.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | cumple | Radios por token y 0 bordes estructurales | Revisión de estilos |
| CL-22 | cumple | Contenedor plano; solo lo interactivo lleva relieve | Revisión de estilos |
| CL-23 | no aplica | No flota | - |
| CL-24 | cumple | Cifras formateadas según la región o la prop `region` | `packages/ui/tests/NebulaTreemapChart.test.ts` |
| CL-25 | no aplica | Sin iconos | - |
