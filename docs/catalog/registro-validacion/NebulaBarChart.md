# Registro de validación: NebulaBarChart

| Campo | Valor |
|---|---|
| Componente | NebulaBarChart |
| Hito | HITO-019, incremento 3 |
| Fecha | 2026-12-19 |
| Veredicto | no cumple CL-15 (mutación pendiente de CI); la revisión con lector de pantalla (AC-055.1) y las referencias de capturas de CI siguen pendientes |

Auditoria WCAG 2.2 AA: automática (axe, contraste medido, teclado y movimiento reducido) en verde; revisión con lector de pantalla pendiente

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@miguelalrendon/tokens` | `node scripts/check-vue-styles.mjs --base ec66caa` |
| CL-02 | cumple | el alto por defecto sale de `--chart-h` (190 px cómodo, 150 px compacto) | `packages/ui/tests/NebulaBarChart.test.ts` y `packages/ui/e2e/NebulaBarChart.a11y.spec.ts` |
| CL-03 | cumple | la gráfica no tiene controles; el botón «Ver datos» (`dataToggle`) mide al menos 24 por 24 px | `packages/ui/tests/NebulaBarChart.test.ts` y `packages/ui/e2e/NebulaBarChart.a11y.spec.ts` |
| CL-04 | cumple | Barras 3:1 y rótulos 4.5:1 en claro y oscuro | `packages/ui/e2e/NebulaBarChart.a11y.spec.ts` |
| CL-05 | cumple | Los valores se describen a lectores de pantalla; con `dataToggle` el botón «Ver datos» se alcanza y activa con teclado (`aria-expanded`, `aria-controls`) | `packages/ui/e2e/NebulaBarChart.a11y.spec.ts` |
| CL-06 | cumple | `role=img` con nombre de las series; color por serie de la paleta | `packages/ui/tests/NebulaBarChart.test.ts` y `packages/ui/e2e/NebulaBarChart.a11y.spec.ts` |
| CL-07 | cumple | La entrada escalonada se reduce con movimiento reducido (regla global de `base.css`) | `packages/ui/e2e/NebulaBarChart.a11y.spec.ts` (matriz de ocho combinaciones con movimiento reducido) |
| CL-08 | no aplica | No es un control; `role="img"` con nombre del diccionario y resumen de valores | `packages/ui/e2e/NebulaBarChart.a11y.spec.ts` |
| CL-09 | cumple | El nombre sale del diccionario con las series interpoladas (`nebula.chart.barLabel`) | `packages/ui/tests/hito019Textos.test.ts` y `packages/ui/tests/NebulaBarChart.test.ts` |
| CL-10 | no aplica | los valores van en el `title` nativo de cada barra, que no admite estilo; con `dataToggle` la tabla visible los muestra con cifras tabulares | `packages/ui/tests/NebulaBarChart.test.ts` y `packages/ui/e2e/NebulaBarChart.a11y.spec.ts` |
| CL-11 | no aplica | sin estados de negocio | `packages/ui/tests/NebulaBarChart.test.ts` y `packages/ui/e2e/NebulaBarChart.a11y.spec.ts` |
| CL-12 | cumple | Claro y oscuro legibles | `packages/ui/e2e/NebulaBarChart.visual.spec.ts` (la comparación corre en CI; referencias pendientes de generar) |
| CL-13 | cumple | Cabe en 360 px sin desbordar y sin errores de consola | `packages/ui/e2e/NebulaExistentes.browsers.spec.ts` |
| CL-14 | cumple | Sin hover como único canal: con `dataToggle` el botón «Ver datos» muestra una tabla visible con los mismos valores; las historias cubren una serie, dos, vacía, ceros, altura propia y con tabla | `NebulaBarChart.story.vue` |
| CL-15 | no cumple | Cobertura de líneas 100 %, ramas 95 % y funciones 100 %; la mutación se mide solo en CI | `npm run check:changed -w @miguelalrendon/ui -- --base ec66caa` |
| CL-16 | cumple | Dentro de 60 kB JS y 10 kB CSS | `npm run perf -w @miguelalrendon/ui -- NebulaBarChart`: JS 15.62 kB, CSS 0.43 kB |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones: una-serie, dos-series, vacia, ceros, altura-propia, con-tabla | `NebulaBarChart.story.vue` y `packages/ui/e2e/NebulaBarChart.visual.spec.ts` |
| CL-18 | cumple | Solo props, eventos y slots; prefijo `Nebula` | `packages/ui/src/index.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | no aplica | Barras sin contenedor propio | Revisión de estilos |
| CL-22 | cumple | Plana: no es un control | Revisión de estilos |
| CL-23 | no aplica | No es flotante | Revisión de estilos |
| CL-24 | no aplica | Sin formatos que cambien por país | - |
| CL-25 | no aplica | Sin iconos | `packages/ui/tests/NebulaBarChart.test.ts` |
