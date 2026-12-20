# Registro de validación: NebulaBreadcrumb

| Campo | Valor |
|---|---|
| Componente | NebulaBreadcrumb |
| Hito | HITO-010 |
| Fecha | 2026-12-13 |
| Veredicto | no se acepta todavía: CL-15 no cumple hasta que CI mida la mutación; el resto de criterios verificables cumple en local; siguen pendientes la auditoría con lector de pantalla (AC-055.1), WebKit (CI) y las referencias de capturas de CI |

Auditoria WCAG 2.2 AA: pendiente

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). La evidencia es un comando o una captura. Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@miguelalrendon/tokens` | `node scripts/check-vue-styles.mjs --base e9d5f40` |
| CL-02 | cumple | Alturas y espaciados por tokens | `packages/ui/e2e/NebulaBreadcrumb.density.spec.ts` |
| CL-03 | cumple | Objetivos de al menos 24 px | `packages/ui/e2e/NebulaBreadcrumb.density.spec.ts` |
| CL-04 | cumple | Texto 4.5:1 y controles e iconos 3:1 en claro y oscuro | `packages/ui/e2e/NebulaBreadcrumb.a11y.spec.ts` |
| CL-05 | cumple | Recorrido completo con teclado y foco visible | `packages/ui/e2e/NebulaBreadcrumb.a11y.spec.ts` |
| CL-06 | no aplica | Sin estados | - |
| CL-07 | cumple | Sin animaciones propias; rige la regla global de movimiento reducido | Revisión de estilos |
| CL-08 | cumple | El botón «…» lleva etiqueta | `packages/ui/tests/NebulaBreadcrumb.test.ts` |
| CL-09 | cumple | «Ruta de navegación» y «Mostrar ruta completa» del diccionario es y en | `packages/ui/tests/NebulaBreadcrumb.test.ts` |
| CL-10 | no aplica | Sin cifras | - |
| CL-11 | no aplica | Sin estados de negocio | - |
| CL-12 | cumple | Claro y oscuro legibles | `packages/ui/e2e/NebulaBreadcrumb.visual.spec.ts` (la comparación corre en CI; referencias pendientes de generar) y `packages/ui/e2e/NebulaBreadcrumb.a11y.spec.ts` |
| CL-13 | cumple | Sin desbordamiento a 360 px | `packages/ui/e2e/NebulaBreadcrumb.browsers.spec.ts` |
| CL-14 | cumple | Reposo, hover, presionado y foco; sin deshabilitado ni carga propios | `packages/ui/src/components/NebulaBreadcrumb.story.vue` |
| CL-15 | no cumple | Cobertura de 80 % cumplida en local; la mutación de 60 % se mide en CI y todavía no se ha ejecutado | `npm run check:changed -w @miguelalrendon/ui -- --base e9d5f40` |
| CL-16 | cumple | Dentro de 60 kB JS y 10 kB CSS | `npm run perf -w @miguelalrendon/ui -- NebulaBreadcrumb`: JS 20.93 kB, CSS 1.61 kB |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones | `packages/ui/src/components/NebulaBreadcrumb.story.vue` y `packages/ui/e2e/NebulaBreadcrumb.visual.spec.ts` |
| CL-18 | cumple | Solo props, eventos y slots; prefijo `Nebula` | `packages/ui/src/index.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | cumple | Cápsulas y botón circular | Revisión de estilos |
| CL-22 | cumple | Ruta plana; solo el botón es neumórfico | Revisión de estilos |
| CL-23 | cumple | El menú flotante usa vidrio | `packages/ui/e2e/NebulaBreadcrumb.a11y.spec.ts` |
| CL-24 | no aplica | Sin fechas ni números con formato regional | - |
| CL-25 | cumple | Iconos del registro, sin `registerIcons` | `packages/ui/tests/NebulaBreadcrumb.test.ts` |
