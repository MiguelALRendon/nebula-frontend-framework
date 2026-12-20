# Registro de validación: NebulaChip

| Campo | Valor |
|---|---|
| Componente | NebulaChip |
| Hito | HITO-012 |
| Fecha | 2026-12-13 |
| Veredicto | no cumple CL-15 (mutación pendiente de CI); la revisión con lector de pantalla (AC-055.1) y las referencias de capturas de CI siguen pendientes |

Auditoria WCAG 2.2 AA: pendiente

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). La evidencia es un comando o una captura. Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@miguelalrendon/tokens` | `node scripts/check-vue-styles.mjs --base 49cb2f5` |
| CL-02 | cumple | Alturas y espaciados desde `--h-control*`, `--h-row` y `--sp-*` | `packages/ui/e2e/NebulaChip.density.spec.ts` |
| CL-03 | cumple | Objetivos de al menos 24x24 px en ambas densidades | `packages/ui/e2e/NebulaChip.density.spec.ts` |
| CL-04 | cumple | Texto 4.5:1; iconos, anillos y arcos 3:1 en claro y oscuro | `packages/ui/e2e/NebulaChip.a11y.spec.ts` |
| CL-05 | cumple | Todo se completa con teclado y el foco se ve | `packages/ui/e2e/NebulaChip.a11y.spec.ts` |
| CL-06 | cumple | Cada estado lleva icono y texto además del color | `packages/ui/tests/NebulaChip.test.ts` |
| CL-07 | cumple | Sin transiciones con movimiento reducido | Regla global de `base.css` y `packages/ui/e2e/NebulaChip.visual.spec.ts` |
| CL-08 | cumple | Los botones de solo icono tienen etiqueta del diccionario | axe en `packages/ui/e2e/NebulaChip.a11y.spec.ts` |
| CL-09 | cumple | Textos es y en del diccionario | `packages/ui/tests/NebulaChip.test.ts` |
| CL-10 | no aplica | Sin cifras | - |
| CL-11 | cumple | Sub-estados del catálogo sobre los cuatro tonos | `packages/ui/tests/NebulaChip.test.ts` |
| CL-12 | cumple | Claro y oscuro legibles | `packages/ui/e2e/NebulaChip.a11y.spec.ts`; la comparación visual corre en CI (referencias pendientes de generar) |
| CL-13 | cumple | Sin desbordamiento a 320 px, con textos sin espacios | `packages/ui/e2e/NebulaChip.a11y.spec.ts` (`@browsers`) |
| CL-14 | cumple | Reposo, hover, presionado, foco, seleccionado y deshabilitado; sin carga | `NebulaChip.vue` y `NebulaChip.story.vue` |
| CL-15 | no cumple | Cobertura al menos 94 %; la mutación se mide solo en CI | `npm run check:changed -w @miguelalrendon/ui -- --base 49cb2f5` |
| CL-16 | cumple | Dentro de 60 kB JS y 10 kB CSS | `npm run perf -w @miguelalrendon/ui -- NebulaChip`: JS 20.92 kB, CSS 1.09 kB |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones | `packages/ui/e2e/NebulaChip.visual.spec.ts` y `NebulaChip.story.vue` |
| CL-18 | cumple | Solo props, eventos, slots y servicio; prefijo `Nebula` | `packages/ui/src/index.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | cumple | Radios por token, cápsulas o círculos y 0 bordes estructurales | Revisión de estilos |
| CL-22 | cumple | Relieve en reposo y hover; hundido al presionar o seleccionar | Revisión de estilos |
| CL-23 | no aplica | No flota | - |
| CL-24 | no aplica | Sin fechas ni números con formato regional | - |
| CL-25 | cumple | Iconos del registro Lucide | `packages/ui/tests/NebulaChip.test.ts` |
