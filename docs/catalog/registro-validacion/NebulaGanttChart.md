# Registro de validación: NebulaGanttChart

| Campo | Valor |
|---|---|
| Componente | NebulaGanttChart |
| Hito | HITO-017 |
| Fecha | 2026-12-18 |
| Veredicto | no cumple CL-15 (mutación pendiente de CI); la revisión con lector de pantalla (AC-055.1) y las referencias de capturas de CI siguen pendientes |

Auditoria WCAG 2.2 AA: pendiente

Limitaciones declaradas (ADR 0023): `frappe-gantt` 1.2.2 solo reconoce el ratón para arrastrar y redimensionar; en táctil y con teclado se usan las flechas, el panel de botones y el asa de dependencias (con `pointer`). Los asideros de redimensionado miden 3 px y tienen alternativa equivalente de al menos 24 px (WCAG 2.5.8). La biblioteca no tiene método de destrucción y deja una escucha `mouseup` en `document` por instancia (el componente crea una sola). El CSS del paquete no se importa: se escribió con tokens. WebKit se verifica en CI.

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). La evidencia es un comando o una captura. Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@miguelalrendon/tokens`; las reglas de la biblioteca se reescribieron con tokens | `node scripts/check-vue-styles.mjs` |
| CL-02 | cumple | Alto de barra, cabeceras, anchos de columna y relleno salen de `--h-control`, `--h-control-sm`, `--tap` y `--sp-3` y se releen al cambiar `data-density` | `packages/ui/e2e/NebulaGanttChart.density.spec.ts` |
| CL-03 | cumple | Barras, asas de dependencia, botones de la escala y del panel miden al menos 24×24 px en cómodo y compacto, también en la escala mensual (área de toque ampliada) | `packages/ui/e2e/NebulaGanttChart.density.spec.ts` |
| CL-04 | cumple | Cabeceras 4.5:1, texto de la barra 4.5:1 sobre el fondo y el avance, contorno de la barra, flecha de dependencia y asa 3:1, en claro y oscuro | `packages/ui/e2e/NebulaGanttChart.a11y.spec.ts` |
| CL-05 | cumple | Barras con rol de botón y una sola parada de tabulación; flechas, Alt más flecha, Inicio, Fin, Enter, Espacio y Escape; el panel opera sin arrastrar; el anillo de foco es sólido de 2.5 px con 3:1 | `packages/ui/e2e/NebulaGanttChart.a11y.spec.ts` y `NebulaGanttChart.browsers.spec.ts` |
| CL-06 | no aplica | Ningún AC de US-061 define estados de negocio; el fallo de carga usa `NebulaAlert` con icono, texto y tono de error | `packages/ui/tests/NebulaGanttChart.test.ts` |
| CL-07 | cumple | Sin `<animate>` (SMIL retirado) y transiciones anuladas con movimiento reducido | `packages/ui/e2e/NebulaGanttChart.a11y.spec.ts` |
| CL-08 | cumple | El botón de solo icono de quitar dependencia lleva etiqueta con el nombre de la tarea; el asa de dependencia es decorativa (`aria-hidden`) y su función tiene el selector del panel | `packages/ui/tests/NebulaGanttChart.test.ts` |
| CL-09 | cumple | Textos del diccionario es y en (`nebula.ganttchart.*`) | `packages/ui/tests/NebulaGanttChart.test.ts` |
| CL-10 | cumple | Fechas y avance de cabeceras y resumen con números tabulares (`.n-num`) | `packages/ui/tests/NebulaGanttChart.test.ts` |
| CL-11 | no aplica | No usa estados de negocio | - |
| CL-12 | cumple | Claro y oscuro legibles | `packages/ui/e2e/NebulaGanttChart.a11y.spec.ts`; la comparación visual corre en CI (referencias pendientes de generar) |
| CL-13 | cumple | Sin desbordamiento a 320 px: el lienzo desplaza dentro de su caja; la escala, el panel y las alternativas sin arrastre funcionan en táctil | `packages/ui/e2e/NebulaGanttChart.browsers.spec.ts` y `apps/demo/e2e/kit.spec.ts` |
| CL-14 | cumple | Cargando, vacío, error de carga, solo lectura, foco, elegida; el asa de dependencia aparece con hover, foco o selección y tiene alternativa que no depende del hover | `packages/ui/tests/NebulaGanttChart.test.ts` |
| CL-15 | no cumple | Cobertura 100 % en líneas, 89.85 % en ramas, 100 % en funciones y 99.53 % en sentencias del componente (97 a 100 % en `utils/gantt*.ts`); la mutación se mide solo en CI | `npm run check:changed -w @miguelalrendon/ui -- --base 827b56a` |
| CL-16 | cumple | La entrada estática cumple 60 kB y 10 kB: JS 34.82 kB y CSS 4.12 kB gzip; el fragmento diferido de `frappe-gantt` pesa 14.58 kB (ADR 0023) | `npm run perf -w @miguelalrendon/ui -- NebulaGanttChart` |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones | `packages/ui/e2e/NebulaGanttChart.visual.spec.ts` y `NebulaGanttChart.story.vue` |
| CL-18 | cumple | Solo props y eventos; prefijo `Nebula`; no muta `tasks` | `packages/ui/src/entries/gantt-chart.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | cumple | Radios por token y 0 bordes estructurales | Revisión de estilos |
| CL-22 | cumple | Contenedor plano; solo lo interactivo lleva relieve | Revisión de estilos |
| CL-23 | no aplica | No flota | - |
| CL-24 | cumple | Cabeceras, fechas y primer día de la semana por región (México, Estados Unidos, Canadá y las agregadas con `registerRegion`) | `packages/ui/tests/ganttView.test.ts` y `NebulaGanttChart.test.ts` |
| CL-25 | cumple | Iconos `left`, `right`, `plus` y `minus` del registro Lucide | `packages/ui/tests/icons.test.ts` |
