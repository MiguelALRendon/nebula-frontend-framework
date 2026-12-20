# Registro de validación: NebulaWidgetBoard

| Campo | Valor |
|---|---|
| Componente | NebulaWidgetBoard |
| Hito | HITO-018 |
| Fecha | 2026-12-18 |
| Veredicto | no cumple CL-15 (mutación pendiente de CI); la revisión con lector de pantalla (AC-055.1) y las referencias de capturas de CI siguen pendientes |

Auditoria WCAG 2.2 AA: pendiente

Limitaciones declaradas: solo se reorganiza en edición explícita; 12 columnas por defecto y como máximo 24; el empuje de solapes es hacia abajo y no compacta huecos; `y` se acota a 48 filas y `h` a 24; en móvil solo reordena con subir y bajar; el orden de lectura sigue el orden del arreglo. WebKit se verifica en CI.

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). La evidencia es un comando o una captura. Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@miguelalrendon/tokens` | `node scripts/check-vue-styles.mjs --base HEAD` |
| CL-02 | cumple | Fila de la rejilla por `--h-row`; botones por `--h-control-sm`; el compacto reduce la fila | `e2e/NebulaWidgetBoard.density.spec.ts` |
| CL-03 | cumple | Botones, agarre y esquina de al menos 24×24 px | `e2e/NebulaWidgetBoard.density.spec.ts` |
| CL-04 | cumple | Anillo de foco del widget 3:1 y textos 4.5:1 | `e2e/NebulaWidgetBoard.a11y.spec.ts` |
| CL-05 | cumple | En edición cada widget es enfocable: flechas mueven, Mayús + flechas redimensionan, Intro guarda, Escape cancela; botones de un solo puntero (WCAG 2.5.7) | `tests/NebulaWidgetBoard.test.ts` y `e2e/NebulaWidgetBoard.browsers.spec.ts` |
| CL-06 | no aplica | No muestra estados de negocio | - |
| CL-07 | cumple | Sin animaciones propias; el widget arrastrado no se anima | `e2e/NebulaWidgetBoard.a11y.spec.ts` |
| CL-08 | cumple | Controles con etiqueta por widget, región `aria-live` con la posición y el límite | `tests/NebulaWidgetBoard.test.ts` |
| CL-09 | cumple | Textos es y en (`nebula.widgetboard.*`) | `tests/NebulaWidgetBoard.test.ts` |
| CL-10 | no aplica | No corresponde a este componente | - |
| CL-11 | no aplica | No usa estados de negocio | - |
| CL-12 | cumple | Claro y oscuro legibles | `e2e/NebulaWidgetBoard.a11y.spec.ts`; comparación visual en CI (referencias pendientes) |
| CL-13 | cumple | Sin desbordamiento a 320 px; en móvil una columna | `e2e/NebulaWidgetBoard.browsers.spec.ts` |
| CL-14 | cumple | Vacío, solapados, fuera de rejilla, ids repetidos, medidas NaN, 300 widgets, límites y cancelar a mitad de arrastre | `tests/NebulaWidgetBoard.test.ts` y `tests/gridLayout.test.ts` |
| CL-15 | no cumple | Cobertura medida con `check:changed` (todos los archivos sobre 80 %); la mutación se mide solo en CI | `npm run check:changed -w @miguelalrendon/ui -- --base HEAD` |
| CL-16 | cumple | Entrada estática: JS 30.36 kB y CSS 1.92 kB gzip, sin biblioteca externa | `npm run perf -w @miguelalrendon/ui -- NebulaWidgetBoard` |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones | `e2e/NebulaWidgetBoard.visual.spec.ts` y `NebulaWidgetBoard.story.vue` |
| CL-18 | cumple | Solo props, eventos y slots; prefijo `Nebula`; no muta `modelValue`; no registra `keydown` global | `src/entries/nebula-widget-board.ts` |
| CL-19 | no aplica | No corresponde a este componente | - |
| CL-20 | no aplica | No corresponde a este componente | - |
| CL-21 | cumple | Radio de tarjeta por token; sin bordes estructurales | Revisión de estilos |
| CL-22 | cumple | Los widgets son tarjetas planas; los controles llevan el relieve; el contorno `--ring-primary` marca la edición | Revisión de estilos |
| CL-23 | no aplica | No corresponde a este componente | - |
| CL-24 | no aplica | No corresponde a este componente | - |
| CL-25 | cumple | Iconos `grip`, `edit`, `check`, `close`, `left`, `right`, `up`, `arrowdown`, `leftall`, `rightall`, `minus`, `plus` y `maximize` del registro Lucide | `tests/NebulaWidgetBoard.test.ts` |
