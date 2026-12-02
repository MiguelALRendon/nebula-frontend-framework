# Inventario completo de componentes — EPIC-2026-001

Pedido en la respuesta a Q-002: «quiero que me enlistes todos los componentes que habrá y me indiques cuáles son de aquí y cuáles de allá». Es un **borrador para tu aprobación** (sub-pregunta Q-025). Los nombres de los diez componentes complejos y de AppContainer son propuestas mías; toda la nomenclatura va en inglés (tu indicación).

## Resumen

| Grupo | Cantidad | Qué es |
|---|---|---|
| **De aquí** (ya existen en `@nebula/ui`) | 26 | 22 componentes y 4 gráficas actuales; se actualizan para cumplir la definición de terminado completa |
| **De allá** (existen solo en la demo) | 10 | Piezas de `apps/demo` que se convierten en componentes de la librería; están ya contadas dentro de los 100 (indicadas abajo) |
| **Nuevos de la lista aprobada** | 100 | Incluyen las 10 piezas «de allá» (filas 23, 29, 30, 31, 33, 34, 47, 48, 49 y 50) |
| **Nivel de mayor complejidad** | 10 | Ahora dentro de esta épica; no están entre los 100 |
| **Contenedor de aplicación** | 0 o 1 | `AppContainer`: es la fila 50 (`NWorkspace`) con otro nombre, o un componente adicional (sub-pregunta Q-023) |
| **Total previsto** | **136** (o **137** si AppContainer es adicional) | 26 + 100 + 10 |

Nota: el inventario original de «de allá» cuenta como nuevos de la librería los componentes que hoy solo viven en la demo; si prefieres que se sumen *además* de los 100 (y no dentro), el total subiría a 146 (137 si además AppContainer es adicional) (sub-pregunta Q-025).

## A. De aquí: los 26 componentes existentes

| # | Componente | Categoría | Nota |
|---|---|---|---|
| E1 | `NebulaProvider` | Infraestructura | Monta menús, notificaciones, tooltips y fondo |
| E2 | `NButton` | Acciones |  |
| E3 | `NIcon` | Indicadores |  |
| E4 | `NLoader` | Indicadores | Isotipo de carga |
| E5 | `NBadge` | Indicadores |  |
| E6 | `NAvatar` | Indicadores |  |
| E7 | `NAvatarStack` | Indicadores |  |
| E8 | `NProgress` | Indicadores |  |
| E9 | `NSkeleton` | Indicadores |  |
| E10 | `NCard` | Superficies | Contenedor agrupador |
| E11 | `NField` | Formulario |  |
| E12 | `NSelect` | Formulario |  |
| E13 | `NDatePicker` | Formulario |  |
| E14 | `NObjectPicker` | Formulario |  |
| E15 | `NSwitch` | Formulario |  |
| E16 | `NCheckbox` | Formulario |  |
| E17 | `NSegmented` | Formulario |  |
| E18 | `NModal` | Superficies |  |
| E19 | `FloatingBar` | Acciones |  |
| E20 | `GlassMenu` | Flotantes |  |
| E21 | `ToastHost` | Flotantes |  |
| E22 | `TooltipHost` | Flotantes |  |
| E23 | `AreaChart` | Gráficas |  |
| E24 | `BarChart` | Gráficas |  |
| E25 | `DonutChart` | Gráficas |  |
| E26 | `Sparkline` | Gráficas |  |

## B. Los 100 componentes nuevos de la lista aprobada

Columna **Origen**: *Nuevo* si se escribe desde cero; *De allá* si parte de código de la demo (se extrae y se desacopla).

| # | Componente | Categoría | Origen | Qué hace |
|---|---|---|---|---|
| 1 | `NRadio / NRadioGroup` | Entrada y selección | Nuevo | Elección única entre pocas opciones; hundido al seleccionar |
| 2 | `NCheckboxGroup` | Entrada y selección | Nuevo | Grupo de casillas con «seleccionar todos» e indeterminado |
| 3 | `NSlider` | Entrada y selección | Nuevo | Valor numérico con riel hundido y perilla elevada; teclado y marcas |
| 4 | `NRangeSlider` | Entrada y selección | Nuevo | Dos perillas para un rango (precio mínimo y máximo) |
| 5 | `NNumberInput` | Entrada y selección | Nuevo | Número con botones circulares +/−, límites, paso y formato tabular |
| 6 | `NCurrencyInput` | Entrada y selección | Nuevo | Importe con moneda, separadores y negativos con signo |
| 7 | `NPercentInput` | Entrada y selección | Nuevo | Porcentaje acotado con sufijo y paso configurable |
| 8 | `NMaskedInput` | Entrada y selección | Nuevo | Texto con máscara (teléfono, RFC, CLABE, folios) y validación de formato |
| 9 | `NPasswordInput` | Entrada y selección | Nuevo | Contraseña con mostrar/ocultar e indicador de fortaleza |
| 10 | `NSearchInput` | Entrada y selección | Nuevo | Búsqueda con retardo (debounce), botón de limpiar y atajo de teclado |
| 11 | `NTextarea` | Entrada y selección | Nuevo | Área de texto con contador, altura automática y límite |
| 12 | `NTimePicker` | Entrada y selección | Nuevo | Hora y minutos con selección por listas y teclado |
| 13 | `NDateTimePicker` | Entrada y selección | Nuevo | Fecha y hora en una sola superficie de vidrio |
| 14 | `NDateRangePicker` | Entrada y selección | Nuevo | Rango de fechas con atajos («este mes», «últimos 30 días») |
| 15 | `NMonthPicker` | Entrada y selección | Nuevo | Mes y año, para periodos fiscales y contables |
| 16 | `NCombobox` ⚙ | Entrada y selección | Nuevo | Campo con búsqueda asíncrona, carga diferida y «crear nuevo» |
| 17 | `NMultiSelect` | Entrada y selección | Nuevo | Selección múltiple con etiquetas y búsqueda interna |
| 18 | `NTagInput` | Entrada y selección | Nuevo | Etiquetas libres con Enter, pegado múltiple y validación |
| 19 | `NCascader` ⚙ | Entrada y selección | Nuevo | Selección jerárquica por niveles (país → estado → ciudad) |
| 20 | `NRating` | Entrada y selección | Nuevo | Valoración por estrellas o niveles, con teclado |
| 21 | `NOtpInput` | Entrada y selección | Nuevo | Código de verificación por casillas con avance automático |
| 22 | `NFileUpload` ⚙ | Entrada y selección | Nuevo | Zona de arrastre, lista de archivos, progreso, tipos y tamaño máximo |
| 23 | `NForm` ⚙ | Formularios y validación | De allá: ProjectFormView.vue (formulario) | Formulario declarativo: secciones, columnas y reglas definidas por props |
| 24 | `NFormField` | Formularios y validación | Nuevo | Envoltorio de etiqueta, ayuda, error y obligatorio para cualquier control |
| 25 | `NFormSection` | Formularios y validación | Nuevo | Sección con encabezado y 1–3 columnas, sin descripción por defecto |
| 26 | `NFormActions` | Formularios y validación | Nuevo | Barra fija con Guardar, Cancelar y aviso de cambios sin guardar |
| 27 | `NAutosaveIndicator` | Formularios y validación | Nuevo | Estado «guardando / guardado / error» con icono y texto |
| 28 | `NReadonlyField` | Formularios y validación | Nuevo | Valor de solo lectura con etiqueta, para detalles y vistas de consulta |
| 29 | `NTable` ⚙ | Datos y listas | De allá: Tabla de ProjectsView.vue (apps/demo/src/views/) | Tabla genérica: orden, selección, cabecera fija, totales, filas expandibles y vista de tarjetas en móvil |
| 30 | `NPagination` | Datos y listas | De allá: Paginación de ProjectsView.vue | Páginas, tamaño de página y salto directo |
| 31 | `NTableToolbar` | Datos y listas | De allá: Barra de herramientas de ProjectsView.vue | Búsqueda, filtros rápidos, acciones masivas y selector de densidad |
| 32 | `NColumnChooser` | Datos y listas | Nuevo | Mostrar, ocultar y reordenar columnas con persistencia |
| 33 | `NFilterChips` | Datos y listas | De allá: Chips de filtro de ProjectsView.vue | Filtros activos como etiquetas removibles |
| 34 | `NQueryBuilder` ⚙ | Datos y listas | De allá: Constructor de consultas de ProjectsView.vue | Constructor visual de consultas con grupos Y/O anidados |
| 35 | `NList` | Datos y listas | Nuevo | Lista de filas con selección, divisores discretos y estados |
| 36 | `NListItem` | Datos y listas | Nuevo | Fila con avatar, título, subtítulo, meta y acciones |
| 37 | `NDescriptionList` | Datos y listas | Nuevo | Pares etiqueta–valor en una a tres columnas |
| 38 | `NTree` ⚙ | Datos y listas | Nuevo | Árbol expandible con selección, carga diferida y teclado (plan de cuentas) |
| 39 | `NTreeSelect` | Datos y listas | Nuevo | Campo que abre un árbol para elegir un nodo |
| 40 | `NTransfer` | Datos y listas | Nuevo | Dos listas para mover elementos entre «disponibles» y «asignados» |
| 41 | `NEmptyState` | Datos y listas | Nuevo | Ilustración SVG animada, mensaje y acción para listas vacías |
| 42 | `NSortableList` | Datos y listas | Nuevo | Reordenar elementos con arrastre y alternativa por teclado |
| 43 | `NTabs` | Navegación y estructura | Nuevo | Pestañas internas con indicador líquido y paneles |
| 44 | `NBreadcrumb` | Navegación y estructura | Nuevo | Ruta de navegación colapsable en móvil |
| 45 | `NSteps` | Navegación y estructura | Nuevo | Asistente por pasos con estados completado, actual y con error |
| 46 | `NAccordion` | Navegación y estructura | Nuevo | Secciones plegables con apertura elástica |
| 47 | `NSidebar` ⚙ | Navegación y estructura | De allá: AppSidebar + NavNode (apps/demo/src/components/layout/) | Barra lateral con búsqueda, grupos y hasta tres niveles |
| 48 | `NTopbar` | Navegación y estructura | De allá: AppTopbar (apps/demo/src/components/layout/) | Barra superior con migas, búsqueda contextual y acciones |
| 49 | `NTabStrip` ⚙ | Navegación y estructura | De allá: TabStrip (apps/demo/src/components/layout/) | Pestañas de trabajo con grupos ligados a su lista madre |
| 50 | `NWorkspace` ⚙ | Navegación y estructura | De allá: App.vue + carcasa de la demo (equivale a AppContainer) | Carcasa que une sidebar, barra superior y pestañas, con versión móvil |
| 51 | `NDropdown` | Navegación y estructura | Nuevo | Botón que abre un menú de vidrio anclado |
| 52 | `NSplitButton` | Navegación y estructura | Nuevo | Acción principal más un menú de alternativas |
| 53 | `NPageHeader` | Navegación y estructura | Nuevo | Título, estado, acciones y migas de una pantalla |
| 54 | `NAnchorNav` | Navegación y estructura | Nuevo | Índice lateral que sigue las secciones de una página larga |
| 55 | `NLink` | Navegación y estructura | Nuevo | Enlace con estilo del sistema, foco visible e indicador externo |
| 56 | `NAlert` | Retroalimentación y estado | Nuevo | Mensaje en línea con tono, icono, texto y acción |
| 57 | `NBanner` | Retroalimentación y estado | Nuevo | Aviso global fijo en la parte superior, descartable |
| 58 | `NResult` | Retroalimentación y estado | Nuevo | Pantallas de resultado: éxito, 403, 404, 500, sin conexión |
| 59 | `NConfirm` | Retroalimentación y estado | Nuevo | Diálogo de confirmación como servicio, con promesa |
| 60 | `NPrompt` | Retroalimentación y estado | Nuevo | Diálogo que pide un dato antes de continuar |
| 61 | `NStatusDot` | Retroalimentación y estado | Nuevo | Punto de estado con texto (en línea, ocupado, desconectado) |
| 62 | `NCounterBadge` | Retroalimentación y estado | Nuevo | Contador sobre un icono, con tope «99+» |
| 63 | `NTag` | Retroalimentación y estado | Nuevo | Etiqueta de categoría sobre los cinco tonos |
| 64 | `NChip` | Retroalimentación y estado | Nuevo | Etiqueta seleccionable o removible |
| 65 | `NSkeletonGroup` | Retroalimentación y estado | Nuevo | Esqueletos prearmados: lista, tarjeta, tabla, formulario |
| 66 | `NProgressRing` | Retroalimentación y estado | Nuevo | Progreso circular con valor central |
| 67 | `NNotificationCenter` | Retroalimentación y estado | Nuevo | Bandeja de notificaciones con leídas y pendientes |
| 68 | `NDrawer` | Superposiciones y flotantes | Nuevo | Panel lateral de vidrio para detalle rápido, izquierda o derecha |
| 69 | `NPopover` | Superposiciones y flotantes | Nuevo | Superficie flotante anclada con contenido libre |
| 70 | `NContextMenu` | Superposiciones y flotantes | Nuevo | Envoltorio declarativo de clic derecho (versión componente de v-ctx) |
| 71 | `NBottomSheet` | Superposiciones y flotantes | Nuevo | Hoja inferior táctil para móvil, con arrastre para cerrar |
| 72 | `NWindowManager` ⚙ | Superposiciones y flotantes | Nuevo | Varias ventanas flotantes con foco, arrastre y redimensionado |
| 73 | `NLightbox` | Superposiciones y flotantes | Nuevo | Vista ampliada de imagen o documento con navegación |
| 74 | `NTour` ⚙ | Superposiciones y flotantes | Nuevo | Guía paso a paso que resalta elementos de la pantalla |
| 75 | `NHotkeysHelp` | Superposiciones y flotantes | Nuevo | Panel con los atajos de teclado disponibles |
| 76 | `LineChart` | Gráficas | Nuevo | Líneas multiserie y multieje con cursor y tooltip |
| 77 | `StackedBarChart` | Gráficas | Nuevo | Barras apiladas, absolutas o al 100 % |
| 78 | `HorizontalBarChart` | Gráficas | Nuevo | Barras horizontales para rankings |
| 79 | `ComboChart` | Gráficas | Nuevo | Barras más línea con eje secundario |
| 80 | `GaugeChart` | Gráficas | Nuevo | Medidor con umbrales y valor objetivo |
| 81 | `FunnelChart` | Gráficas | Nuevo | Embudo de conversión por etapas |
| 82 | `WaterfallChart` | Gráficas | Nuevo | Cascada de aumentos y disminuciones, típica en finanzas |
| 83 | `HeatmapChart` | Gráficas | Nuevo | Mapa de calor sobre dos categorías |
| 84 | `TreemapChart` | Gráficas | Nuevo | Rectángulos proporcionales jerárquicos |
| 85 | `RadarChart` | Gráficas | Nuevo | Comparación multivariable en polígono |
| 86 | `ScatterChart` | Gráficas | Nuevo | Dispersión con tamaño y color por punto |
| 87 | `BulletChart` | Gráficas | Nuevo | Indicador compacto contra meta y rangos |
| 88 | `CalendarHeatmap` | Gráficas | Nuevo | Actividad diaria en cuadrícula anual |
| 89 | `ChartLegend` | Gráficas | Nuevo | Leyenda interactiva reutilizable que activa y desactiva series |
| 90 | `NStat` | Indicadores y proceso | Nuevo | Indicador clave con valor, tendencia, comparación y sparkline |
| 91 | `NTimeline` | Indicadores y proceso | Nuevo | Línea de tiempo vertical con nodos por tipo |
| 92 | `NStatusPipeline` | Indicadores y proceso | Nuevo | Etapas de un documento (borrador → aprobado → pagado) con la actual resaltada |
| 93 | `NApprovalTrail` | Indicadores y proceso | Nuevo | Historial de aprobaciones con responsable, fecha y decisión |
| 94 | `NDiffViewer` | Indicadores y proceso | Nuevo | Comparación de valores antes/después, campo por campo |
| 95 | `NActivityFeed` | Indicadores y proceso | Nuevo | Flujo de actividad agrupado por día |
| 96 | `NCommentThread` | Indicadores y proceso | Nuevo | Comentarios con menciones, respuestas y adjuntos |
| 97 | `NDivider` | Layout y utilidades | Nuevo | Separador discreto horizontal o vertical, con etiqueta opcional |
| 98 | `NStack / NGrid` | Layout y utilidades | Nuevo | Primitivos de disposición con espaciado desde tokens |
| 99 | `NScrollArea` | Layout y utilidades | Nuevo | Zona desplazable con sombras de desbordamiento y barra discreta |
| 100 | `NKbd` | Layout y utilidades | Nuevo | Representación de atajos de teclado (Ctrl K) |

⚙ = complejidad alta.

## C. Nivel de mayor complejidad (dentro de la épica, no están entre los 100)

| # | Componente (propuesto) | Categoría | Qué hace |
|---|---|---|---|
| 101 | `GanttChart` | Planeación | Diagrama de Gantt con dependencias y arrastre |
| 102 | `ResourceScheduler` | Planeación | Agenda de recursos por día o semana |
| 103 | `OrgChart` | Planeación | Organigrama jerárquico |
| 104 | `RichTextEditor` | Edición | Editor de texto enriquecido |
| 105 | `FlowEditor` | Edición | Editor visual de flujos |
| 106 | `VirtualTable` | Datos | Tabla virtualizada para miles de filas |
| 107 | `PivotTable` | Datos | Tabla dinámica |
| 108 | `WidgetBoard` | Paneles | Tablero de widgets en modo de edición (ADR 0017) |
| 109 | `CommandPalette` | Navegación | Paleta de comandos de navegación y acciones (ADR 0018) |
| 110 | `EditableLineGrid` | Datos | Rejilla de renglones editable (líneas de factura u orden) |

## D. Contenedor de aplicación

`AppContainer`: contenedor con espacios exclusivos para la barra lateral, las pestañas, el título y el contenedor de módulos donde se renderizan listas, dashboards y el resto de la aplicación, preconfigurado para que todo quede conectado con solo juntar componentes de Vue. Candidato a ser la fila 50 (`NWorkspace`) con otro nombre.

## E. Se queda en la demo (no se convierte en componente)

- `UserAvatar` y `UserAvatarStack` (adaptadores de datos ficticios), `views/*`, `data/mock.ts`, `stores/workspace.ts` (la parte específica de la demo) y `utils/appMenu.ts`.

## F. Trabajo transversal que acompaña a los componentes (no son componentes)

- Checklist obligatorio de validación derivado de `DESIGN.md` (DEC-035), para que el solicitante lo apruebe.
- Guías y manuales públicos en este repositorio (DEC-036).
- Densidad compacta, textos traducibles, cifras tabulares, matriz completa de capturas en todos los componentes, auditoría WCAG 2.2 AA, presupuesto de rendimiento.
- Formatos regionales extensibles por JSON (DEC-038).
- `NLightbox` ampliado a imágenes, impresión y documento (DEC-040, pendiente de Q-028).
- Cuatro tonos de estado (DEC-012), pendiente de Q-029.
