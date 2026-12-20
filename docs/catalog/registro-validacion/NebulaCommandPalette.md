# Registro de validación: NebulaCommandPalette

| Campo | Valor |
|---|---|
| Componente | NebulaCommandPalette |
| Hito | HITO-018 |
| Fecha | 2026-12-18 |
| Veredicto | no cumple CL-15 (mutación pendiente de CI); la revisión con lector de pantalla (AC-055.1) y las referencias de capturas de CI siguen pendientes |

Auditoria WCAG 2.2 AA: pendiente

Limitaciones declaradas: solo busca en `modules` y `actions`, nunca registros (ADR 0018); lista como máximo `maxResults` (50) opciones y avisa cuando hay más; Escape limpia primero el texto y luego cierra; el atajo `mod+k` lo escucha el componente mientras está montado. WebKit se verifica en CI.

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). La evidencia es un comando o una captura. Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@miguelalrendon/tokens` | `node scripts/check-vue-styles.mjs --base HEAD` |
| CL-02 | cumple | Altura de resultado por `--h-row` y del campo por `--h-control` | `e2e/NebulaCommandPalette.density.spec.ts` |
| CL-03 | cumple | Resultados y campo de al menos 24 px de alto | `e2e/NebulaCommandPalette.density.spec.ts` |
| CL-04 | cumple | Texto 4.5:1 e iconos 3:1; anillo del resultado activo con `--ring-primary` | `e2e/NebulaCommandPalette.a11y.spec.ts` |
| CL-05 | cumple | Combobox y listbox de APG: flechas con vuelta, Intro elige, Escape limpia y luego cierra, Tab atrapado | `tests/NebulaCommandPalette.test.ts` y `e2e/NebulaCommandPalette.browsers.spec.ts` |
| CL-06 | no aplica | No muestra estados de negocio | - |
| CL-07 | cumple | Escala desde `lastPointer` con las transiciones globales; con movimiento reducido no se anima | `e2e/NebulaCommandPalette.a11y.spec.ts` |
| CL-08 | cumple | `role="dialog"` modal con nombre, `aria-activedescendant` y `aria-live` con el número de resultados | `e2e/NebulaCommandPalette.a11y.spec.ts` |
| CL-09 | cumple | Textos es y en (`nebula.commandpalette.*`) | `tests/NebulaCommandPalette.test.ts` |
| CL-10 | no aplica | No corresponde a este componente | - |
| CL-11 | no aplica | No usa estados de negocio | - |
| CL-12 | cumple | Claro y oscuro legibles | `e2e/NebulaCommandPalette.a11y.spec.ts`; comparación visual en CI (referencias pendientes) |
| CL-13 | cumple | Sin desbordamiento a 320 px | `e2e/NebulaCommandPalette.browsers.spec.ts` |
| CL-14 | cumple | Sin resultados, registro de negocio, módulos deshabilitados, 3 000 acciones, etiquetas largas, datos hostiles y acción que falla | `tests/NebulaCommandPalette.test.ts` y `tests/commandSearch.test.ts` |
| CL-15 | no cumple | Cobertura medida con `check:changed` (todos los archivos sobre 80 %); la mutación se mide solo en CI | `npm run check:changed -w @miguelalrendon/ui -- --base HEAD` |
| CL-16 | cumple | Entrada estática: JS 32.73 kB y CSS 1.95 kB gzip, sin biblioteca externa | `npm run perf -w @miguelalrendon/ui -- NebulaCommandPalette` |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones | `e2e/NebulaCommandPalette.visual.spec.ts` y `NebulaCommandPalette.story.vue` |
| CL-18 | cumple | Solo props y eventos; prefijo `Nebula`; solo busca en `modules` y `actions` | `src/entries/nebula-command-palette.ts` |
| CL-19 | no aplica | No corresponde a este componente | - |
| CL-20 | no aplica | No corresponde a este componente | - |
| CL-21 | cumple | Radios por token; sin bordes estructurales | Revisión de estilos |
| CL-22 | cumple | Superficie de vidrio flotante; el relieve lo ponen el campo y el resultado activo | Revisión de estilos |
| CL-23 | cumple | Vidrio `.glass` con `--float-shadow`, capa del servicio de capas y velo | `tests/NebulaCommandPalette.test.ts` |
| CL-24 | no aplica | No corresponde a este componente | - |
| CL-25 | cumple | Iconos `search`, `folder`, `zap` y los de cada módulo o acción del registro Lucide | `tests/NebulaCommandPalette.test.ts` |
