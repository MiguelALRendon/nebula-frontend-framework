---
id: ref-auditoria-lector-pantalla
title: Guion de auditoría manual con lector de pantalla
type: reference
status: current
source: code
last_verified: 2026-12-05
symbols: [packages/ui/e2e/NebulaButton.a11y.spec.ts, docs/catalog/registro-validacion/NebulaButton.md]
related: [adr-0010]
---

# Guion de auditoría manual con lector de pantalla

Pares lector y navegador (supuesto, por confirmar): NVDA con Chrome o Edge y VoiceOver con Safari. Se registra cuál se usó.

## Antes de cada versión

1. «El desarrollador» corre `npm run test:a11y -w @miguelalrendon/ui` y confirma que está en verde.
2. Ejecuta el guion de abajo con cada par disponible.
3. Firma en `docs/catalog/registro-validacion/<Componente>.md`, con fecha y resultado, la línea `Auditoria WCAG 2.2 AA: pendiente|pasada (fecha)`.

Mientras no haya firma, la línea queda en `pendiente`. El piloto `NebulaButton` está en `pendiente`.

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

## Guion de indicadores y proceso (HITO-015, US-043 y US-044)

Se ejecuta con cada par de lector y navegador disponible sobre las historias de `NebulaStat`, `NebulaTimeline`, `NebulaStatusPipeline` y `NebulaApprovalTrail`. Ninguno tiene elementos enfocables: se recorren con el cursor virtual.

| Paso | Acción | Lectura esperada |
|---|---|---|
| 1 | Leer un indicador | Se anuncia el artículo con la etiqueta, el valor con su unidad, la tendencia («sube», «baja» o «sin cambio») y la comparación con «Variación» y el porcentaje; el sparkline no se lee |
| 2 | Leer un indicador con base cero | La variación se lee como un guion, nunca «NaN» |
| 3 | Leer la línea de tiempo | Hay una lista con nombre «Línea de tiempo»; cada nodo lee título, estado con su texto, descripción y hora |
| 4 | Leer las etapas | Cada etapa se anuncia «Etapa n de total»; la actual añade «actual» y se anuncia como paso actual |
| 5 | Leer el historial | Cada fila lee «Responsable», «Fecha» y «Decisión» con sus valores y, si existe, la nota |
| 6 | Activar movimiento reducido en el sistema y repetir | No hay animaciones apreciables |

## Guion de comparación, actividad y comentarios (HITO-015, US-045 y US-046)

Se ejecuta con cada par de lector y navegador disponible sobre las historias de `NebulaDiffViewer`, `NebulaActivityFeed` y `NebulaCommentThread`.

| Paso | Acción | Lectura esperada |
|---|---|---|
| 1 | Recorrer la comparación celda a celda | Cada celda se anuncia con su encabezado de columna y de fila; el cambio se lee como texto («Agregado», «Quitado», «Modificado» o «Sin cambios») |
| 2 | Leer el flujo de actividad | Un encabezado de nivel 3 por día y una lista de eventos con autor, texto y hora |
| 3 | Leer el hilo | Región «Comentarios»; cada respuesta está en una lista «Respuestas a» su autor; las menciones se leen como `@etiqueta` |
| 4 | Pulsar «Responder a» un autor | El foco pasa al campo de respuesta y el botón se anuncia expandido; Escape cierra y devuelve el foco al botón |
| 5 | Escribir `@` y moverse con las flechas | La lista se anuncia como «Menciones» y cada flecha anuncia la opción activa; Enter la inserta y Escape cierra la lista sin salir del campo |
| 6 | Publicar un comentario nuevo desde otra sesión | Se anuncia «Nuevo comentario de» su autor una sola vez; la carga inicial no se anuncia |
| 7 | Activar movimiento reducido en el sistema y repetir | No hay animaciones apreciables |

## Guion de disposición, impresión y documento (HITO-016, US-047 y US-065)

Se ejecuta con cada par de lector y navegador disponible sobre las historias de `NebulaDivider`, `NebulaStack`, `NebulaGrid`, `NebulaScrollArea`, `NebulaKbd`, `NebulaPrintView` y `NebulaDocumentViewer`.

| Paso | Acción | Lectura esperada |
|---|---|---|
| 1 | Leer un separador con etiqueta y uno sin ella | Se anuncia «separador» con la orientación; el que tiene etiqueta se lee con su texto y el otro no lee nada más |
| 2 | Tab hasta la zona desplazable | Se anuncia la región con su nombre; las flechas, RePág, AvPág, Inicio y Fin la desplazan y las sombras no se leen |
| 3 | Leer un atajo como Ctrl K | Se lee «Control + K» una sola vez, sin repetir «Ctrl» |
| 4 | Tab hasta «Imprimir» y pulsarlo | Se anuncia «Imprimir, botón»; el diálogo de impresión del navegador se abre una vez |
| 5 | Tab hasta el visor de documentos | Se anuncia la región con su nombre; el lienzo se anuncia como imagen «Página X de Y» |
| 6 | Pulsar Siguiente o la flecha derecha | Se anuncia «Página X de Y» una sola vez y el foco no se pierde cuando el botón queda deshabilitado |
| 7 | Leer el contenedor «Texto de la página» con el cursor virtual | Se lee el texto de la página actual; en un PDF escaneado, sin capa de texto, solo se lee «Esta página no tiene texto disponible» y no hay otra alternativa (limitación declarada en el ADR 0022) |
| 8 | Abrir un PDF corrupto o protegido | Se anuncia el aviso de error («No se pudo abrir el documento» o «protegido con contraseña») |
| 9 | Activar movimiento reducido en el sistema y repetir | Las sombras de la zona desplazable cambian sin transición |
