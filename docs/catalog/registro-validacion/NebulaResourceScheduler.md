# Registro de validación: NebulaResourceScheduler

| Campo | Valor |
|---|---|
| Componente | NebulaResourceScheduler |
| Hito | HITO-017 |
| Fecha | 2026-12-18 |
| Veredicto | no cumple CL-15 (mutación pendiente de CI); la revisión con lector de pantalla (AC-055.1) y las referencias de capturas de CI siguen pendientes |

Auditoria WCAG 2.2 AA: pendiente

Limitaciones declaradas: HTML y CSS propios con roles ARIA, sin biblioteca; no se arrastran ni redimensionan eventos (decisión del responsable); en la semana un evento corto ocupa al menos 24 px y su título se recorta (el nombre completo va en el nombre accesible). WebKit se verifica en CI.

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). La evidencia es un comando o una captura. Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@miguelalrendon/tokens` | `node scripts/check-vue-styles.mjs` |
| CL-02 | cumple | Alto de fila, carril y columnas salen de `--h-control`, `--h-control-sm` y `--h-row` y cambian con `data-density` | `e2e/NebulaResourceScheduler.density.spec.ts` |
| CL-03 | cumple | Eventos (mínimo 24 px de ancho), botones de periodo y de vista miden al menos 24×24 px en cómodo y compacto | `e2e/NebulaResourceScheduler.density.spec.ts` |
| CL-04 | cumple | Texto de cabeceras, periodo y evento 4.5:1; contorno del evento y anillo de foco 3:1, en claro y oscuro | `e2e/NebulaResourceScheduler.a11y.spec.ts` |
| CL-05 | cumple | Rejilla `grid` con una parada de tabulación, flechas, Inicio, Fin, Enter, RePág y AvPág; anillo de foco de 2.5 px; `scroll-padding` evita que el foco quede bajo el encabezado fijo | `e2e/NebulaResourceScheduler.a11y.spec.ts` y `browsers.spec.ts` |
| CL-06 | no aplica | Ningún AC de US-061 define estados de negocio | - |
| CL-07 | cumple | Solo una transición de sombra, anulada con movimiento reducido | `e2e/NebulaResourceScheduler.a11y.spec.ts` |
| CL-08 | cumple | Botones de solo icono con etiqueta del diccionario; cada evento con nombre, recurso y horario | `tests/NebulaResourceScheduler.test.ts` |
| CL-09 | cumple | Textos es y en (`nebula.resourcescheduler.*`) | `tests/NebulaResourceScheduler.test.ts` |
| CL-10 | cumple | Cabeceras de hora, periodo y eventos con `.n-num` | `e2e/NebulaResourceScheduler.density.spec.ts` |
| CL-11 | no aplica | No usa estados de negocio | - |
| CL-12 | cumple | Claro y oscuro legibles | `e2e/NebulaResourceScheduler.a11y.spec.ts`; comparación visual en CI (referencias pendientes) |
| CL-13 | cumple | Sin desbordamiento a 320 px: la rejilla desplaza dentro de su caja | `e2e/NebulaResourceScheduler.browsers.spec.ts` |
| CL-14 | cumple | Vacío, datos hostiles, traslapes, fuera de horario, varios días, foco | `tests/NebulaResourceScheduler.test.ts` |
| CL-15 | no cumple | Cobertura 100 % líneas, 94.73 % ramas, 100 % funciones y 99.09 % sentencias (`schedulerModel.ts` 100 %); la mutación se mide solo en CI | `npm run check:changed -w @miguelalrendon/ui -- --base 827b56a` |
| CL-16 | cumple | Entrada estática: JS 28.71 kB y CSS 2.18 kB gzip, sin fragmento diferido | `npm run perf -w @miguelalrendon/ui -- NebulaResourceScheduler` |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones | `e2e/NebulaResourceScheduler.visual.spec.ts` y `NebulaResourceScheduler.story.vue` |
| CL-18 | cumple | Solo props y eventos; prefijo `Nebula`; no muta `resources` ni `events` | `src/entries/resource-scheduler.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | cumple | Radios por token; solo divisores finos | Revisión de estilos |
| CL-22 | cumple | Contenedor plano; solo los eventos llevan relieve | Revisión de estilos |
| CL-23 | no aplica | No flota | - |
| CL-24 | cumple | Primer día de la semana, horas y fechas por región (`mx`, `us`, `ca` y las de `registerRegion`) | `tests/NebulaResourceScheduler.test.ts` |
| CL-25 | cumple | Iconos `left`, `right` y `calendar` del registro Lucide | `tests/NebulaResourceScheduler.test.ts` |
