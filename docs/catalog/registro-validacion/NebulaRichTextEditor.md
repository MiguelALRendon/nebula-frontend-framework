# Registro de validación: NebulaRichTextEditor

| Campo | Valor |
|---|---|
| Componente | NebulaRichTextEditor |
| Hito | HITO-017 |
| Fecha | 2026-12-18 |
| Veredicto | no cumple CL-15 (mutación pendiente de CI); la revisión con lector de pantalla (AC-055.1) y las referencias de capturas de CI siguen pendientes |

Auditoria WCAG 2.2 AA: pendiente

Limitaciones declaradas: envuelve Tiptap (ADR 0024), cargado con `import()`; el fragmento diferido pesa 152.6 kB de JS gzip, por encima de 100 kB, con motivo en el ADR. El `v-model` es HTML saneado con lista blanca propia. WebKit se verifica en CI.

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). La evidencia es un comando o una captura. Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@miguelalrendon/tokens`; el contenido de ProseMirror se viste con reglas propias | `node scripts/check-vue-styles.mjs` |
| CL-02 | cumple | Botones por `--h-control-sm` y alto mínimo del contenido por `--h-control`; más bajos en compacto | `e2e/NebulaRichTextEditor.density.spec.ts` |
| CL-03 | cumple | Botones de la barra y de la fila de enlace miden al menos 24×24 px en cómodo y compacto | `e2e/NebulaRichTextEditor.density.spec.ts` |
| CL-04 | cumple | Texto 4.5:1, iconos 3:1 y anillo de foco del contenido y de los botones 3:1, en claro y oscuro | `e2e/NebulaRichTextEditor.a11y.spec.ts` |
| CL-05 | cumple | Barra `toolbar` con tabindex itinerante (flechas, Inicio y Fin), Tab sale al contenido y Escape cancela la fila de enlace | `e2e/NebulaRichTextEditor.browsers.spec.ts` y `tests/NebulaRichTextEditor.test.ts` |
| CL-06 | no aplica | Ningún AC de US-062 define estados de negocio | - |
| CL-07 | cumple | Sin animaciones propias; las transiciones de los botones se anulan con movimiento reducido | `e2e/NebulaRichTextEditor.a11y.spec.ts` |
| CL-08 | cumple | Botones con nombre, `aria-pressed`, contenido `role="textbox"` multilínea con nombre, error del enlace en el campo y región `aria-live` | `tests/NebulaRichTextEditor.test.ts` y `e2e/NebulaRichTextEditor.a11y.spec.ts` |
| CL-09 | cumple | Textos es y en (`nebula.richtexteditor.*`) | `tests/NebulaRichTextEditor.test.ts` |
| CL-10 | no aplica | No muestra cifras | - |
| CL-11 | no aplica | No usa estados de negocio | - |
| CL-12 | cumple | Claro y oscuro legibles, incluido el marcador | `e2e/NebulaRichTextEditor.a11y.spec.ts`; comparación visual en CI (referencias pendientes) |
| CL-13 | cumple | Sin desbordamiento a 320 px; el contenido enorme se desplaza dentro del editor | `e2e/NebulaRichTextEditor.browsers.spec.ts` |
| CL-14 | cumple | Vacío, cargando, error de carga, deshabilitado, enlace inválido, HTML hostil y contenido enorme | `tests/NebulaRichTextEditor.test.ts`, `tests/richTextHtml.test.ts` y `e2e/NebulaRichTextEditor.browsers.spec.ts` |
| CL-15 | no cumple | Cobertura 100 % líneas, 93.82 % ramas, 100 % funciones y 97.16 % sentencias (`richTextHtml.ts` 100 % líneas); la mutación se mide solo en CI | `npm run check:changed -w @miguelalrendon/ui -- --base 827b56a` |
| CL-16 | cumple | Entrada estática: JS 31.6 kB y CSS 3.35 kB gzip; diferido 152.6 kB de JS (con motivo, ADR 0024) | `npm run perf -w @miguelalrendon/ui -- NebulaRichTextEditor` |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones | `e2e/NebulaRichTextEditor.visual.spec.ts` y `NebulaRichTextEditor.story.vue` |
| CL-18 | cumple | Solo props y eventos; prefijo `Nebula`; subruta `@miguelalrendon/ui/rich-text-editor` | `src/entries/rich-text-editor.ts` y `tests/entries.test.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | cumple | Radios por token; sin bordes estructurales | Revisión de estilos |
| CL-22 | cumple | La superficie de edición va hundida y los botones elevados; la fila de enlace es plana | Revisión de estilos |
| CL-23 | no aplica | No flota | - |
| CL-24 | no aplica | No muestra fechas ni números | - |
| CL-25 | cumple | Iconos `bold`, `italic`, `underline`, `heading-2`, `heading-3`, `list`, `list-ordered`, `link`, `undo` y `redo` del registro Lucide | `tests/icons.test.ts` |
