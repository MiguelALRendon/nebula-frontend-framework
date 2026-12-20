# Registro de validación: NebulaPrintView

| Campo | Valor |
|---|---|
| Componente | NebulaPrintView |
| Hito | HITO-016 |
| Fecha | 2026-12-18 |
| Veredicto | no cumple CL-15 (mutación pendiente de CI); la revisión con lector de pantalla (AC-055.1) y las referencias de capturas de CI siguen pendientes |

Auditoria WCAG 2.2 AA: pendiente

Limitación declarada: imprimir desde el menú del navegador, sin `print()` ni el botón del componente, no aísla el contenido ni fuerza el tema claro; el aislamiento y el tema claro solo rigen cuando imprime el componente.

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). La evidencia es un comando o una captura. Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@miguelalrendon/tokens` | `node scripts/check-vue-styles.mjs --base 7a3477b` |
| CL-02 | cumple | El botón toma `--h-control*` y los espaciados `--sp-*` | `packages/ui/e2e/NebulaPrintView.density.spec.ts` |
| CL-03 | cumple | El botón mide al menos 24×24 px en cómodo y compacto | `packages/ui/e2e/NebulaPrintView.density.spec.ts` |
| CL-04 | cumple | Texto 4.5:1 e iconos 3:1 en claro y oscuro | `packages/ui/e2e/NebulaPrintView.a11y.spec.ts` |
| CL-05 | cumple | El botón es nativo: Tab, Enter y Espacio, con anillo de foco global | `packages/ui/e2e/NebulaPrintView.a11y.spec.ts` |
| CL-06 | no aplica | No comunica estados; el botón cargando se anuncia ocupado por `NebulaButton` | - |
| CL-07 | cumple | Sin animaciones; las transiciones se anulan con movimiento reducido por la regla global de `base.css` | `packages/ui/e2e/NebulaPrintView.visual.spec.ts` y regla global de `base.css` |
| CL-08 | no aplica | Sin controles de solo icono | - |
| CL-09 | cumple | «Imprimir» y «Print» del diccionario | `packages/ui/tests/NebulaPrintView.test.ts` |
| CL-10 | no aplica | Sin cifras | - |
| CL-11 | no aplica | Sin estados de negocio | - |
| CL-12 | cumple | Claro y oscuro legibles | `packages/ui/e2e/NebulaPrintView.a11y.spec.ts`; la comparación visual corre en CI (referencias pendientes de generar) |
| CL-13 | cumple | Sin desbordamiento a 320 px, con textos sin espacios | `packages/ui/e2e/NebulaPrintView.a11y.spec.ts` (`narrowSuite` y `textOverflowSuite`) |
| CL-14 | cumple | Reposo, hover, presionado, foco y cargando (mientras imprime) por `NebulaButton` | `packages/ui/tests/NebulaPrintView.test.ts` |
| CL-15 | no cumple | Cobertura 100 % en líneas, ramas, funciones y sentencias; la mutación se mide solo en CI | `npm run check:changed -w @miguelalrendon/ui -- --base 7a3477b` |
| CL-16 | cumple | Dentro de 60 kB JS y 10 kB CSS: JS 23.37 kB, CSS 1.68 kB | `npm run perf -w @miguelalrendon/ui -- NebulaPrintView` |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones | `packages/ui/e2e/NebulaPrintView.visual.spec.ts` y `NebulaPrintView.story.vue` |
| CL-18 | cumple | Solo props, eventos, slots y servicio; prefijo `Nebula` | `packages/ui/src/index.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | cumple | Radios por token y 0 bordes estructurales | Revisión de estilos |
| CL-22 | cumple | Contenedor plano; solo lo interactivo lleva relieve | Revisión de estilos |
| CL-23 | no aplica | No flota | - |
| CL-24 | no aplica | Sin diferencia por país | - |
| CL-25 | cumple | Icono `printer` del registro Lucide | `packages/ui/tests/icons.test.ts` |
