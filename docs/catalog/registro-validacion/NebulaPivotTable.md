# Registro de validación: NebulaPivotTable

| Campo | Valor |
|---|---|
| Componente | NebulaPivotTable |
| Hito | HITO-018 |
| Fecha | 2026-12-18 |
| Veredicto | no cumple CL-15 (mutación pendiente de CI); la revisión con lector de pantalla (AC-055.1) y las referencias de capturas de CI siguen pendientes |

Auditoria WCAG 2.2 AA: pendiente

Limitaciones declaradas: sin arrastrar campos entre ejes, sin cabeceras agrupadas, sin expandir ni orden; más de 200 combinaciones de columna se recortan y se reportan. WebKit se verifica en CI.

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). La evidencia es un comando o una captura. Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@miguelalrendon/tokens` | `node scripts/check-vue-styles.mjs` |
| CL-02 | cumple | Hereda la densidad de `NebulaTable` (`--h-row`) | `e2e/NebulaPivotTable.density.spec.ts` |
| CL-03 | no aplica | No tiene controles propios; no ordena, expande ni selecciona | - |
| CL-04 | cumple | Cabeceras, celdas y totales 4.5:1 en claro y oscuro | `e2e/NebulaPivotTable.a11y.spec.ts` |
| CL-05 | no aplica | Tabla de solo lectura sin elementos interactivos | - |
| CL-06 | no aplica | Ningún AC de US-063 define estados de negocio | - |
| CL-07 | no aplica | Sin animaciones | - |
| CL-08 | cumple | `table` con nombre, `th scope="col"` y fila de totales con `th scope="row"` | `e2e/NebulaPivotTable.a11y.spec.ts` |
| CL-09 | cumple | Textos es y en (`nebula.pivottable.*`) | `tests/NebulaPivotTable.test.ts` |
| CL-10 | cumple | Celdas y totales con `.n-num`; negativos con signo | `e2e/NebulaPivotTable.density.spec.ts` |
| CL-11 | no aplica | No usa estados de negocio | - |
| CL-12 | cumple | Claro y oscuro legibles | `e2e/NebulaPivotTable.a11y.spec.ts`; comparación visual en CI (referencias pendientes) |
| CL-13 | cumple | Sin desbordamiento a 320 px | `e2e/NebulaPivotTable.browsers.spec.ts` |
| CL-14 | cumple | Sin datos, NaN, Infinity, texto, nulos, claves sintéticas y más de 200 columnas (`too-many-columns`) | `tests/NebulaPivotTable.test.ts` y `tests/pivot.test.ts` |
| CL-15 | no cumple | Cobertura medida con `check:changed` (todos los archivos del componente sobre 80 %); la mutación se mide solo en CI | `npm run check:changed -w @miguelalrendon/ui -- --base aa94c55` |
| CL-16 | cumple | Entrada estática: JS 35.49 kB y CSS 3.49 kB gzip, sin fragmento diferido ni biblioteca de virtualización. | `npm run perf -w @miguelalrendon/ui -- NebulaPivotTable` |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones | `e2e/NebulaPivotTable.visual.spec.ts` y `NebulaPivotTable.story.vue` |
| CL-18 | cumple | Solo props y eventos; prefijo `Nebula`; compone `NebulaTable` por su API pública | `src/entries/nebula-pivot-table.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | cumple | Radios por token; separadores finos, sin bordes estructurales | Revisión de estilos |
| CL-22 | cumple | Contenedor plano de `NebulaTable` | Revisión de estilos |
| CL-23 | no aplica | No flota | - |
| CL-24 | cumple | Importes y cantidades con `formatMoney`, `formatNumber` y `region?` | `tests/NebulaPivotTable.test.ts` |
| CL-25 | cumple | Icono `inbox` heredado de `NebulaTable` | `tests/NebulaPivotTable.test.ts` |
