# Registro de validación: NebulaFormSection

| Campo | Valor |
|---|---|
| Componente | NebulaFormSection |
| Hito | HITO-006 |
| Fecha | 2026-12-12 |
| Veredicto | no se acepta todavía: CL-15 no cumple hasta que CI mida la mutación; el resto de criterios verificables cumple en local; siguen pendientes la auditoría con lector de pantalla (AC-055.1), WebKit (CI) y las referencias de capturas de CI |

Auditoria WCAG 2.2 AA: pendiente

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). La evidencia es un comando o una captura. Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@miguelalrendon/tokens` | `node scripts/check-vue-styles.mjs` |
| CL-02 | cumple | Espaciados y alturas desde `--sp-*`; compacto mide menos que cómodo | `packages/ui/e2e/NebulaFormSection.density.spec.ts` |
| CL-03 | no aplica | Sin controles propios; los campos llegan por slot | - |
| CL-04 | cumple | Encabezado y descripción 4.5:1 en las 8 combinaciones | `packages/ui/e2e/NebulaFormSection.a11y.spec.ts` |
| CL-05 | cumple | No añade paradas de teclado; Tab recorre los campos del slot en orden | `packages/ui/e2e/NebulaFormSection.a11y.spec.ts` |
| CL-06 | no aplica | Sin estados de negocio | - |
| CL-07 | cumple | Sin animaciones propias; sin transiciones perceptibles con movimiento reducido | `packages/ui/e2e/NebulaFormSection.a11y.spec.ts` |
| CL-08 | no aplica | Sin controles de solo icono | - |
| CL-09 | no aplica | Sin textos propios | - |
| CL-10 | no aplica | No muestra cifras | - |
| CL-11 | no aplica | Sin estados de negocio | - |
| CL-12 | cumple | Claro y oscuro legibles | `packages/ui/e2e/NebulaFormSection.visual.spec.ts` con las 8 combinaciones (la comparación corre en CI; referencias pendientes de generar) y `packages/ui/e2e/NebulaFormSection.a11y.spec.ts` |
| CL-13 | cumple | Sin desbordamiento a 360 px | `packages/ui/e2e/NebulaFormSection.browsers.spec.ts` |
| CL-14 | no aplica | Contenedor sin interacción propia; de una a tres columnas y descripción opcional en la historia | - |
| CL-15 | no cumple | Cobertura 100 % de líneas y ramas medida en local; la mutación de 60 % se mide en CI y todavía no se ha ejecutado | `npm run check:changed -w @miguelalrendon/ui -- --base HEAD` |
| CL-16 | cumple | Dentro de 60 kB JS y 10 kB CSS | `npm run perf -w @miguelalrendon/ui -- NebulaFormSection`: JS 0.84 kB, CSS 0.31 kB |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones | `NebulaFormSection.story.vue` y `packages/ui/e2e/NebulaFormSection.visual.spec.ts` |
| CL-18 | cumple | Solo props y slot; prefijo `Nebula` | `packages/ui/src/index.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | cumple | 0 bordes estructurales y radios por token | Revisión visual y de estilos |
| CL-22 | cumple | Contenedor plano, sin relieve | Revisión visual y de estilos |
| CL-23 | no aplica | Sin superficie flotante | - |
| CL-24 | no aplica | No formatea valores | - |
| CL-25 | no aplica | Sin iconos | - |
