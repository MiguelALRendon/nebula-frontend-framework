# Lista de 100 componentes nuevos propuestos para @nebula/ui

Fuente: respuesta de la sesión a la solicitud del usuario (2026-11-28 a 2026-12-02). Son los 100 componentes nuevos, sin repetir las 26 exportaciones visuales que ya existen. Todos mantienen el nivel de complejidad de los actuales: los controlan props, slots y servicios, no dependen de bibliotecas pesadas y no conocen modelos de negocio. Los marcados «complejidad alta» son comparables a NObjectPicker o NModal.

Requisitos comunes: modo cómodo y compacto, cifras tabulares, estados sobre cinco tonos, textos traducibles, WCAG 2.2 AA y movimiento reducido, tema claro y oscuro, comportamiento móvil, pruebas y documentación con capturas.

Quedan fuera de esta lista, aunque la constitución los incluye en la versión 1 como un nivel aparte de mayor complejidad: Gantt, agenda de recursos, organigrama, editor de texto enriquecido, editor de flujos, tabla virtualizada, tabla dinámica y tablero de widgets.

Además de estos 100, el usuario pidió actualizar los 26 componentes existentes para que cumplan los mismos requisitos comunes (densidad compacta, textos traducibles, cifras tabulares y estados sobre cinco tonos, pruebas hasta el umbral y documentación). NavNode, TabStrip y la barra superior de la demo se convierten en NSidebar, NTabStrip y NTopbar.

## 1. Entrada y selección (22)

| # | Componente | Qué hace |
|---|---|---|
| 1 | NRadio / NRadioGroup | Elección única entre pocas opciones; hundido al seleccionar |
| 2 | NCheckboxGroup | Grupo de casillas con «seleccionar todos» e indeterminado |
| 3 | NSlider | Valor numérico con riel hundido y perilla elevada; teclado y marcas |
| 4 | NRangeSlider | Dos perillas para un rango (precio mínimo y máximo) |
| 5 | NNumberInput | Número con botones circulares +/−, límites, paso y formato tabular |
| 6 | NCurrencyInput | Importe con moneda, separadores y negativos con signo |
| 7 | NPercentInput | Porcentaje acotado con sufijo y paso configurable |
| 8 | NMaskedInput | Texto con máscara (teléfono, RFC, CLABE, folios) y validación de formato |
| 9 | NPasswordInput | Contraseña con mostrar/ocultar e indicador de fortaleza |
| 10 | NSearchInput | Búsqueda con retardo (debounce), botón de limpiar y atajo de teclado |
| 11 | NTextarea | Área de texto con contador, altura automática y límite |
| 12 | NTimePicker | Hora y minutos con selección por listas y teclado |
| 13 | NDateTimePicker | Fecha y hora en una sola superficie de vidrio |
| 14 | NDateRangePicker | Rango de fechas con atajos («este mes», «últimos 30 días») |
| 15 | NMonthPicker | Mes y año, para periodos fiscales y contables |
| 16 | NCombobox (complejidad alta) | Campo con búsqueda asíncrona, carga diferida y «crear nuevo» |
| 17 | NMultiSelect | Selección múltiple con etiquetas y búsqueda interna |
| 18 | NTagInput | Etiquetas libres con Enter, pegado múltiple y validación |
| 19 | NCascader (complejidad alta) | Selección jerárquica por niveles (país → estado → ciudad) |
| 20 | NRating | Valoración por estrellas o niveles, con teclado |
| 21 | NOtpInput | Código de verificación por casillas con avance automático |
| 22 | NFileUpload (complejidad alta) | Zona de arrastre, lista de archivos, progreso, tipos y tamaño máximo |

## 2. Formularios y validación (6)

| # | Componente | Qué hace |
|---|---|---|
| 23 | NForm (complejidad alta) | Formulario declarativo: secciones, columnas y reglas definidas por props |
| 24 | NFormField | Envoltorio de etiqueta, ayuda, error y obligatorio para cualquier control |
| 25 | NFormSection | Sección con encabezado y 1–3 columnas, sin descripción por defecto |
| 26 | NFormActions | Barra fija con Guardar, Cancelar y aviso de cambios sin guardar |
| 27 | NAutosaveIndicator | Estado «guardando / guardado / error» con icono y texto |
| 28 | NReadonlyField | Valor de solo lectura con etiqueta, para detalles y vistas de consulta |

## 3. Datos y listas (14)

| # | Componente | Qué hace |
|---|---|---|
| 29 | NTable (complejidad alta) | Tabla genérica: orden, selección, cabecera fija, totales, filas expandibles y vista de tarjetas en móvil |
| 30 | NPagination | Páginas, tamaño de página y salto directo |
| 31 | NTableToolbar | Búsqueda, filtros rápidos, acciones masivas y selector de densidad |
| 32 | NColumnChooser | Mostrar, ocultar y reordenar columnas con persistencia |
| 33 | NFilterChips | Filtros activos como etiquetas removibles |
| 34 | NQueryBuilder (complejidad alta) | Constructor visual de consultas con grupos Y/O anidados |
| 35 | NList | Lista de filas con selección, divisores discretos y estados |
| 36 | NListItem | Fila con avatar, título, subtítulo, meta y acciones |
| 37 | NDescriptionList | Pares etiqueta–valor en una a tres columnas |
| 38 | NTree (complejidad alta) | Árbol expandible con selección, carga diferida y teclado (plan de cuentas) |
| 39 | NTreeSelect | Campo que abre un árbol para elegir un nodo |
| 40 | NTransfer | Dos listas para mover elementos entre «disponibles» y «asignados» |
| 41 | NEmptyState | Ilustración SVG animada, mensaje y acción para listas vacías |
| 42 | NSortableList | Reordenar elementos con arrastre y alternativa por teclado |

## 4. Navegación y estructura (13)

| # | Componente | Qué hace |
|---|---|---|
| 43 | NTabs | Pestañas internas con indicador líquido y paneles |
| 44 | NBreadcrumb | Ruta de navegación colapsable en móvil |
| 45 | NSteps | Asistente por pasos con estados completado, actual y con error |
| 46 | NAccordion | Secciones plegables con apertura elástica |
| 47 | NSidebar (complejidad alta) | Barra lateral con búsqueda, grupos y hasta tres niveles |
| 48 | NTopbar | Barra superior con migas, búsqueda contextual y acciones |
| 49 | NTabStrip (complejidad alta) | Pestañas de trabajo con grupos ligados a su lista madre |
| 50 | NWorkspace (complejidad alta) | Carcasa que une sidebar, barra superior y pestañas, con versión móvil |
| 51 | NDropdown | Botón que abre un menú de vidrio anclado |
| 52 | NSplitButton | Acción principal más un menú de alternativas |
| 53 | NPageHeader | Título, estado, acciones y migas de una pantalla |
| 54 | NAnchorNav | Índice lateral que sigue las secciones de una página larga |
| 55 | NLink | Enlace con estilo del sistema, foco visible e indicador externo |

## 5. Retroalimentación y estado (12)

| # | Componente | Qué hace |
|---|---|---|
| 56 | NAlert | Mensaje en línea con tono, icono, texto y acción |
| 57 | NBanner | Aviso global fijo en la parte superior, descartable |
| 58 | NResult | Pantallas de resultado: éxito, 403, 404, 500, sin conexión |
| 59 | NConfirm | Diálogo de confirmación como servicio, con promesa |
| 60 | NPrompt | Diálogo que pide un dato antes de continuar |
| 61 | NStatusDot | Punto de estado con texto (en línea, ocupado, desconectado) |
| 62 | NCounterBadge | Contador sobre un icono, con tope «99+» |
| 63 | NTag | Etiqueta de categoría sobre los cinco tonos |
| 64 | NChip | Etiqueta seleccionable o removible |
| 65 | NSkeletonGroup | Esqueletos prearmados: lista, tarjeta, tabla, formulario |
| 66 | NProgressRing | Progreso circular con valor central |
| 67 | NNotificationCenter | Bandeja de notificaciones con leídas y pendientes |

## 6. Superposiciones y flotantes (8)

| # | Componente | Qué hace |
|---|---|---|
| 68 | NDrawer | Panel lateral de vidrio para detalle rápido, izquierda o derecha |
| 69 | NPopover | Superficie flotante anclada con contenido libre |
| 70 | NContextMenu | Envoltorio declarativo de clic derecho (versión componente de v-ctx) |
| 71 | NBottomSheet | Hoja inferior táctil para móvil, con arrastre para cerrar |
| 72 | NWindowManager (complejidad alta) | Varias ventanas flotantes con foco, arrastre y redimensionado |
| 73 | NLightbox | Vista ampliada de imagen o documento con navegación |
| 74 | NTour (complejidad alta) | Guía paso a paso que resalta elementos de la pantalla |
| 75 | NHotkeysHelp | Panel con los atajos de teclado disponibles |

## 7. Gráficas (14)

| # | Componente | Qué hace |
|---|---|---|
| 76 | LineChart | Líneas multiserie y multieje con cursor y tooltip |
| 77 | StackedBarChart | Barras apiladas, absolutas o al 100 % |
| 78 | HorizontalBarChart | Barras horizontales para rankings |
| 79 | ComboChart | Barras más línea con eje secundario |
| 80 | GaugeChart | Medidor con umbrales y valor objetivo |
| 81 | FunnelChart | Embudo de conversión por etapas |
| 82 | WaterfallChart | Cascada de aumentos y disminuciones, típica en finanzas |
| 83 | HeatmapChart | Mapa de calor sobre dos categorías |
| 84 | TreemapChart | Rectángulos proporcionales jerárquicos |
| 85 | RadarChart | Comparación multivariable en polígono |
| 86 | ScatterChart | Dispersión con tamaño y color por punto |
| 87 | BulletChart | Indicador compacto contra meta y rangos |
| 88 | CalendarHeatmap | Actividad diaria en cuadrícula anual |
| 89 | ChartLegend | Leyenda interactiva reutilizable que activa y desactiva series |

## 8. Indicadores y proceso (7)

| # | Componente | Qué hace |
|---|---|---|
| 90 | NStat | Indicador clave con valor, tendencia, comparación y sparkline |
| 91 | NTimeline | Línea de tiempo vertical con nodos por tipo |
| 92 | NStatusPipeline | Etapas de un documento (borrador → aprobado → pagado) con la actual resaltada |
| 93 | NApprovalTrail | Historial de aprobaciones con responsable, fecha y decisión |
| 94 | NDiffViewer | Comparación de valores antes/después, campo por campo |
| 95 | NActivityFeed | Flujo de actividad agrupado por día |
| 96 | NCommentThread | Comentarios con menciones, respuestas y adjuntos |

## 9. Layout y utilidades (4)

| # | Componente | Qué hace |
|---|---|---|
| 97 | NDivider | Separador discreto horizontal o vertical, con etiqueta opcional |
| 98 | NStack / NGrid | Primitivos de disposición con espaciado desde tokens |
| 99 | NScrollArea | Zona desplazable con sombras de desbordamiento y barra discreta |
| 100 | NKbd | Representación de atajos de teclado (Ctrl K) |
