# Registro de validación: NebulaOrgChart

| Campo | Valor |
|---|---|
| Componente | NebulaOrgChart |
| Hito | HITO-017 |
| Fecha | 2026-12-18 |
| Veredicto | no cumple CL-15 (mutación pendiente de CI); la revisión con lector de pantalla (AC-055.1) y las referencias de capturas de CI siguen pendientes |

Auditoria WCAG 2.2 AA: pendiente

Limitaciones declaradas: HTML y CSS propios con roles ARIA, sin biblioteca; la jerarquía se corta a 50 niveles y 5 000 nodos. WebKit se verifica en CI.

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). La evidencia es un comando o una captura. Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@miguelalrendon/tokens`; conectores con `--text-3` y `--shell-line` | `node scripts/check-vue-styles.mjs` |
| CL-02 | cumple | Alto de nodo por `--h-row` y botón por `--h-control-sm`; el ancho no depende de la densidad | `e2e/NebulaOrgChart.density.spec.ts` |
| CL-03 | cumple | Nodos y botones de expandir miden al menos 24×24 px en cómodo y compacto | `e2e/NebulaOrgChart.density.spec.ts` |
| CL-04 | cumple | Nombre y cargo 4.5:1, conectores e iconos 3:1 y anillo de foco 3:1, en claro y oscuro | `e2e/NebulaOrgChart.a11y.spec.ts` |
| CL-05 | cumple | Patrón treeview: abajo, arriba, derecha, izquierda, Inicio, Fin, Enter y Espacio; una parada de tabulación | `e2e/NebulaOrgChart.browsers.spec.ts` y `tests/NebulaOrgChart.test.ts` |
| CL-06 | no aplica | Ningún AC de US-061 define estados de negocio | - |
| CL-07 | cumple | Sin animaciones propias; las transiciones del botón se anulan con movimiento reducido | `e2e/NebulaOrgChart.a11y.spec.ts` |
| CL-08 | cumple | Botón de expandir con etiqueta del diccionario; el avatar es decorativo (`aria-hidden`); el nombre del nodo sale de su contenido | `tests/NebulaOrgChart.test.ts` |
| CL-09 | cumple | Textos es y en (`nebula.orgchart.*`) | `tests/NebulaOrgChart.test.ts` |
| CL-10 | no aplica | No muestra cifras | - |
| CL-11 | no aplica | No usa estados de negocio | - |
| CL-12 | cumple | Claro y oscuro legibles | `e2e/NebulaOrgChart.a11y.spec.ts`; comparación visual en CI (referencias pendientes) |
| CL-13 | cumple | Sin desbordamiento a 320 px: el árbol desplaza dentro de su caja | `e2e/NebulaOrgChart.browsers.spec.ts` |
| CL-14 | cumple | Vacío, huérfano, ciclo, varias raíces, colapsado, datos hostiles y foco | `tests/NebulaOrgChart.test.ts` |
| CL-15 | no cumple | Cobertura 100 % líneas, 95.34 % ramas, 100 % funciones y 100 % sentencias (`OrgBranch` y `orgModel.ts` 100 %); la mutación se mide solo en CI | `npm run check:changed -w @miguelalrendon/ui -- --base 827b56a` |
| CL-16 | cumple | Entrada estática: JS 26.69 kB y CSS 2.06 kB gzip, sin fragmento diferido | `npm run perf -w @miguelalrendon/ui -- NebulaOrgChart` |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones | `e2e/NebulaOrgChart.visual.spec.ts` y `NebulaOrgChart.story.vue` |
| CL-18 | cumple | Solo props, slot y eventos; prefijo `Nebula`; no muta `nodes` | `src/entries/org-chart.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | cumple | Radios por token; conectores finos, sin bordes estructurales | Revisión de estilos |
| CL-22 | cumple | Nodos planos; solo el botón lleva relieve | Revisión de estilos |
| CL-23 | no aplica | No flota | - |
| CL-24 | no aplica | No muestra fechas ni números | - |
| CL-25 | cumple | Iconos `down` y `right` del registro Lucide | `tests/NebulaOrgChart.test.ts` |
