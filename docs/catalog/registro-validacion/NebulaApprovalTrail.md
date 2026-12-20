# Registro de validación: NebulaApprovalTrail

| Campo | Valor |
|---|---|
| Componente | NebulaApprovalTrail |
| Hito | HITO-015 |
| Fecha | 2026-12-18 |
| Veredicto | no cumple CL-15 (mutación pendiente de CI); la revisión con lector de pantalla (AC-055.1) y las referencias de capturas de CI siguen pendientes |

Auditoria WCAG 2.2 AA: pendiente

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). La evidencia es un comando o una captura. Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@miguelalrendon/tokens` | `node scripts/check-vue-styles.mjs --base 194558d` |
| CL-02 | cumple | Alturas y espaciados desde `--h-control*`, `--h-row` y `--sp-*` | `packages/ui/e2e/NebulaApprovalTrail.density.spec.ts` |
| CL-03 | no aplica | No es un objetivo táctil | - |
| CL-04 | cumple | Texto 4.5:1 e iconos 3:1 en claro y oscuro | `packages/ui/e2e/NebulaApprovalTrail.a11y.spec.ts` |
| CL-05 | no aplica | No es interactivo | - |
| CL-06 | cumple | Cada decisión lleva icono y texto además del color (`NebulaTag`) | `packages/ui/tests/NebulaApprovalTrail.test.ts` |
| CL-07 | cumple | Sin animaciones ni transiciones con movimiento reducido | `packages/ui/e2e/NebulaApprovalTrail.visual.spec.ts` y regla global de `base.css` |
| CL-08 | no aplica | Sin controles de solo icono | - |
| CL-09 | cumple | Textos es y en del diccionario | `packages/ui/tests/NebulaApprovalTrail.test.ts` |
| CL-10 | cumple | La fecha usa `.n-num` | `packages/ui/tests/NebulaApprovalTrail.test.ts` |
| CL-11 | cumple | Decisión propia o del catálogo sobre los cuatro tonos; sin estados de negocio en la librería | `packages/ui/tests/NebulaApprovalTrail.test.ts` |
| CL-12 | cumple | Claro y oscuro legibles | `packages/ui/e2e/NebulaApprovalTrail.a11y.spec.ts`; la comparación visual corre en CI (referencias pendientes de generar) |
| CL-13 | cumple | Sin desbordamiento a 320 px, con textos sin espacios | `packages/ui/e2e/NebulaApprovalTrail.a11y.spec.ts` (`narrowSuite`) |
| CL-14 | no aplica | No es interactivo | - |
| CL-15 | no cumple | Cobertura 100 % en líneas, ramas, funciones y sentencias; la mutación se mide solo en CI | `npm run check:changed -w @miguelalrendon/ui -- --base 194558d` |
| CL-16 | cumple | Dentro de 60 kB JS y 10 kB CSS | `npm run perf -w @miguelalrendon/ui -- NebulaApprovalTrail`: JS 23.79 kB, CSS 0.83 kB |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones | `packages/ui/e2e/NebulaApprovalTrail.visual.spec.ts` y `NebulaApprovalTrail.story.vue` |
| CL-18 | cumple | Solo props, eventos, slots y servicio; prefijo `Nebula` | `packages/ui/src/index.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | cumple | Radios por token, cápsulas o círculos y 0 bordes estructurales | Revisión de estilos |
| CL-22 | cumple | Contenedor plano; solo lo interactivo lleva relieve | Revisión de estilos |
| CL-23 | no aplica | No flota | - |
| CL-24 | cumple | Fecha y hora de la decisión con `formatDate` y la región | `packages/ui/tests/NebulaApprovalTrail.test.ts` |
| CL-25 | cumple | Iconos del registro Lucide | `packages/ui/tests/NebulaApprovalTrail.test.ts` |
