# Registro de validación: NebulaSidebar

| Campo | Valor |
|---|---|
| Componente | NebulaSidebar |
| Hito | HITO-009 |
| Fecha | 2026-12-13 |
| Veredicto | no se acepta todavía: CL-15 no cumple hasta que CI mida la mutación; el resto de criterios verificables cumple en local; siguen pendientes la auditoría con lector de pantalla (AC-055.1), WebKit (CI) y las referencias de capturas de CI |

Auditoria WCAG 2.2 AA: pendiente

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). La evidencia es un comando o una captura. Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@miguelalrendon/tokens` | `node scripts/check-vue-styles.mjs --base 81dbd3a` |
| CL-02 | cumple | Alturas y espaciados por tokens; compacto mide menos que cómodo | `packages/ui/e2e/NebulaSidebar.density.spec.ts` |
| CL-03 | cumple | Objetivos de al menos 24 px | `packages/ui/e2e/NebulaSidebar.density.spec.ts` |
| CL-04 | cumple | Texto 4.5:1 y controles e iconos 3:1 en las 8 combinaciones | `packages/ui/e2e/NebulaSidebar.a11y.spec.ts` |
| CL-05 | cumple | Recorrido completo con teclado y foco visible | `packages/ui/e2e/NebulaSidebar.a11y.spec.ts` |
| CL-06 | cumple | El elemento activo se distingue por hundimiento, peso y `aria-current` | `packages/ui/tests/NebulaSidebar.test.ts` |
| CL-07 | cumple | Respeta la regla global de movimiento reducido | `packages/ui/e2e/NebulaSidebar.a11y.spec.ts` |
| CL-08 | cumple | Contraer, buscar, expandir rama e iconos contraídos llevan etiqueta | `packages/ui/e2e/NebulaSidebar.a11y.spec.ts` |
| CL-09 | cumple | Textos del diccionario es y en | `packages/ui/tests/NebulaSidebar.test.ts` |
| CL-10 | no aplica | Sin cifras | - |
| CL-11 | no aplica | Sin estados de negocio | - |
| CL-12 | cumple | Claro y oscuro legibles | `packages/ui/e2e/NebulaSidebar.visual.spec.ts` (la comparación corre en CI; referencias pendientes de generar) y `packages/ui/e2e/NebulaSidebar.a11y.spec.ts` |
| CL-13 | cumple | Sin desbordamiento a 360 px | `packages/ui/e2e/NebulaSidebar.browsers.spec.ts` |
| CL-14 | cumple | Expandido, contraído, búsqueda, sin resultados, flotante, hover, foco y deshabilitado | `packages/ui/src/components/NebulaSidebar.story.vue` |
| CL-15 | no cumple | Cobertura de 80 % cumplida en local; la mutación de 60 % se mide en CI y todavía no se ha ejecutado | `npm run check:changed -w @miguelalrendon/ui -- --base 81dbd3a` |
| CL-16 | cumple | Dentro de 60 kB JS y 10 kB CSS | `npm run perf -w @miguelalrendon/ui -- NebulaSidebar`: JS 24.41 kB, CSS 3.22 kB |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones | `packages/ui/src/components/NebulaSidebar.story.vue` y `packages/ui/e2e/NebulaSidebar.visual.spec.ts` |
| CL-18 | cumple | Solo props, eventos y slots; prefijo `Nebula` | `packages/ui/src/index.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | cumple | Sin bordes estructurales; radios por token | Revisión visual y de estilos |
| CL-22 | cumple | Contenedor plano; elementos elevados al pasar y hundidos al presionar o activos | Revisión visual y de estilos |
| CL-23 | cumple | Solo el menú y el tooltip flotantes del servicio usan vidrio | Revisión visual y de estilos |
| CL-24 | no aplica | Sin fechas ni números | - |
| CL-25 | cumple | Iconos del registro; funciona con y sin `registerIcons` | `packages/ui/tests/NebulaSidebar.test.ts` |
