# Registro de validación: NebulaWaterfallChart

| Campo | Valor |
|---|---|
| Componente | NebulaWaterfallChart |
| Hito | HITO-014 |
| Fecha | 2026-12-18 |
| Veredicto | no cumple CL-15 (mutación pendiente de CI); la revisión con lector de pantalla (AC-055.1) y las referencias de capturas de CI siguen pendientes |

Auditoria WCAG 2.2 AA: pendiente

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). La evidencia es un comando o una captura. Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@miguelalrendon/tokens`; los colores de serie llegan por `style` desde la paleta o el consumidor | `node scripts/check-vue-styles.mjs --base HEAD` |
| CL-02 | cumple | Márgenes y filas desde `--sp-*`, `--h-row` y `--tap`; la geometría SVG usa un `viewBox` fijo con ancho mínimo | `packages/ui/e2e/NebulaWaterfallChart.browsers.spec.ts` |
| CL-03 | cumple | Barra de al menos 24×24 px CSS en cómodo y compacto | `packages/ui/e2e/NebulaWaterfallChart.density.spec.ts` |
| CL-04 | cumple | Texto 4.5:1 y marcas 3:1 con la paleta por defecto en claro y oscuro; los colores del consumidor son su responsabilidad | `packages/ui/e2e/NebulaWaterfallChart.a11y.spec.ts` |
| CL-05 | cumple | Una sola parada de tabulación, flechas, Inicio y Fin, y anillo de foco de 3:1 | `packages/ui/e2e/NebulaWaterfallChart.a11y.spec.ts` |
| CL-06 | cumple | El valor se lee como cifra y la tabla de datos oculta lo repite; el color nunca es el único canal | `packages/ui/tests/NebulaWaterfallChart.test.ts` |
| CL-07 | cumple | Las transiciones usan tokens que bajan a 1 ms con movimiento reducido | `packages/ui/e2e/NebulaWaterfallChart.visual.spec.ts` (combinaciones con movimiento reducido) |
| CL-08 | no aplica | Sin controles de solo icono | - |
| CL-09 | cumple | Textos `nebula.chart.*` en es y en | `packages/ui/tests/NebulaWaterfallChart.test.ts` |
| CL-10 | cumple | Cifras con `.n-num` (`text-anchor="end"` en los ejes SVG) | `packages/ui/tests/NebulaWaterfallChart.test.ts` |
| CL-11 | cumple | Aumento con tono éxito e icono `up`, disminución con tono error e icono `arrowdown`, y signo en el texto | `packages/ui/tests/NebulaWaterfallChart.test.ts` |
| CL-12 | cumple | Claro y oscuro legibles | `packages/ui/e2e/NebulaWaterfallChart.a11y.spec.ts`; la comparación visual corre en CI (referencias pendientes de generar) |
| CL-13 | cumple | Sin desbordamiento a 320 px, con textos sin espacios y desplazamiento interno cuando el `viewBox` es más ancho | `packages/ui/e2e/NebulaWaterfallChart.browsers.spec.ts` |
| CL-14 | cumple | Ninguna operación depende solo de hover: el teclado y la tabla ofrecen lo mismo; con `dataToggle` el botón «Ver datos» muestra una tabla visible desde la que también se elige | `packages/ui/e2e/NebulaWaterfallChart.a11y.spec.ts` |
| CL-15 | no cumple | Cobertura al menos 100 %; la mutación se mide solo en CI | `npm run check:changed -w @miguelalrendon/ui -- --base d563326` |
| CL-16 | cumple | Dentro de 60 kB JS y 10 kB CSS | `npm run perf -w @miguelalrendon/ui -- NebulaWaterfallChart`: JS 25.06 kB, CSS 2.18 kB |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones | `packages/ui/e2e/NebulaWaterfallChart.visual.spec.ts` y `NebulaWaterfallChart.story.vue` |
| CL-18 | cumple | Solo props, eventos y slots; prefijo `Nebula` | `packages/ui/src/index.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | cumple | Radios por token y 0 bordes estructurales | Revisión de estilos |
| CL-22 | cumple | Contenedor plano; solo lo interactivo lleva relieve | Revisión de estilos |
| CL-23 | no aplica | No flota | - |
| CL-24 | cumple | Cifras formateadas según la región o la prop `region` | `packages/ui/tests/NebulaWaterfallChart.test.ts` |
| CL-25 | cumple | Iconos del registro; funcionan con `registerIcons({})` vacío o con un icono sustituido | `packages/ui/tests/NebulaWaterfallChart.test.ts` |
