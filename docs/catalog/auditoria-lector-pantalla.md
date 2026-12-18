---
id: ref-auditoria-lector-pantalla
title: Guion de auditoría manual con lector de pantalla
type: reference
status: current
source: code
last_verified: 2026-12-05
symbols: [packages/ui/e2e/NButton.a11y.spec.ts, docs/catalog/registro-validacion/NButton.md]
related: [adr-0010]
---

# Guion de auditoría manual con lector de pantalla

Pares lector y navegador (supuesto, por confirmar): NVDA con Firefox y VoiceOver con Safari. Se registra cuál se usó.

## Antes de cada versión

1. «El desarrollador» corre `npm run test:a11y -w @nebula/ui` y confirma que está en verde.
2. Ejecuta el guion de abajo con cada par disponible.
3. Firma en `docs/catalog/registro-validacion/<Componente>.md`, con fecha y resultado, la línea `Auditoria WCAG 2.2 AA: pendiente|pasada (fecha)`.

Mientras no haya firma, la línea queda en `pendiente`. El piloto `NButton` está en `pendiente`.

## Guion

| Paso | Acción | Lectura esperada |
|---|---|---|
| 1 | Abrir la historia del componente y navegar con Tab | El foco llega a cada control en orden visual y se ve el anillo |
| 2 | Enfocar un botón con texto | Se anuncia el texto y el rol «botón» |
| 3 | Enfocar un botón solo-icono | Se anuncia su etiqueta (por ejemplo «Agregar») y el rol «botón», sin leer el icono |
| 4 | Activar con Enter y con Espacio | La acción se dispara una vez por pulsación |
| 5 | Enfocar un botón deshabilitado | Se anuncia como no disponible |
| 6 | Enfocar un botón cargando | Se anuncia como ocupado |
| 7 | Activar movimiento reducido en el sistema y repetir | No hay animaciones ni transiciones apreciables |

## Guion de las gráficas (HITO-014)

Se ejecuta con cada par de lector y navegador disponible sobre las historias de `NebulaLineChart`, `NebulaStackedBarChart`, `NebulaHorizontalBarChart`, `NebulaComboChart`, `NebulaGaugeChart`, `NebulaFunnelChart`, `NebulaWaterfallChart`, `NebulaBulletChart`, `NebulaHeatmapChart`, `NebulaTreemapChart`, `NebulaRadarChart`, `NebulaScatterChart`, `NebulaCalendarHeatmap` y `NebulaChartLegend`.

| Paso | Acción | Lectura esperada |
|---|---|---|
| 1 | Navegar con Tab hasta la gráfica | Se anuncia el grupo con su nombre y la instrucción de las flechas; el foco para en una sola marca |
| 2 | Recorrer con flechas, Inicio y Fin | Cada marca se anuncia como botón con su categoría y sus valores |
| 3 | Pulsar Enter o Espacio sobre una marca | La gráfica emite la selección o fija el cursor |
| 4 | Leer la tabla de datos oculta con el cursor virtual | Hay una tabla con título, encabezados y todos los valores |
| 5 | En el medidor y la bala | Se anuncia una imagen con el valor, el rango y la meta |
| 6 | En los umbrales de estado | Se lee el texto del umbral y el del sub-estado |
| 7 | En el calendario, recorrer con las flechas | Arriba y abajo cambian de día y izquierda y derecha de semana; cada día se anuncia con su fecha regional y su valor, o «Sin datos» |
| 8 | En el mapa de calor, el radar y la dispersión | Cada celda, vértice o punto se anuncia con su nombre y valores; una celda vacía lo dice |
| 9 | En el árbol de áreas con rectángulos diminutos | La tabla de datos oculta permite elegir cualquier rectángulo |
| 10 | En la leyenda, pulsar Enter o Espacio sobre un item | Se anuncia «botón, pulsado» o «no pulsado» y la gráfica asociada añade o quita la serie |
