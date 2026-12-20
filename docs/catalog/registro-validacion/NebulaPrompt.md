# Registro de validación: NebulaPrompt

| Campo | Valor |
|---|---|
| Componente | NebulaPrompt |
| Hito | HITO-012 |
| Fecha | 2026-12-13 |
| Veredicto | no cumple CL-15 (mutación pendiente de CI); la revisión con lector de pantalla (AC-055.1) y las referencias de capturas de CI siguen pendientes |

Auditoria WCAG 2.2 AA: pendiente

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). La evidencia es un comando o una captura. Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@miguelalrendon/tokens` | `node scripts/check-vue-styles.mjs --base 49cb2f5` |
| CL-02 | cumple | Alturas y espaciados desde `--h-control*` y `--sp-*` | `packages/ui/e2e/NebulaPrompt.a11y.spec.ts` (`@density`) |
| CL-03 | cumple | Botones de al menos 24x24 px en ambas densidades | `packages/ui/e2e/NebulaPrompt.a11y.spec.ts` (`@density`) |
| CL-04 | cumple | Texto 4.5:1, iconos y anillo de foco 3:1 en claro y oscuro | `packages/ui/e2e/NebulaPrompt.a11y.spec.ts` |
| CL-05 | cumple | Todo se completa con teclado y el foco se ve | `packages/ui/e2e/NebulaPrompt.a11y.spec.ts` y `packages/ui/tests/NebulaPrompt.test.ts` |
| CL-06 | no aplica | El diálogo no expresa un estado; el error de validación lleva icono y texto | - |
| CL-07 | cumple | Sin transiciones con movimiento reducido | `packages/ui/e2e/NebulaPrompt.a11y.spec.ts` |
| CL-08 | cumple | Los botones de solo icono tienen etiqueta del diccionario | axe en `packages/ui/e2e/NebulaPrompt.a11y.spec.ts` |
| CL-09 | cumple | Textos es y en del diccionario | `packages/ui/tests/NebulaPrompt.test.ts` y `packages/ui/e2e/NebulaPrompt.a11y.spec.ts` |
| CL-10 | no aplica | Sin cifras | - |
| CL-11 | no aplica | Sin estados de negocio propios | - |
| CL-12 | cumple | Claro y oscuro legibles | `packages/ui/e2e/NebulaPrompt.visual.spec.ts` (la comparación corre en CI; referencias pendientes de generar) |
| CL-13 | cumple | Sin desbordamiento a 320 px, con textos sin espacios | `packages/ui/e2e/NebulaPrompt.a11y.spec.ts` (`@browsers`) |
| CL-14 | cumple | Los estados de interacción son los de `NebulaButton`; sin estado deshabilitado ni de carga propios | `NebulaPrompt.story.vue` |
| CL-15 | no cumple | Cobertura 100 %; la mutación se mide solo en CI | `npm run check:changed -w @miguelalrendon/ui -- --base 49cb2f5` |
| CL-16 | cumple | Dentro de 60 kB JS y 10 kB CSS | `npm run perf -w @miguelalrendon/ui -- NebulaPrompt`: JS 24.17 kB, CSS 3 kB |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones | `packages/ui/e2e/NebulaPrompt.visual.spec.ts` y `NebulaPrompt.story.vue` |
| CL-18 | cumple | Solo props, eventos, slots y servicio; prefijo `Nebula` | `packages/ui/src/index.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | cumple | Radios por token, botones cápsula o circulares y 0 bordes estructurales | Revisión de estilos |
| CL-22 | cumple | Botones con relieve; la superficie es de vidrio | Revisión de estilos |
| CL-23 | cumple | Vidrio de `NebulaDialog` | Revisión de estilos |
| CL-24 | no aplica | Sin fechas ni números con formato regional | - |
| CL-25 | cumple | Solo los iconos de `NebulaButton` y `NebulaField`, del registro Lucide | `packages/ui/tests/NebulaPrompt.test.ts` |
