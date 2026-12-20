# Registro de validación: NebulaAutosaveIndicator

| Campo | Valor |
|---|---|
| Componente | NebulaAutosaveIndicator |
| Hito | HITO-006 |
| Fecha | 2026-12-13 |
| Veredicto | no se acepta todavía: CL-15 no cumple hasta que CI mida la mutación; el resto de criterios verificables cumple en local; siguen pendientes la auditoría con lector de pantalla (AC-055.1), WebKit (CI) y las referencias de capturas de CI |

Auditoria WCAG 2.2 AA: pendiente

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). La evidencia es un comando o una captura. Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@miguelalrendon/tokens` | `node scripts/check-vue-styles.mjs` |
| CL-02 | cumple | Alto y botón desde `--h-control-sm` y `--sp-*`; compacto mide menos que cómodo | `packages/ui/e2e/NebulaAutosaveIndicator.density.spec.ts` |
| CL-03 | cumple | «Reintentar» mide al menos 24×24 px en ambas densidades | `packages/ui/e2e/NebulaAutosaveIndicator.density.spec.ts` |
| CL-04 | cumple | Texto y hora 4.5:1; icono y anillo de foco 3:1, en las 8 combinaciones | `packages/ui/e2e/NebulaAutosaveIndicator.a11y.spec.ts` |
| CL-05 | cumple | «Reintentar» recibe el foco con Tab, con anillo visible, y se activa con Enter | `packages/ui/e2e/NebulaAutosaveIndicator.a11y.spec.ts` y `packages/ui/e2e/NebulaAutosaveIndicator.browsers.spec.ts` |
| CL-06 | cumple | Cada estado combina icono, texto y color | `packages/ui/tests/NebulaAutosaveIndicator.test.ts` |
| CL-07 | cumple | Sin animaciones propias; sin transiciones perceptibles con movimiento reducido | `packages/ui/e2e/NebulaAutosaveIndicator.a11y.spec.ts` |
| CL-08 | no aplica | Sin controles de solo icono | - |
| CL-09 | cumple | Estados y «Reintentar» salen del diccionario es y en | `packages/ui/tests/NebulaAutosaveIndicator.test.ts` |
| CL-10 | cumple | La hora del último guardado usa cifras tabulares | `packages/ui/e2e/NebulaAutosaveIndicator.density.spec.ts` |
| CL-11 | cumple | `guardando` (información), `guardado` (éxito) y `fallido` (error) con `resolveStatus` | `packages/ui/tests/NebulaAutosaveIndicator.test.ts` |
| CL-12 | cumple | Claro y oscuro legibles | `packages/ui/e2e/NebulaAutosaveIndicator.visual.spec.ts` con las 8 combinaciones (la comparación corre en CI; referencias pendientes de generar) y `packages/ui/e2e/NebulaAutosaveIndicator.a11y.spec.ts` |
| CL-13 | cumple | Sin desbordamiento a 360 px | `packages/ui/e2e/NebulaAutosaveIndicator.browsers.spec.ts` |
| CL-14 | cumple | «Reintentar» con los estados de `NebulaButton`; la historia cubre idle, saving, saved y error | `NebulaAutosaveIndicator.story.vue` |
| CL-15 | no cumple | Cobertura 100 % de líneas y ramas medida en local; la mutación de 60 % se mide en CI y todavía no se ha ejecutado | `npm run check:changed -w @miguelalrendon/ui -- --base HEAD` |
| CL-16 | cumple | Dentro de 60 kB JS y 10 kB CSS | `npm run perf -w @miguelalrendon/ui -- NebulaAutosaveIndicator`: JS 17.45 kB, CSS 1.55 kB |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones | `NebulaAutosaveIndicator.story.vue` y `packages/ui/e2e/NebulaAutosaveIndicator.visual.spec.ts` |
| CL-18 | cumple | Solo props, eventos y slots; prefijo `Nebula` | `packages/ui/src/index.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | cumple | Botón en cápsula y sin bordes estructurales | Revisión visual y de estilos |
| CL-22 | cumple | Indicador plano; solo «Reintentar» lleva relieve | Revisión visual y de estilos |
| CL-23 | no aplica | Sin superficie flotante | - |
| CL-24 | cumple | La hora sigue la región activa (mx, us, ca) | `packages/ui/tests/NebulaAutosaveIndicator.test.ts` |
| CL-25 | cumple | Iconos del catálogo de sub-estados vía `NebulaIcon`, con y sin `registerIcons` | `packages/ui/tests/NebulaAutosaveIndicator.test.ts` |
