# Registro de validación: NebulaActivityFeed

| Campo | Valor |
|---|---|
| Componente | NebulaActivityFeed |
| Hito | HITO-015 |
| Fecha | 2026-12-18 |
| Veredicto | no cumple CL-15 (mutación pendiente de CI); la revisión con lector de pantalla (AC-055.1) y las referencias de capturas de CI siguen pendientes |

Auditoria WCAG 2.2 AA: pendiente

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). La evidencia es un comando o una captura. Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@miguelalrendon/tokens` | `node scripts/check-vue-styles.mjs --base HEAD` |
| CL-02 | cumple | Filas con `--h-row` y espaciados `--sp-*` | `packages/ui/e2e/NebulaActivityFeed.density.spec.ts` |
| CL-03 | no aplica | No es un objetivo táctil | - |
| CL-04 | cumple | Texto 4.5:1 e iconos 3:1 en claro y oscuro | `packages/ui/e2e/NebulaActivityFeed.a11y.spec.ts` |
| CL-05 | no aplica | No es interactivo | - |
| CL-06 | cumple | Los eventos son texto con icono decorativo; el estado no se comunica con color | `packages/ui/tests/NebulaActivityFeed.test.ts` |
| CL-07 | cumple | Sin animaciones propias; con movimiento reducido rige la regla global de `base.css` | `packages/ui/e2e/NebulaActivityFeed.visual.spec.ts` y regla global de `base.css` |
| CL-08 | no aplica | Sin controles de solo icono | - |
| CL-09 | cumple | Textos es y en del diccionario | `packages/ui/tests/NebulaActivityFeed.test.ts` |
| CL-10 | no aplica | No muestra cantidades propias | - |
| CL-11 | no aplica | No muestra estados | - |
| CL-12 | cumple | Claro y oscuro legibles | `packages/ui/e2e/NebulaActivityFeed.a11y.spec.ts`; la comparación visual corre en CI (referencias pendientes de generar) |
| CL-13 | cumple | Sin desbordamiento a 320 px, con textos sin espacios | `packages/ui/e2e/NebulaActivityFeed.a11y.spec.ts` (`narrowSuite`) |
| CL-14 | no aplica | No es interactivo | - |
| CL-15 | no cumple | Cobertura 100 % en líneas, funciones y sentencias y 96 % en ramas; la mutación se mide solo en CI | `npm run check:changed -w @miguelalrendon/ui -- --base 194558d` |
| CL-16 | cumple | Dentro de 60 kB JS y 10 kB CSS | `npm run perf -w @miguelalrendon/ui -- NebulaActivityFeed`: JS 23.24 kB, CSS 0.53 kB |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones | `packages/ui/e2e/NebulaActivityFeed.visual.spec.ts` y `NebulaActivityFeed.story.vue` |
| CL-18 | cumple | Solo props, eventos, slots y servicio; prefijo `Nebula` | `packages/ui/src/index.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | cumple | Radios por token, cápsulas o círculos y 0 bordes estructurales | Revisión de estilos |
| CL-22 | cumple | Contenedor plano; sin relieve | Revisión de estilos |
| CL-23 | no aplica | No flota | - |
| CL-24 | cumple | Día y hora con `formatDate` y la región; el día se agrupa con la fecha local | `packages/ui/tests/NebulaActivityFeed.test.ts` |
| CL-25 | cumple | Iconos del registro Lucide | `packages/ui/tests/NebulaActivityFeed.test.ts` |
