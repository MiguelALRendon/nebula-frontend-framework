# Registro de validación: NebulaColumnChooser

| Campo | Valor |
|---|---|
| Componente | NebulaColumnChooser |
| Hito | HITO-007 |
| Fecha | 2026-12-13 |
| Veredicto | no se acepta todavía: CL-15 no cumple hasta que CI mida la mutación; el resto de criterios verificables cumple en local; siguen pendientes la auditoría con lector de pantalla (AC-055.1), WebKit (CI) y las referencias de capturas de CI |

Auditoria WCAG 2.2 AA: pendiente

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). La evidencia es un comando o una captura. Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@miguelalrendon/tokens` | `node scripts/check-vue-styles.mjs` |
| CL-02 | cumple | Alturas y espaciados por tokens; compacto mide menos que cómodo | `packages/ui/e2e/NebulaColumnChooser.density.spec.ts` |
| CL-03 | cumple | Casillas, asa, flechas y «Restablecer» de al menos 24 px | `packages/ui/e2e/NebulaColumnChooser.density.spec.ts` |
| CL-04 | cumple | Texto 4.5:1 y controles e iconos 3:1 en las 8 combinaciones | `packages/ui/e2e/NebulaColumnChooser.a11y.spec.ts` |
| CL-05 | cumple | Mostrar, ocultar y reordenar con teclado; el arrastre por el asa es una alternativa a los botones | `packages/ui/e2e/NebulaColumnChooser.a11y.spec.ts` |
| CL-06 | no aplica | Sin estados de negocio | - |
| CL-07 | cumple | Sin transiciones perceptibles con movimiento reducido | `packages/ui/e2e/NebulaColumnChooser.a11y.spec.ts` |
| CL-08 | cumple | Subir y bajar nombran su columna; el asa es solo de puntero y está oculta al lector | `packages/ui/e2e/NebulaColumnChooser.a11y.spec.ts` |
| CL-09 | cumple | Textos propios del diccionario es y en | `packages/ui/tests/NebulaColumnChooser.test.ts` |
| CL-10 | no aplica | Sin cifras | - |
| CL-11 | no aplica | Sin estados de negocio | - |
| CL-12 | cumple | Claro y oscuro legibles | `packages/ui/e2e/NebulaColumnChooser.visual.spec.ts` con las 8 combinaciones (la comparación corre en CI; referencias pendientes de generar) y `packages/ui/e2e/NebulaColumnChooser.a11y.spec.ts` |
| CL-13 | cumple | Sin desbordamiento a 360 px y ninguna operación se oculta | `packages/ui/e2e/NebulaColumnChooser.browsers.spec.ts` |
| CL-14 | cumple | Reposo, hover, presionado, foco y deshabilitado (columna fija, última visible y extremos) | `packages/ui/src/components/NebulaColumnChooser.story.vue` |
| CL-15 | no cumple | Cobertura de 80 % cumplida en local; la mutación de 60 % se mide en CI y todavía no se ha ejecutado | `npm run check:changed -w @miguelalrendon/ui -- --base ed0cc38` |
| CL-16 | cumple | Dentro de 60 kB JS y 10 kB CSS | `npm run perf -w @miguelalrendon/ui -- NebulaColumnChooser`: JS 18.55 kB, CSS 1.84 kB |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones | `packages/ui/src/components/NebulaColumnChooser.story.vue` y `packages/ui/e2e/NebulaColumnChooser.visual.spec.ts` |
| CL-18 | cumple | Solo props y eventos; prefijo `Nebula` | `packages/ui/src/index.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | cumple | Sin bordes estructurales; radios por token | Revisión visual y de estilos |
| CL-22 | cumple | Contenedor plano; relieve solo en controles | Revisión visual |
| CL-23 | no aplica | Sin superficie flotante propia | - |
| CL-24 | no aplica | Sin valores regionales | - |
| CL-25 | cumple | Iconos del registro | `packages/ui/src/components/NebulaColumnChooser.vue` y `npm run typecheck` |
