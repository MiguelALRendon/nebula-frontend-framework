# Registro de validación: NebulaTable

| Campo | Valor |
|---|---|
| Componente | NebulaTable |
| Hito | HITO-007 |
| Fecha | 2026-12-13 |
| Veredicto | no se acepta todavía: CL-15 no cumple hasta que CI mida la mutación; el resto de criterios verificables cumple en local; siguen pendientes la auditoría con lector de pantalla (AC-055.1), WebKit (CI) y las referencias de capturas de CI |

Auditoria WCAG 2.2 AA: pendiente

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). La evidencia es un comando o una captura. Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@miguelalrendon/tokens` | `node scripts/check-vue-styles.mjs` |
| CL-02 | cumple | Filas desde `--h-row` y `--sp-*`; compacto mide menos que cómodo | `packages/ui/e2e/NebulaTable.density.spec.ts` |
| CL-03 | cumple | Casillas, orden, expansor y botones de tarjeta de al menos 24 px | `packages/ui/e2e/NebulaTable.density.spec.ts` |
| CL-04 | cumple | Encabezados, celdas, fila seleccionada, totales 4.5:1 e iconos 3:1 en las 8 combinaciones | `packages/ui/e2e/NebulaTable.a11y.spec.ts` |
| CL-05 | cumple | Casillas, orden, filas y expansor con Tab y Enter, con foco visible | `packages/ui/e2e/NebulaTable.a11y.spec.ts` |
| CL-06 | no aplica | Sin estados de negocio: llegan por el slot de celda | - |
| CL-07 | cumple | Sin transiciones perceptibles con movimiento reducido | `packages/ui/e2e/NebulaTable.a11y.spec.ts` |
| CL-08 | cumple | Expansor, sentido de orden y casillas tienen nombre accesible | `packages/ui/e2e/NebulaTable.a11y.spec.ts` |
| CL-09 | cumple | Textos propios del diccionario es y en | `packages/ui/tests/NebulaTable.test.ts` |
| CL-10 | cumple | Columnas `numeric` con `.n-num` en encabezado, celdas, totales y tarjetas | `packages/ui/tests/NebulaTable.test.ts` |
| CL-11 | no aplica | Sin estados de negocio | - |
| CL-12 | cumple | Claro y oscuro legibles | `packages/ui/e2e/NebulaTable.visual.spec.ts` con las 8 combinaciones (la comparación corre en CI; referencias pendientes de generar) y `packages/ui/e2e/NebulaTable.a11y.spec.ts` |
| CL-13 | cumple | Tarjetas a 390 px con selección, orden, filtros de columna, expansión, acciones y totales; sin desbordamiento a 360 px | `packages/ui/e2e/NebulaTable.flow.spec.ts`, `NebulaTable.browsers.spec.ts` y `packages/ui/tests/NebulaTable.test.ts` |
| CL-14 | cumple | Variantes de reposo, hover, presionado, foco, vacía (casilla deshabilitada) y cargando | `packages/ui/src/components/NebulaTable.story.vue` |
| CL-15 | no cumple | Cobertura de 80 % cumplida en local; la mutación de 60 % se mide en CI y todavía no se ha ejecutado | `npm run check:changed -w @miguelalrendon/ui -- --base ed0cc38` |
| CL-16 | cumple | Dentro de 60 kB JS y 10 kB CSS | `npm run perf -w @miguelalrendon/ui -- NebulaTable`: JS 23.35 kB, CSS 3.35 kB |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones | `NebulaTable.story.vue` y `packages/ui/e2e/NebulaTable.visual.spec.ts` |
| CL-18 | cumple | Columnas y filas por props, celdas por slots; prefijo `Nebula` | `packages/ui/src/index.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | cumple | Sin bordes estructurales salvo divisores de tabla (§4); radios por token | Revisión visual y de estilos |
| CL-22 | cumple | Contenedor y tarjetas planos; relieve solo en controles | Revisión visual |
| CL-23 | no aplica | Sin superficie flotante propia | - |
| CL-24 | cumple | Cifras con `formatNumber` y la prop `region` | `packages/ui/tests/NebulaTable.test.ts` |
| CL-25 | cumple | Iconos del registro | `packages/ui/src/components/NebulaTable.vue` y `npm run typecheck` |
