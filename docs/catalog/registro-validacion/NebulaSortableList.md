# Registro de validación: NebulaSortableList

| Campo | Valor |
|---|---|
| Componente | NebulaSortableList |
| Hito | HITO-008 |
| Fecha | 2026-12-13 |
| Veredicto | no se acepta todavía: CL-15 no cumple hasta que CI mida la mutación; el resto de criterios verificables cumple en local; siguen pendientes la auditoría con lector de pantalla (AC-055.1), WebKit (CI) y las referencias de capturas de CI |

Auditoria WCAG 2.2 AA: pendiente

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). La evidencia es un comando o una captura. Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@miguelalrendon/tokens` | `node scripts/check-vue-styles.mjs --base eff85d1` |
| CL-02 | cumple | Alturas y espaciados por tokens; compacto mide menos que cómodo | `packages/ui/e2e/NebulaSortableList.density.spec.ts` |
| CL-03 | cumple | Objetivos de al menos 24 px | `packages/ui/e2e/NebulaSortableList.density.spec.ts` |
| CL-04 | cumple | Texto 4.5:1 y controles e iconos 3:1 en las 8 combinaciones | `packages/ui/e2e/NebulaSortableList.a11y.spec.ts` |
| CL-05 | cumple | Tomar, mover y soltar por teclado, con botones como alternativa al arrastre | `packages/ui/e2e/NebulaSortableList.a11y.spec.ts` |
| CL-06 | no aplica | No comunica estados semánticos | - |
| CL-07 | cumple | Respeta la regla global de movimiento reducido | `packages/ui/e2e/NebulaSortableList.a11y.spec.ts` |
| CL-08 | cumple | Asa y botones de solo icono con etiqueta | `packages/ui/tests/NebulaSortableList.test.ts` |
| CL-09 | cumple | Etiquetas, instrucciones y anuncios del diccionario es y en | `packages/ui/tests/NebulaSortableList.test.ts` |
| CL-10 | cumple | Posición anunciada con cifras tabulares | `packages/ui/tests/NebulaSortableList.test.ts` |
| CL-11 | no aplica | Sin estados de negocio | - |
| CL-12 | cumple | Claro y oscuro legibles | `packages/ui/e2e/NebulaSortableList.visual.spec.ts` con las 8 combinaciones (la comparación corre en CI; referencias pendientes de generar) y `packages/ui/e2e/NebulaSortableList.a11y.spec.ts` |
| CL-13 | cumple | Sin desbordamiento a 360 px y ninguna operación se oculta | `packages/ui/e2e/NebulaSortableList.browsers.spec.ts` |
| CL-14 | cumple | Reposo, hover, foco, arrastrando, tomado, vacío, deshabilitado y ampliado | `packages/ui/src/components/NebulaSortableList.story.vue` |
| CL-15 | no cumple | Cobertura de 80 % cumplida en local; la mutación de 60 % se mide en CI y todavía no se ha ejecutado | `npm run check:changed -w @miguelalrendon/ui -- --base eff85d1` |
| CL-16 | cumple | Dentro de 60 kB JS y 10 kB CSS | `npm run perf -w @miguelalrendon/ui -- NebulaSortableList`: JS 24.58 kB, CSS 2.72 kB |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones | `packages/ui/src/components/NebulaSortableList.story.vue` y `packages/ui/e2e/NebulaSortableList.visual.spec.ts` |
| CL-18 | cumple | Solo props, eventos y slots; prefijo `Nebula` | `packages/ui/src/index.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | cumple | Sin bordes estructurales; radios por token | Revisión visual y de estilos |
| CL-22 | cumple | Filas planas, asa y botones en relieve | Revisión visual y de estilos |
| CL-23 | no aplica | La vista ampliada es un diálogo o panel modal ya existente | - |
| CL-24 | cumple | La posición usa la región activa | `packages/ui/tests/NebulaSortableList.test.ts` |
| CL-25 | cumple | Iconos del registro | `packages/ui/src/components/NebulaSortableList.vue` y `npm run typecheck` |
