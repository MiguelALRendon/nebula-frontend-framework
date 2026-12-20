# Registro de validación: NebulaEditableLineGrid

| Campo | Valor |
|---|---|
| Componente | NebulaEditableLineGrid |
| Hito | HITO-018 |
| Fecha | 2026-12-18 |
| Veredicto | no cumple CL-15 (mutación pendiente de CI); la revisión con lector de pantalla (AC-055.1) y las referencias de capturas de CI siguen pendientes |

Auditoria WCAG 2.2 AA: pendiente

Limitaciones declaradas: las validaciones son obligatorio y número mayor o igual a 0; expone la validez global con `update:valid`; los editores de las celdas se vuelven inertes fuera del modo de edición. WebKit se verifica en CI.

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). La evidencia es un comando o una captura. Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@miguelalrendon/tokens` | `node scripts/check-vue-styles.mjs` |
| CL-02 | cumple | Alto de celda y de controles por `--h-row` y `--h-control*`; el compacto reduce el renglón | `e2e/NebulaEditableLineGrid.density.spec.ts` |
| CL-03 | cumple | Celdas navegables y botones de quitar y agregar de al menos 24×24 px | `e2e/NebulaEditableLineGrid.density.spec.ts` |
| CL-04 | cumple | Encabezado 4.5:1, icono de quitar 3:1 y anillo de foco de la celda 3:1 | `e2e/NebulaEditableLineGrid.a11y.spec.ts` |
| CL-05 | cumple | Patrón grid de APG en dos modos: navegación (flechas, Inicio, Fin, RePág, AvPág) y edición (Enter o F2 entra; Enter confirma y baja; Tab confirma y avanza; Escape revierte) | `tests/NebulaEditableLineGrid.test.ts` y `e2e/NebulaEditableLineGrid.browsers.spec.ts` |
| CL-06 | no aplica | Ningún AC de US-063 define estados de negocio | - |
| CL-07 | no aplica | Sin animaciones propias | - |
| CL-08 | cumple | Cada celda tiene nombre por columna y renglón, `aria-invalid` y valor; botón de quitar con etiqueta; región `aria-live` para agregar y quitar | `e2e/NebulaEditableLineGrid.a11y.spec.ts` |
| CL-09 | cumple | Textos es y en (`nebula.editablelinegrid.*`) | `tests/NebulaEditableLineGrid.test.ts` |
| CL-10 | cumple | Subtotal, total y cantidades con `.n-num` a la derecha | `e2e/NebulaEditableLineGrid.density.spec.ts` |
| CL-11 | no aplica | No usa estados de negocio | - |
| CL-12 | cumple | Claro y oscuro legibles | `e2e/NebulaEditableLineGrid.a11y.spec.ts`; comparación visual en CI (referencias pendientes) |
| CL-13 | cumple | Sin desbordamiento a 320 px | `e2e/NebulaEditableLineGrid.browsers.spec.ts` |
| CL-14 | cumple | Vacío, obligatorio vacío, negativo, opción inexistente, NaN, Infinity, ids repetidos, marcado, quitar el único renglón y Escape | `tests/NebulaEditableLineGrid.test.ts` y `tests/lineGrid.test.ts` |
| CL-15 | no cumple | Cobertura medida con `check:changed` (todos los archivos del componente sobre 80 %); la mutación se mide solo en CI | `npm run check:changed -w @miguelalrendon/ui -- --base aa94c55` |
| CL-16 | cumple | Entrada estática: JS 36.99 kB y CSS 3.19 kB gzip, sin fragmento diferido ni biblioteca de virtualización. | `npm run perf -w @miguelalrendon/ui -- NebulaEditableLineGrid` |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones | `e2e/NebulaEditableLineGrid.visual.spec.ts` y `NebulaEditableLineGrid.story.vue` |
| CL-18 | cumple | Solo props y eventos; prefijo `Nebula`; no muta `modelValue` | `src/entries/nebula-editable-line-grid.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | cumple | Radios por token; separadores finos, sin bordes estructurales | Revisión de estilos |
| CL-22 | cumple | Contenedor plano; el relieve lo ponen los controles interactivos | Revisión de estilos |
| CL-23 | no aplica | No flota | - |
| CL-24 | cumple | Importes y cantidades con `formatMoney`, `formatNumber` y `region?` | `tests/NebulaEditableLineGrid.test.ts` |
| CL-25 | cumple | Iconos `plus` y `trash` del registro Lucide | `tests/NebulaEditableLineGrid.test.ts` |
