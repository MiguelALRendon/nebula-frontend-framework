# Registro de validación: NebulaDonutChart

| Campo | Valor |
|---|---|
| Componente | NebulaDonutChart |
| Hito | HITO-019, incremento 3 |
| Fecha | 2026-12-19 |
| Veredicto | no cumple CL-15 (mutación pendiente de CI); la revisión con lector de pantalla (AC-055.1) y las referencias de capturas de CI siguen pendientes |

Auditoria WCAG 2.2 AA: automática (axe, contraste medido, teclado y movimiento reducido) en verde; revisión con lector de pantalla pendiente

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@miguelalrendon/tokens` | `node scripts/check-vue-styles.mjs --base ec66caa` |
| CL-02 | cumple | el tamaño por defecto sale de `--donut-size` (170 px cómodo, 140 px compacto) | `packages/ui/tests/NebulaDonutChart.test.ts` y `packages/ui/e2e/NebulaDonutChart.a11y.spec.ts` |
| CL-03 | no aplica | gráfica sin controles | `packages/ui/tests/NebulaDonutChart.test.ts` y `packages/ui/e2e/NebulaDonutChart.a11y.spec.ts` |
| CL-04 | cumple | Segmentos 3:1 y leyenda 4.5:1 en claro y oscuro | `packages/ui/e2e/NebulaDonutChart.a11y.spec.ts` |
| CL-05 | no aplica | Gráfica de lectura sin acciones; los valores están en la leyenda visible y en el nombre accesible | `packages/ui/e2e/NebulaDonutChart.a11y.spec.ts` |
| CL-06 | cumple | la leyenda nombra cada segmento; `color` opcional con la paleta compartida | `packages/ui/tests/NebulaDonutChart.test.ts` y `packages/ui/e2e/NebulaDonutChart.a11y.spec.ts` |
| CL-07 | cumple | La entrada escalonada se reduce con movimiento reducido (regla global de `base.css`) | `packages/ui/e2e/NebulaDonutChart.a11y.spec.ts` (matriz de ocho combinaciones con movimiento reducido) |
| CL-08 | no aplica | No es un control; `role="img"` con nombre del diccionario | `packages/ui/e2e/NebulaDonutChart.a11y.spec.ts` |
| CL-09 | cumple | El nombre sale del diccionario (`nebula.chart.donutLabel`) | `packages/ui/tests/hito019Textos.test.ts` y `packages/ui/tests/NebulaDonutChart.test.ts` |
| CL-10 | cumple | los valores de la leyenda llevan `.n-num` | `packages/ui/tests/NebulaDonutChart.test.ts` y `packages/ui/e2e/NebulaDonutChart.a11y.spec.ts` |
| CL-11 | no aplica | sin estados de negocio | `packages/ui/tests/NebulaDonutChart.test.ts` y `packages/ui/e2e/NebulaDonutChart.a11y.spec.ts` |
| CL-12 | cumple | Claro y oscuro legibles | `packages/ui/e2e/NebulaDonutChart.visual.spec.ts` (la comparación corre en CI; referencias pendientes de generar) |
| CL-13 | cumple | Cabe en 360 px sin desbordar y sin errores de consola | `packages/ui/e2e/NebulaExistentes.browsers.spec.ts` |
| CL-14 | no aplica | Gráfica de lectura; las historias cubren base, colores propios, sin datos y total cero | `NebulaDonutChart.story.vue` |
| CL-15 | no cumple | Cobertura de líneas 100 %, ramas 95 % y funciones 100 %; la mutación se mide solo en CI | `npm run check:changed -w @miguelalrendon/ui -- --base ec66caa` |
| CL-16 | cumple | Dentro de 60 kB JS y 10 kB CSS | `npm run perf -w @miguelalrendon/ui -- NebulaDonutChart`: JS 15.97 kB, CSS 0.55 kB |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones: base, colores-propios, sin-datos, total-cero | `NebulaDonutChart.story.vue` y `packages/ui/e2e/NebulaDonutChart.visual.spec.ts` |
| CL-18 | cumple | Solo props, eventos y slots; prefijo `Nebula` | `packages/ui/src/index.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | no aplica | Anillo SVG sin contenedor propio | Revisión de estilos |
| CL-22 | cumple | Plana: no es un control | Revisión de estilos |
| CL-23 | no aplica | No es flotante | Revisión de estilos |
| CL-24 | no aplica | Sin formatos que cambien por país | - |
| CL-25 | no aplica | Sin iconos | `packages/ui/tests/NebulaDonutChart.test.ts` |
