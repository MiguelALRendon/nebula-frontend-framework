# Registro de validación: NebulaPagination

| Campo | Valor |
|---|---|
| Componente | NebulaPagination |
| Hito | HITO-007 |
| Fecha | 2026-12-13 |
| Veredicto | no se acepta todavía: CL-15 no cumple hasta que CI mida la mutación; el resto de criterios verificables cumple en local; siguen pendientes la auditoría con lector de pantalla (AC-055.1), WebKit (CI) y las referencias de capturas de CI |

Auditoria WCAG 2.2 AA: pendiente

## Regla de visibilidad para revisión de Gestión de proyecto (AC-016.2)

Con menos de 5 filas totales se ocultan el selector de tamaño, los botones de página y el salto, y queda el contador «n de n» (`0 de 0` sin filas). Con 5 o más se muestran todos, aunque haya una sola página.

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). La evidencia es un comando o una captura. Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@miguelalrendon/tokens` | `node scripts/check-vue-styles.mjs` |
| CL-02 | cumple | Alturas y espaciados por tokens; compacto mide menos que cómodo | `packages/ui/e2e/NebulaPagination.density.spec.ts` |
| CL-03 | cumple | Botones de página, flechas, desplegable y campo de salto de al menos 24 px | `packages/ui/e2e/NebulaPagination.density.spec.ts` |
| CL-04 | cumple | Texto 4.5:1 y controles e iconos 3:1 en las 8 combinaciones | `packages/ui/e2e/NebulaPagination.a11y.spec.ts` |
| CL-05 | cumple | Desplegable, páginas y salto con Tab y Enter, con foco visible | `packages/ui/e2e/NebulaPagination.a11y.spec.ts` |
| CL-06 | no aplica | Sin estados de negocio | - |
| CL-07 | cumple | Sin transiciones perceptibles con movimiento reducido | `packages/ui/e2e/NebulaPagination.a11y.spec.ts` |
| CL-08 | cumple | Las flechas tienen nombre accesible y cada página se anuncia como «Página n» | `packages/ui/e2e/NebulaPagination.a11y.spec.ts` |
| CL-09 | cumple | Textos propios del diccionario es y en | `packages/ui/tests/NebulaPagination.test.ts` |
| CL-10 | cumple | Contador, páginas y campo de salto con cifras tabulares | `packages/ui/src/components/NebulaPagination.vue` |
| CL-11 | no aplica | Sin estados de negocio | - |
| CL-12 | cumple | Claro y oscuro legibles | `packages/ui/e2e/NebulaPagination.visual.spec.ts` con las 8 combinaciones (la comparación corre en CI; referencias pendientes de generar) y `packages/ui/e2e/NebulaPagination.a11y.spec.ts` |
| CL-13 | cumple | Sin desbordamiento a 360 px y ninguna operación se oculta | `packages/ui/e2e/NebulaPagination.browsers.spec.ts` |
| CL-14 | cumple | Reposo, hover, presionado, foco y flechas deshabilitadas; sin carga propia | `packages/ui/src/components/NebulaPagination.story.vue` |
| CL-15 | no cumple | Cobertura de 80 % cumplida en local; la mutación de 60 % se mide en CI y todavía no se ha ejecutado | `npm run check:changed -w @miguelalrendon/ui -- --base ed0cc38` |
| CL-16 | cumple | Dentro de 60 kB JS y 10 kB CSS | `npm run perf -w @miguelalrendon/ui -- NebulaPagination`: JS 21.84 kB, CSS 2.85 kB |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones | `packages/ui/src/components/NebulaPagination.story.vue` y `packages/ui/e2e/NebulaPagination.visual.spec.ts` |
| CL-18 | cumple | Solo props y eventos; prefijo `Nebula` | `packages/ui/src/index.ts` |
| CL-19 | cumple | Con menos de 5 filas solo queda el total; con 5 o más se muestran los controles | `packages/ui/tests/NebulaPagination.test.ts` y `packages/ui/e2e/NebulaPagination.flow.spec.ts` |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | cumple | Sin bordes estructurales; radios por token | Revisión visual y de estilos |
| CL-22 | cumple | Relieve solo en controles | Revisión visual |
| CL-23 | no aplica | Sin superficie flotante propia | - |
| CL-24 | cumple | Cifras con `formatNumber` y la prop `region` | `packages/ui/tests/NebulaPagination.test.ts` |
| CL-25 | cumple | Iconos del registro | `packages/ui/src/components/NebulaPagination.vue` y `npm run typecheck` |
