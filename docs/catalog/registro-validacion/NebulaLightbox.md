# Registro de validación: NebulaLightbox

| Campo | Valor |
|---|---|
| Componente | NebulaLightbox |
| Hito | HITO-013 |
| Fecha | 2026-12-14 |
| Veredicto | no cumple CL-15 (mutación pendiente de CI); la revisión con lector de pantalla (AC-055.1) y las referencias de capturas de CI siguen pendientes |

Auditoria WCAG 2.2 AA: pendiente

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). La evidencia es un comando o una captura. Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@miguelalrendon/tokens` | `node scripts/check-vue-styles.mjs --base f1d33db` |
| CL-02 | cumple | Alturas y espaciados desde `--h-control*` y `--sp-*` | `e2e/NebulaLightbox.density.spec.ts` |
| CL-03 | cumple | Flechas y cerrar de al menos 24x24 px | `e2e/NebulaLightbox.density.spec.ts` |
| CL-04 | cumple | Texto 4.5:1, iconos 3:1 en claro y oscuro | `e2e/NebulaLightbox.a11y.spec.ts` |
| CL-05 | cumple | Trampa de foco, flechas, Escape y retorno al disparador; en los extremos el foco pasa al otro botón | `e2e/NebulaLightbox.a11y.spec.ts`, `tests/NebulaLightbox.test.ts` |
| CL-06 | no aplica | Sin estados semánticos | - |
| CL-07 | cumple | Sin transiciones con movimiento reducido | `e2e/NebulaLightbox.a11y.spec.ts` |
| CL-08 | cumple | Cerrar, anterior y siguiente etiquetados; `alt` en cada imagen | axe en `e2e/NebulaLightbox.a11y.spec.ts` |
| CL-09 | cumple | es y en, incluida la posición «n de m» | `tests/NebulaLightbox.test.ts` |
| CL-10 | cumple | Contador con `.n-num` y centrado | `e2e/NebulaLightbox.flow.spec.ts` |
| CL-11 | no aplica | Sin estados de negocio | - |
| CL-12 | cumple | Claro y oscuro; la comparación de capturas corre en CI con referencias pendientes de generar | `e2e/NebulaLightbox.visual.spec.ts` |
| CL-13 | cumple | Imagen contenida y sin desborde a 320 px | `e2e/NebulaLightbox.browsers.spec.ts` |
| CL-14 | cumple | Reposo y deshabilitado en los extremos; sin carga propia | `NebulaLightbox.story.vue` |
| CL-15 | no cumple | Cobertura sobre 80 %; la mutación se mide solo en CI | `npm run check:changed -w @miguelalrendon/ui -- --base f1d33db` |
| CL-16 | cumple | Dentro de 60 kB JS y 10 kB CSS | `npm run perf -w @miguelalrendon/ui -- NebulaLightbox`: JS 22.83 kB, CSS 1.77 kB |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones | `NebulaLightbox.story.vue` |
| CL-18 | cumple | Solo props, eventos y slots; prefijo `Nebula` | `packages/ui/src/index.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | cumple | Radios por token, botones circulares y sin bordes estructurales | Revisión de estilos |
| CL-22 | cumple | Botones con relieve; la superficie es de vidrio | Captura de revisión y estilos |
| CL-23 | cumple | Vidrio sobre velo, como los modales | Estilos |
| CL-24 | no aplica | Sin valores regionales | - |
| CL-25 | cumple | Iconos `close`, `left` y `right` del registro | `tests/NebulaLightbox.test.ts` |
