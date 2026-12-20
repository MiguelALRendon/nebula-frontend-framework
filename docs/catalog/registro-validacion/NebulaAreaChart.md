# Registro de validación: NebulaAreaChart

| Campo | Valor |
|---|---|
| Componente | NebulaAreaChart |
| Hito | HITO-019, incremento 3 |
| Fecha | 2026-12-19 |
| Veredicto | no cumple CL-15 (mutación pendiente de CI); la revisión con lector de pantalla (AC-055.1) y las referencias de capturas de CI siguen pendientes |

Auditoria WCAG 2.2 AA: automática (axe, contraste medido, teclado y movimiento reducido) en verde; revisión con lector de pantalla pendiente

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@miguelalrendon/tokens` | `node scripts/check-vue-styles.mjs --base ec66caa` |
| CL-02 | cumple | el alto por defecto sale de `--chart-area-h` (220 px cómodo, 170 px compacto); `height` propio manda | `packages/ui/tests/NebulaAreaChart.test.ts` y `packages/ui/e2e/NebulaAreaChart.a11y.spec.ts` |
| CL-03 | no aplica | gráfica sin controles | `packages/ui/tests/NebulaAreaChart.test.ts` y `packages/ui/e2e/NebulaAreaChart.a11y.spec.ts` |
| CL-04 | cumple | Líneas, rótulos y leyenda 3:1 y 4.5:1 en claro y oscuro | `packages/ui/e2e/NebulaAreaChart.a11y.spec.ts` |
| CL-05 | cumple | Tab enfoca el gráfico con anillo visible y las flechas, Inicio y Fin recorren los puntos; el valor se muestra en el tooltip y se describe a lectores de pantalla | `packages/ui/e2e/NebulaAreaChart.a11y.spec.ts` y `packages/ui/tests/NebulaAreaChart.test.ts` |
| CL-06 | cumple | la leyenda y el aviso nombran cada serie; el color sale de la paleta compartida | `packages/ui/tests/NebulaAreaChart.test.ts` y `packages/ui/e2e/NebulaAreaChart.a11y.spec.ts` |
| CL-07 | cumple | La entrada del trazo se reduce con movimiento reducido (regla global de `base.css`) | `packages/ui/e2e/NebulaAreaChart.a11y.spec.ts` (matriz de ocho combinaciones con movimiento reducido) |
| CL-08 | no aplica | No es un control; `role="img"` con nombre del diccionario y resumen de valores | `packages/ui/e2e/NebulaAreaChart.a11y.spec.ts` |
| CL-09 | cumple | El nombre sale del diccionario con las series interpoladas (`nebula.chart.areaLabel`) | `packages/ui/tests/hito019Textos.test.ts` y `packages/ui/tests/NebulaAreaChart.test.ts` |
| CL-10 | cumple | los valores del aviso llevan `.n-num` y los ejes cifras tabulares | `packages/ui/tests/NebulaAreaChart.test.ts` y `packages/ui/e2e/NebulaAreaChart.a11y.spec.ts` |
| CL-11 | no aplica | sin estados de negocio | `packages/ui/tests/NebulaAreaChart.test.ts` y `packages/ui/e2e/NebulaAreaChart.a11y.spec.ts` |
| CL-12 | cumple | Claro y oscuro legibles | `packages/ui/e2e/NebulaAreaChart.visual.spec.ts` (la comparación corre en CI; referencias pendientes de generar) |
| CL-13 | cumple | Cabe en 360 px sin desbordar y sin errores de consola | `packages/ui/e2e/NebulaExistentes.browsers.spec.ts` |
| CL-14 | no aplica | Gráfica de lectura; las historias cubren base, dos series, vacía, un punto y con huecos | `NebulaAreaChart.story.vue` |
| CL-15 | no cumple | Cobertura de líneas 100 %, ramas 93.18 % y funciones 100 %; la mutación se mide solo en CI | `npm run check:changed -w @miguelalrendon/ui -- --base ec66caa` |
| CL-16 | cumple | Dentro de 60 kB JS y 10 kB CSS | `npm run perf -w @miguelalrendon/ui -- NebulaAreaChart`: JS 17.45 kB, CSS 0.6 kB |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones: base, dos-series, vacia, un-punto, con-huecos | `NebulaAreaChart.story.vue` y `packages/ui/e2e/NebulaAreaChart.visual.spec.ts` |
| CL-18 | cumple | Solo props, eventos y slots; prefijo `Nebula` | `packages/ui/src/index.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | no aplica | Trazo SVG sin contenedor propio | Revisión de estilos |
| CL-22 | cumple | Plana: no es un control | Revisión de estilos |
| CL-23 | cumple | El tooltip usa vidrio | Revisión de estilos |
| CL-24 | no aplica | Sin formatos que cambien por país | - |
| CL-25 | no aplica | Sin iconos | `packages/ui/tests/NebulaAreaChart.test.ts` |
