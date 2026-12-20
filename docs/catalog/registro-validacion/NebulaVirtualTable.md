# Registro de validación: NebulaVirtualTable

| Campo | Valor |
|---|---|
| Componente | NebulaVirtualTable |
| Hito | HITO-018 |
| Fecha | 2026-12-18 |
| Veredicto | no cumple CL-15 (mutación pendiente de CI); la revisión con lector de pantalla (AC-055.1) y las referencias de capturas de CI siguen pendientes |

Auditoria WCAG 2.2 AA: pendiente

Limitaciones declaradas: markup propio con roles ARIA, sin biblioteca; altura de fila fija (sin filas de alto variable); sin selección, totales ni filas expandibles; en móvil se desplaza de lado. WebKit se verifica en CI.

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). La evidencia es un comando o una captura. Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@miguelalrendon/tokens` | `node scripts/check-vue-styles.mjs` |
| CL-02 | cumple | Alto de fila por `--h-row` (medido con una fila sonda); el compacto reduce la fila y pinta más filas | `e2e/NebulaVirtualTable.density.spec.ts` |
| CL-03 | cumple | Botones de orden de al menos 24×24 px en cómodo y compacto | `e2e/NebulaVirtualTable.density.spec.ts` |
| CL-04 | cumple | Encabezado y celdas 4.5:1, iconos de orden 3:1 y anillo de foco 3:1, en claro y oscuro | `e2e/NebulaVirtualTable.a11y.spec.ts` |
| CL-05 | cumple | Patrón grid de APG: flechas, Inicio, Fin, Ctrl+Inicio, Ctrl+Fin, RePág, AvPág y Enter; una sola parada de tabulación | `tests/NebulaVirtualTable.test.ts` y `e2e/NebulaVirtualTable.browsers.spec.ts` |
| CL-06 | no aplica | Ningún AC de US-063 define estados de negocio | - |
| CL-07 | cumple | Sin animaciones propias; la transición del botón de orden se anula con movimiento reducido | `e2e/NebulaVirtualTable.a11y.spec.ts` |
| CL-08 | cumple | `role="grid"` con `aria-rowcount`, `aria-rowindex` y `aria-sort`; los iconos de orden acompañan al texto | `e2e/NebulaVirtualTable.a11y.spec.ts` |
| CL-09 | cumple | Textos es y en (`nebula.virtualtable.*`) | `tests/NebulaVirtualTable.test.ts` |
| CL-10 | cumple | Cifras con `.n-num` (tabulares a la derecha) y negativos con signo | `e2e/NebulaVirtualTable.density.spec.ts` |
| CL-11 | no aplica | No usa estados de negocio | - |
| CL-12 | cumple | Claro y oscuro legibles | `e2e/NebulaVirtualTable.a11y.spec.ts`; comparación visual en CI (referencias pendientes) |
| CL-13 | cumple | Sin desbordamiento a 320 px | `e2e/NebulaVirtualTable.browsers.spec.ts` |
| CL-14 | cumple | Vacío, 10 000 y 100 000 filas, NaN, nulos, ids repetidos, marcado y texto largo, foco fuera de la ventana | `tests/NebulaVirtualTable.test.ts` |
| CL-15 | no cumple | Cobertura medida con `check:changed` (todos los archivos del componente sobre 80 %); la mutación se mide solo en CI | `npm run check:changed -w @miguelalrendon/ui -- --base aa94c55` |
| CL-16 | cumple | Entrada estática: JS 28.69 kB y CSS 0.8 kB gzip, sin fragmento diferido ni biblioteca de virtualización. Con 10 000 filas el desplazamiento mide 59.6 fps en Chromium (`e2e/NebulaVirtualTable.perf.spec.ts`). | `npm run perf -w @miguelalrendon/ui -- NebulaVirtualTable` |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones | `e2e/NebulaVirtualTable.visual.spec.ts` y `NebulaVirtualTable.story.vue` |
| CL-18 | cumple | Solo props, slots y eventos; prefijo `Nebula`; no muta `rows` | `src/entries/nebula-virtual-table.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | cumple | Radios por token; separadores finos, sin bordes estructurales | Revisión de estilos |
| CL-22 | cumple | Superficie plana; sin relieve neumórfico en celdas | Revisión de estilos |
| CL-23 | no aplica | No flota | - |
| CL-24 | cumple | Importes y cantidades con `formatNumber` y `region?` | `tests/NebulaVirtualTable.test.ts` |
| CL-25 | cumple | Iconos `sort`, `up`, `arrowdown` e `inbox` del registro Lucide | `tests/NebulaVirtualTable.test.ts` |
