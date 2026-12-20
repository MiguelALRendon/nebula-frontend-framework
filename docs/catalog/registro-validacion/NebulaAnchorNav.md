# Registro de validación: NebulaAnchorNav

| Campo | Valor |
|---|---|
| Componente | NebulaAnchorNav |
| Hito | HITO-010 |
| Fecha | 2026-12-13 |
| Veredicto | no se acepta todavía: CL-15 no cumple hasta que CI mida la mutación; el resto de criterios verificables cumple en local; siguen pendientes la auditoría con lector de pantalla (AC-055.1), WebKit (CI) y las referencias de capturas de CI |

Auditoria WCAG 2.2 AA: pendiente

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). La evidencia es un comando o una captura. Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@miguelalrendon/tokens` | `node scripts/check-vue-styles.mjs --base e9d5f40` |
| CL-02 | cumple | Alturas y espaciados por tokens | `packages/ui/e2e/NebulaAnchorNav.density.spec.ts` |
| CL-03 | cumple | Objetivos de al menos 24 px | `packages/ui/e2e/NebulaAnchorNav.density.spec.ts` |
| CL-04 | cumple | Texto 4.5:1 y controles e iconos 3:1 en claro y oscuro | `packages/ui/e2e/NebulaAnchorNav.a11y.spec.ts` |
| CL-05 | cumple | Recorrido completo con teclado y foco visible | `packages/ui/e2e/NebulaAnchorNav.a11y.spec.ts` |
| CL-06 | cumple | La sección actual se marca con barra, peso y `aria-current`, además del color | `packages/ui/tests/NebulaAnchorNav.test.ts` |
| CL-07 | cumple | Con movimiento reducido el salto no se anima | `packages/ui/tests/NebulaAnchorNav.test.ts` |
| CL-08 | no aplica | Sin controles de solo icono | - |
| CL-09 | cumple | «En esta página» del diccionario es y en | `packages/ui/tests/NebulaAnchorNav.test.ts` |
| CL-10 | no aplica | Sin cifras | - |
| CL-11 | no aplica | Sin estados de negocio | - |
| CL-12 | cumple | Claro y oscuro legibles | `packages/ui/e2e/NebulaAnchorNav.visual.spec.ts` (la comparación corre en CI; referencias pendientes de generar) y `packages/ui/e2e/NebulaAnchorNav.a11y.spec.ts` |
| CL-13 | cumple | Sin desbordamiento a 360 px | `packages/ui/e2e/NebulaAnchorNav.browsers.spec.ts` |
| CL-14 | cumple | Reposo, hover, presionado, foco y actual; un enlace del índice no tiene deshabilitado ni carga | `packages/ui/src/components/NebulaAnchorNav.story.vue` |
| CL-15 | no cumple | Cobertura de 80 % cumplida en local; la mutación de 60 % se mide en CI y todavía no se ha ejecutado | `npm run check:changed -w @miguelalrendon/ui -- --base e9d5f40` |
| CL-16 | cumple | Dentro de 60 kB JS y 10 kB CSS | `npm run perf -w @miguelalrendon/ui -- NebulaAnchorNav`: JS 9.06 kB, CSS 0.38 kB |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones | `packages/ui/src/components/NebulaAnchorNav.story.vue` y `packages/ui/e2e/NebulaAnchorNav.visual.spec.ts` |
| CL-18 | cumple | Solo props y slots; prefijo `Nebula` | `packages/ui/src/index.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | cumple | Sin bordes; radio por token | Revisión de estilos |
| CL-22 | cumple | Índice plano; solo el presionado se hunde | Revisión de estilos |
| CL-23 | no aplica | Sin superficies flotantes | - |
| CL-24 | no aplica | Sin fechas ni números con formato regional | - |
| CL-25 | no aplica | Sin iconos | - |
