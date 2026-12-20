# Registro de validación: NebulaFlowEditor

| Campo | Valor |
|---|---|
| Componente | NebulaFlowEditor |
| Hito | HITO-017 |
| Fecha | 2026-12-18 |
| Veredicto | no cumple CL-15 (mutación pendiente de CI); la revisión con lector de pantalla (AC-055.1) y las referencias de capturas de CI siguen pendientes |

Auditoria WCAG 2.2 AA: pendiente

Limitaciones declaradas: envuelve Vue Flow (ADR 0025), cargado con `import()` (56.59 kB de JS gzip diferidos); no se usa su hoja de estilos ni su teclado. Las aristas no son enfocables: se gestionan desde el panel del nodo. WebKit se verifica en CI.

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). La evidencia es un comando o una captura. Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@miguelalrendon/tokens`; las reglas estructurales de Vue Flow se reescriben con tokens | `node scripts/check-vue-styles.mjs` |
| CL-02 | cumple | Alto del lienzo por `--h-control` y botones por `--h-control-sm`; más bajos en compacto | `e2e/NebulaFlowEditor.density.spec.ts` |
| CL-03 | cumple | Nodos, asas de conexión y botones miden al menos 24×24 px en cómodo y compacto | `e2e/NebulaFlowEditor.density.spec.ts` |
| CL-04 | cumple | Texto del nodo 4.5:1, aristas, asas e iconos 3:1 y anillo de foco 3:1, en claro y oscuro | `e2e/NebulaFlowEditor.a11y.spec.ts` |
| CL-05 | cumple | Nodos enfocables; flechas (10 px, Mayús 50), Supr, Enter, Espacio, `C` y Escape; panel con botones equivalentes | `e2e/NebulaFlowEditor.browsers.spec.ts` y `tests/NebulaFlowEditor.test.ts` |
| CL-06 | no aplica | Ningún AC de US-062 define estados de negocio | - |
| CL-07 | cumple | Zoom y ajustar vista con duración cero en movimiento reducido; transiciones de los nodos anuladas | `e2e/NebulaFlowEditor.a11y.spec.ts` |
| CL-08 | cumple | Lienzo `application` con nombre y recuento, nodos y aristas con nombre traducido, estado seleccionado y región `aria-live` | `tests/NebulaFlowEditor.test.ts` y `e2e/NebulaFlowEditor.a11y.spec.ts` |
| CL-09 | cumple | Textos es y en (`nebula.floweditor.*`) | `tests/NebulaFlowEditor.test.ts` |
| CL-10 | cumple | Las coordenadas del panel usan cifras tabulares | `src/components/NebulaFlowEditor.vue` |
| CL-11 | no aplica | No usa estados de negocio | - |
| CL-12 | cumple | Claro y oscuro legibles | `e2e/NebulaFlowEditor.a11y.spec.ts`; comparación visual en CI (referencias pendientes) |
| CL-13 | cumple | Sin desbordamiento a 320 px; el lienzo recorta y el panel parte textos | `e2e/NebulaFlowEditor.browsers.spec.ts` |
| CL-14 | cumple | Vacío, cargando, error de carga, solo lectura, ids repetidos, aristas inválidas, etiquetas con marcado, coordenadas extremas y 200 nodos | `tests/NebulaFlowEditor.test.ts`, `tests/flowModel.test.ts` y `e2e/NebulaFlowEditor.browsers.spec.ts` |
| CL-15 | no cumple | Cobertura 100 % líneas, 96.77 % ramas, 100 % funciones y 98.81 % sentencias (`flowModel.ts` 100 %); la mutación se mide solo en CI | `npm run check:changed -w @miguelalrendon/ui -- --base 827b56a` |
| CL-16 | cumple | Entrada estática: JS 30.98 kB y CSS 2.59 kB gzip; diferido 56.59 kB de JS y sin CSS | `npm run perf -w @miguelalrendon/ui -- NebulaFlowEditor` |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones | `e2e/NebulaFlowEditor.visual.spec.ts` y `NebulaFlowEditor.story.vue` |
| CL-18 | cumple | Solo props y eventos; prefijo `Nebula`; no muta `modelValue`; subruta `@miguelalrendon/ui/flow-editor` | `src/entries/flow-editor.ts` y `tests/entries.test.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | cumple | Radios por token; sin bordes estructurales | Revisión de estilos |
| CL-22 | cumple | Los nodos interactivos van elevados y el lienzo es plano | Revisión de estilos |
| CL-23 | no aplica | No flota | - |
| CL-24 | no aplica | No muestra fechas; las coordenadas no dependen de la región | - |
| CL-25 | cumple | Iconos `plus`, `zoom-in`, `zoom-out`, `maximize`, `left`, `right`, `up`, `arrowdown`, `link`, `trash` y `minus` del registro Lucide | `tests/icons.test.ts` |
