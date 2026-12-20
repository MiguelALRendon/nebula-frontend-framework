# Registro de validación: NebulaScrollArea

| Campo | Valor |
|---|---|
| Componente | NebulaScrollArea |
| Hito | HITO-016 |
| Fecha | 2026-12-18 |
| Veredicto | no cumple CL-15 (mutación pendiente de CI); la revisión con lector de pantalla (AC-055.1) y las referencias de capturas de CI siguen pendientes |

Auditoria WCAG 2.2 AA: pendiente

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). La evidencia es un comando o una captura. Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@miguelalrendon/tokens` | `node scripts/check-vue-styles.mjs --base 7a3477b` |
| CL-02 | cumple | El relleno interno sale de `--sp-2` y se reduce en compacto | `packages/ui/e2e/NebulaScrollArea.density.spec.ts` |
| CL-03 | no aplica | La región no es un botón; el objetivo es el área entera | - |
| CL-04 | cumple | Texto 4.5:1 e iconos 3:1 en claro y oscuro | `packages/ui/e2e/NebulaScrollArea.a11y.spec.ts` |
| CL-05 | cumple | Región con `tabindex="0"`, foco visible 3:1 y desplazamiento con flechas, RePág, AvPág, Inicio y Fin | `packages/ui/e2e/NebulaScrollArea.a11y.spec.ts` |
| CL-06 | no aplica | Las sombras solo indican que hay más contenido; el desplazamiento no depende de ellas | - |
| CL-07 | cumple | Las sombras cambian sin transición con movimiento reducido (regla global de `base.css`) | `packages/ui/e2e/NebulaScrollArea.visual.spec.ts` y regla global de `base.css` |
| CL-08 | no aplica | Sin controles de solo icono | - |
| CL-09 | no aplica | El nombre accesible lo da el consumidor con `label` (obligatoria, AC-052.2) | - |
| CL-10 | no aplica | Sin cifras | - |
| CL-11 | no aplica | Sin estados de negocio | - |
| CL-12 | cumple | Claro y oscuro legibles | `packages/ui/e2e/NebulaScrollArea.a11y.spec.ts`; la comparación visual corre en CI (referencias pendientes de generar) |
| CL-13 | cumple | Sin desbordamiento a 320 px, con textos sin espacios | `packages/ui/e2e/NebulaScrollArea.a11y.spec.ts` (`narrowSuite` y `textOverflowSuite`) |
| CL-14 | cumple | Reposo, foco y desplazamiento; ninguna operación depende de hover | `packages/ui/e2e/NebulaScrollArea.a11y.spec.ts` |
| CL-15 | no cumple | Cobertura 100 % en líneas, 90.62 % en ramas, 100 % en funciones y 97.56 % en sentencias; la mutación se mide solo en CI | `npm run check:changed -w @miguelalrendon/ui -- --base 7a3477b` |
| CL-16 | cumple | Dentro de 60 kB JS y 10 kB CSS: JS 1.08 kB, CSS 0.41 kB | `npm run perf -w @miguelalrendon/ui -- NebulaScrollArea` |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones | `packages/ui/e2e/NebulaScrollArea.visual.spec.ts` y `NebulaScrollArea.story.vue` |
| CL-18 | cumple | Solo props, eventos, slots y servicio; prefijo `Nebula` | `packages/ui/src/index.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | cumple | Radios por token y 0 bordes estructurales | Revisión de estilos |
| CL-22 | cumple | Contenedor plano; las sombras son de desbordamiento y no relieve | Revisión de estilos |
| CL-23 | no aplica | No flota | - |
| CL-24 | no aplica | Sin diferencia por país | - |
| CL-25 | no aplica | Sin iconos | - |
