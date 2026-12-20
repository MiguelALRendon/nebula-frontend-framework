# Inventario completo de componentes — EPIC-2026-001 (versión 2, aprobado con los ajustes de la segunda ronda)

Pedido en la respuesta a Q-002: «quiero que me enlistes todos los componentes que habrá y me indiques cuáles son de aquí y cuáles de allá». **Aprobado** por el solicitante (Q-025) y ajustado con sus respuestas de la segunda ronda: (1) todos los componentes llevan el prefijo `Nebula` en lugar de la `N` inicial (Q-023); (2) el contenedor de aplicación se determinó equivalente a la antigua fila 50 (`NWorkspace`), por lo que no suma un componente más; (3) se añadieron dos componentes por la respuesta a Q-028 (impresión y documento). Los nombres de los diez componentes complejos y de los dos añadidos son propuestas mías.

## Resumen

| Grupo | Cantidad | Qué es |
|---|---|---|
| **De aquí** (ya existen en `@miguelalrendon/ui`) | 26 | 22 componentes y 4 gráficas actuales; se actualizan para cumplir la definición de terminado completa |
| **De allá** (existen solo en la demo) | 10 | Piezas de `apps/demo` que se convierten en componentes de la librería; están ya contadas dentro de los 100 (indicadas abajo) |
| **Nuevos de la lista aprobada** | 100 | Incluyen las 10 piezas «de allá» (filas 23, 29, 30, 31, 33, 34, 47, 48, 49 y 50) |
| **Nivel de mayor complejidad** | 10 | Ahora dentro de esta épica; no están entre los 100 |
| **Añadidos por la segunda ronda** | 2 | `NebulaPrintView` y `NebulaDocumentViewer` (Q-028) |
| **Total previsto** | **138** | 26 + 100 + 10 + 2 (`NebulaAppContainer` es la fila 50, no suma) |

Nota: las 10 piezas «de allá» están contadas dentro de los 100; el solicitante aprobó el inventario con ese conteo.

## A. De aquí: los 26 componentes existentes

| # | Componente | Categoría | Nota |
|---|---|---|---|
| E1 | `NebulaProvider` | Infraestructura | Monta menús, notificaciones, tooltips y fondo |
| E2 | `NebulaButton` | Acciones |  |
| E3 | `NebulaIcon` | Indicadores |  |
| E4 | `NebulaLoader` | Indicadores | Isotipo de carga |
| E5 | `NebulaBadge` | Indicadores |  |
| E6 | `NebulaAvatar` | Indicadores |  |
| E7 | `NebulaAvatarStack` | Indicadores |  |
| E8 | `NebulaProgress` | Indicadores |  |
| E9 | `NebulaSkeleton` | Indicadores |  |
| E10 | `NebulaCard` | Superficies | Contenedor agrupador |
| E11 | `NebulaField` | Formulario |  |
| E12 | `NebulaSelect` | Formulario |  |
| E13 | `NebulaDatePicker` | Formulario |  |
| E14 | `NebulaObjectPicker` | Formulario |  |
| E15 | `NebulaSwitch` | Formulario |  |
| E16 | `NebulaCheckbox` | Formulario |  |
| E17 | `NebulaSegmented` | Formulario |  |
| E18 | `NebulaModal` | Superficies |  |
| E19 | `NebulaFloatingBar` | Acciones |  |
| E20 | `NebulaGlassMenu` | Flotantes |  |
| E21 | `NebulaToastHost` | Flotantes |  |
| E22 | `NebulaTooltipHost` | Flotantes |  |
| E23 | `NebulaAreaChart` | Gráficas |  |
| E24 | `NebulaBarChart` | Gráficas |  |
| E25 | `NebulaDonutChart` | Gráficas |  |
| E26 | `NebulaSparkline` | Gráficas |  |

## B. Los 100 componentes nuevos de la lista aprobada

Columna **Origen**: *Nuevo* si se escribe desde cero; *De allá* si parte de código de la demo (se extrae y se desacopla).

| # | Componente | Categoría | Origen | Qué hace |
|---|---|---|---|---|
| 1 | `NebulaRadio` / `NebulaRadioGroup` | Entrada y selección | Nuevo | Elección única entre pocas opciones; hundido al seleccionar |
| 2 | `NebulaCheckboxGroup` | Entrada y selección | Nuevo | Grupo de casillas con «seleccionar todos» e indeterminado |
| 3 | `NebulaSlider` | Entrada y selección | Nuevo | Valor numérico con riel hundido y perilla elevada; teclado y marcas |
| 4 | `NebulaRangeSlider` | Entrada y selección | Nuevo | Dos perillas para un rango (precio mínimo y máximo) |
| 5 | `NebulaNumberInput` | Entrada y selección | Nuevo | Número con botones circulares +/−, límites, paso y formato tabular |
| 6 | `NebulaCurrencyInput` | Entrada y selección | Nuevo | Importe con moneda, separadores y negativos con signo |
| 7 | `NebulaPercentInput` | Entrada y selección | Nuevo | Porcentaje acotado con sufijo y paso configurable |
| 8 | `NebulaMaskedInput` | Entrada y selección | Nuevo | Texto con máscara (teléfono, RFC, CLABE, folios) y validación de formato |
| 9 | `NebulaPasswordInput` | Entrada y selección | Nuevo | Contraseña con mostrar/ocultar e indicador de fortaleza |
| 10 | `NebulaSearchInput` | Entrada y selección | Nuevo | Búsqueda con retardo (debounce), botón de limpiar y atajo de teclado |
| 11 | `NebulaTextarea` | Entrada y selección | Nuevo | Área de texto con contador, altura automática y límite |
| 12 | `NebulaTimePicker` | Entrada y selección | Nuevo | Hora y minutos con selección por listas y teclado |
| 13 | `NebulaDateTimePicker` | Entrada y selección | Nuevo | Fecha y hora en una sola superficie de vidrio |
| 14 | `NebulaDateRangePicker` | Entrada y selección | Nuevo | Rango de fechas con atajos («este mes», «últimos 30 días») |
| 15 | `NebulaMonthPicker` | Entrada y selección | Nuevo | Mes y año, para periodos fiscales y contables |
| 16 | `NebulaCombobox` ⚙ | Entrada y selección | Nuevo | Campo con búsqueda asíncrona, carga diferida y «crear nuevo» |
| 17 | `NebulaMultiSelect` | Entrada y selección | Nuevo | Selección múltiple con etiquetas y búsqueda interna |
| 18 | `NebulaTagInput` | Entrada y selección | Nuevo | Etiquetas libres con Enter, pegado múltiple y validación |
| 19 | `NebulaCascader` ⚙ | Entrada y selección | Nuevo | Selección jerárquica por niveles (país → estado → ciudad) |
| 20 | `NebulaRating` | Entrada y selección | Nuevo | Valoración por estrellas o niveles, con teclado |
| 21 | `NebulaOtpInput` | Entrada y selección | Nuevo | Código de verificación por casillas con avance automático |
| 22 | `NebulaFileUpload` ⚙ | Entrada y selección | Nuevo | Zona de arrastre, lista de archivos, progreso, tipos y tamaño máximo |
| 23 | `NebulaForm` ⚙ | Formularios y validación | De allá: ProjectFormView.vue (formulario) | Formulario declarativo: secciones, columnas y reglas definidas por props |
| 24 | `NebulaFormField` | Formularios y validación | Nuevo | Envoltorio de etiqueta, ayuda, error y obligatorio para cualquier control |
| 25 | `NebulaFormSection` | Formularios y validación | Nuevo | Sección con encabezado y 1–3 columnas, sin descripción por defecto |
| 26 | `NebulaFormActions` | Formularios y validación | Nuevo | Barra fija con Guardar, Cancelar y aviso de cambios sin guardar |
| 27 | `NebulaAutosaveIndicator` | Formularios y validación | Nuevo | Estado «guardando / guardado / error» con icono y texto |
| 28 | `NebulaReadonlyField` | Formularios y validación | Nuevo | Valor de solo lectura con etiqueta, para detalles y vistas de consulta |
| 29 | `NebulaTable` ⚙ | Datos y listas | De allá: Tabla de ProjectsView.vue (apps/demo/src/views/) | Tabla genérica: orden, selección, cabecera fija, totales, filas expandibles y vista de tarjetas en móvil |
| 30 | `NebulaPagination` | Datos y listas | De allá: Paginación de ProjectsView.vue | Páginas, tamaño de página y salto directo |
| 31 | `NebulaTableToolbar` | Datos y listas | De allá: Barra de herramientas de ProjectsView.vue | Búsqueda, filtros rápidos, acciones masivas y selector de densidad |
| 32 | `NebulaColumnChooser` | Datos y listas | Nuevo | Mostrar, ocultar y reordenar columnas con persistencia |
| 33 | `NebulaFilterChips` | Datos y listas | De allá: Chips de filtro de ProjectsView.vue | Filtros activos como etiquetas removibles |
| 34 | `NebulaQueryBuilder` ⚙ | Datos y listas | De allá: Constructor de consultas de ProjectsView.vue | Constructor visual de consultas con grupos Y/O anidados |
| 35 | `NebulaList` | Datos y listas | Nuevo | Lista de filas con selección, divisores discretos y estados |
| 36 | `NebulaListItem` | Datos y listas | Nuevo | Fila con avatar, título, subtítulo, meta y acciones |
| 37 | `NebulaDescriptionList` | Datos y listas | Nuevo | Pares etiqueta–valor en una a tres columnas |
| 38 | `NebulaTree` ⚙ | Datos y listas | Nuevo | Árbol expandible con selección, carga diferida y teclado (plan de cuentas) |
| 39 | `NebulaTreeSelect` | Datos y listas | Nuevo | Campo que abre un árbol para elegir un nodo |
| 40 | `NebulaTransfer` | Datos y listas | Nuevo | Dos listas para mover elementos entre «disponibles» y «asignados» |
| 41 | `NebulaEmptyState` | Datos y listas | Nuevo | Ilustración SVG animada, mensaje y acción para listas vacías |
| 42 | `NebulaSortableList` | Datos y listas | Nuevo | Reordenar elementos con arrastre y alternativa por teclado |
| 43 | `NebulaTabs` | Navegación y estructura | Nuevo | Pestañas internas con indicador líquido y paneles |
| 44 | `NebulaBreadcrumb` | Navegación y estructura | Nuevo | Ruta de navegación colapsable en móvil |
| 45 | `NebulaSteps` | Navegación y estructura | Nuevo | Asistente por pasos con estados completado, actual y con error |
| 46 | `NebulaAccordion` | Navegación y estructura | Nuevo | Secciones plegables con apertura elástica |
| 47 | `NebulaSidebar` ⚙ | Navegación y estructura | De allá: AppSidebar + NavNode (apps/demo/src/components/layout/) | Barra lateral con búsqueda, grupos y hasta tres niveles |
| 48 | `NebulaTopbar` | Navegación y estructura | De allá: AppTopbar (apps/demo/src/components/layout/) | Barra superior con migas, búsqueda contextual y acciones |
| 49 | `NebulaTabStrip` ⚙ | Navegación y estructura | De allá: TabStrip (apps/demo/src/components/layout/) | Pestañas de trabajo con grupos ligados a su lista madre |
| 50 | `NebulaAppContainer` ⚙ | Navegación y estructura | De allá: App.vue + carcasa de la demo (antes NWorkspace; contenedor de aplicación) | Contenedor de aplicación: carcasa que une barra lateral, barra superior y pestañas, con espacios propios para el título y para el contenedor de módulos (listas, dashboards), preconfigurado y con versión móvil |
| 51 | `NebulaDropdown` | Navegación y estructura | Nuevo | Botón que abre un menú de vidrio anclado |
| 52 | `NebulaSplitButton` | Navegación y estructura | Nuevo | Acción principal más un menú de alternativas |
| 53 | `NebulaPageHeader` | Navegación y estructura | Nuevo | Título, estado, acciones y migas de una pantalla |
| 54 | `NebulaAnchorNav` | Navegación y estructura | Nuevo | Índice lateral que sigue las secciones de una página larga |
| 55 | `NebulaLink` | Navegación y estructura | Nuevo | Enlace con estilo del sistema, foco visible e indicador externo |
| 56 | `NebulaAlert` | Retroalimentación y estado | Nuevo | Mensaje en línea con tono, icono, texto y acción |
| 57 | `NebulaBanner` | Retroalimentación y estado | Nuevo | Aviso global fijo en la parte superior, descartable |
| 58 | `NebulaResult` | Retroalimentación y estado | Nuevo | Pantallas de resultado: éxito, 403, 404, 500, sin conexión |
| 59 | `NebulaConfirm` | Retroalimentación y estado | Nuevo | Diálogo de confirmación como servicio, con promesa |
| 60 | `NebulaPrompt` | Retroalimentación y estado | Nuevo | Diálogo que pide un dato antes de continuar |
| 61 | `NebulaStatusDot` | Retroalimentación y estado | Nuevo | Punto de estado con texto (en línea, ocupado, desconectado) |
| 62 | `NebulaCounterBadge` | Retroalimentación y estado | Nuevo | Contador sobre un icono, con tope «99+» |
| 63 | `NebulaTag` | Retroalimentación y estado | Nuevo | Etiqueta de categoría sobre los cinco tonos |
| 64 | `NebulaChip` | Retroalimentación y estado | Nuevo | Etiqueta seleccionable o removible |
| 65 | `NebulaSkeletonGroup` | Retroalimentación y estado | Nuevo | Esqueletos prearmados: lista, tarjeta, tabla, formulario |
| 66 | `NebulaProgressRing` | Retroalimentación y estado | Nuevo | Progreso circular con valor central |
| 67 | `NebulaNotificationCenter` | Retroalimentación y estado | Nuevo | Bandeja de notificaciones con leídas y pendientes |
| 68 | `NebulaDrawer` | Superposiciones y flotantes | Nuevo | Panel lateral de vidrio para detalle rápido, izquierda o derecha |
| 69 | `NebulaPopover` | Superposiciones y flotantes | Nuevo | Superficie flotante anclada con contenido libre |
| 70 | `NebulaContextMenu` | Superposiciones y flotantes | Nuevo | Envoltorio declarativo de clic derecho (versión componente de v-ctx) |
| 71 | `NebulaBottomSheet` | Superposiciones y flotantes | Nuevo | Hoja inferior táctil para móvil, con arrastre para cerrar |
| 72 | `NebulaWindowManager` ⚙ | Superposiciones y flotantes | Nuevo | Varias ventanas flotantes con foco, arrastre y redimensionado |
| 73 | `NebulaLightbox` | Superposiciones y flotantes | Nuevo | Vista ampliada de imagen o documento con navegación |
| 74 | `NebulaTour` ⚙ | Superposiciones y flotantes | Nuevo | Guía paso a paso que resalta elementos de la pantalla |
| 75 | `NebulaHotkeysHelp` | Superposiciones y flotantes | Nuevo | Panel con los atajos de teclado disponibles |
| 76 | `NebulaLineChart` | Gráficas | Nuevo | Líneas multiserie y multieje con cursor y tooltip |
| 77 | `NebulaStackedBarChart` | Gráficas | Nuevo | Barras apiladas, absolutas o al 100 % |
| 78 | `NebulaHorizontalBarChart` | Gráficas | Nuevo | Barras horizontales para rankings |
| 79 | `NebulaComboChart` | Gráficas | Nuevo | Barras más línea con eje secundario |
| 80 | `NebulaGaugeChart` | Gráficas | Nuevo | Medidor con umbrales y valor objetivo |
| 81 | `NebulaFunnelChart` | Gráficas | Nuevo | Embudo de conversión por etapas |
| 82 | `NebulaWaterfallChart` | Gráficas | Nuevo | Cascada de aumentos y disminuciones, típica en finanzas |
| 83 | `NebulaHeatmapChart` | Gráficas | Nuevo | Mapa de calor sobre dos categorías |
| 84 | `NebulaTreemapChart` | Gráficas | Nuevo | Rectángulos proporcionales jerárquicos |
| 85 | `NebulaRadarChart` | Gráficas | Nuevo | Comparación multivariable en polígono |
| 86 | `NebulaScatterChart` | Gráficas | Nuevo | Dispersión con tamaño y color por punto |
| 87 | `NebulaBulletChart` | Gráficas | Nuevo | Indicador compacto contra meta y rangos |
| 88 | `NebulaCalendarHeatmap` | Gráficas | Nuevo | Actividad diaria en cuadrícula anual |
| 89 | `NebulaChartLegend` | Gráficas | Nuevo | Leyenda interactiva reutilizable que activa y desactiva series |
| 90 | `NebulaStat` | Indicadores y proceso | Nuevo | Indicador clave con valor, tendencia, comparación y sparkline |
| 91 | `NebulaTimeline` | Indicadores y proceso | Nuevo | Línea de tiempo vertical con nodos por tipo |
| 92 | `NebulaStatusPipeline` | Indicadores y proceso | Nuevo | Etapas de un documento (borrador → aprobado → pagado) con la actual resaltada |
| 93 | `NebulaApprovalTrail` | Indicadores y proceso | Nuevo | Historial de aprobaciones con responsable, fecha y decisión |
| 94 | `NebulaDiffViewer` | Indicadores y proceso | Nuevo | Comparación de valores antes/después, campo por campo |
| 95 | `NebulaActivityFeed` | Indicadores y proceso | Nuevo | Flujo de actividad agrupado por día |
| 96 | `NebulaCommentThread` | Indicadores y proceso | Nuevo | Comentarios con menciones, respuestas y adjuntos |
| 97 | `NebulaDivider` | Layout y utilidades | Nuevo | Separador discreto horizontal o vertical, con etiqueta opcional |
| 98 | `NebulaStack` / `NebulaGrid` | Layout y utilidades | Nuevo | Primitivos de disposición con espaciado desde tokens |
| 99 | `NebulaScrollArea` | Layout y utilidades | Nuevo | Zona desplazable con sombras de desbordamiento y barra discreta |
| 100 | `NebulaKbd` | Layout y utilidades | Nuevo | Representación de atajos de teclado (Ctrl K) |

⚙ = complejidad alta.

## C. Nivel de mayor complejidad (dentro de la épica, no están entre los 100)

| # | Componente (propuesto) | Categoría | Qué hace |
|---|---|---|---|
| 101 | `NebulaGanttChart` | Planeación | Diagrama de Gantt con dependencias y arrastre |
| 102 | `NebulaResourceScheduler` | Planeación | Agenda de recursos por día o semana |
| 103 | `NebulaOrgChart` | Planeación | Organigrama jerárquico |
| 104 | `NebulaRichTextEditor` | Edición | Editor de texto enriquecido |
| 105 | `NebulaFlowEditor` | Edición | Editor visual de flujos |
| 106 | `NebulaVirtualTable` | Datos | Tabla virtualizada para miles de filas |
| 107 | `NebulaPivotTable` | Datos | Tabla dinámica |
| 108 | `NebulaWidgetBoard` | Paneles | Tablero de widgets en modo de edición (ADR 0017) |
| 109 | `NebulaCommandPalette` | Navegación | Paleta de comandos de navegación y acciones (ADR 0018) |
| 110 | `NebulaEditableLineGrid` | Datos | Rejilla de renglones editable (líneas de factura u orden) |

## D. Contenedor de aplicación (equivale a la fila 50)

`NebulaAppContainer`: contenedor con espacios exclusivos para la barra lateral, las pestañas, el título y el contenedor de módulos donde se renderizan listas, dashboards y el resto de la aplicación, preconfigurado para que todo quede conectado con solo juntar componentes de Vue. Candidato a ser la fila 50 (`NebulaAppContainer`) con otro nombre.

## G. Añadidos por la segunda ronda (Q-028)

| # | Componente (propuesto) | Categoría | Qué hace |
|---|---|---|---|
| 111 | `NebulaPrintView` | Documentos | Vista de impresión: aplica una hoja de estilo de impresión y llama a imprimir del navegador |
| 112 | `NebulaDocumentViewer` | Documentos | Visor de documentos (por ejemplo PDF) con navegación de páginas |

`NebulaLightbox` (fila 73) queda para imágenes; impresión y documento son componentes propios, como indicó el solicitante («habría un componente para cada uno»).

## E. Se queda en la demo (no se convierte en componente)

- `UserAvatar` y `UserAvatarStack` (adaptadores de datos ficticios), `views/*`, `data/mock.ts`, `stores/workspace.ts` (la parte específica de la demo) y `utils/appMenu.ts`.

## F. Trabajo transversal que acompaña a los componentes (no son componentes)

- Checklist obligatorio de validación derivado de `DESIGN.md` (DEC-035), para que el solicitante lo apruebe.
- Mínimo táctil 24×24 px CSS (WCAG 2.2, 2.5.8 AA) como requisito obligatorio (DEC-057).
- Guías y manuales públicos en este repositorio (DEC-036).
- Densidad compacta, textos traducibles, cifras tabulares, matriz completa de capturas en todos los componentes, auditoría WCAG 2.2 AA, presupuesto de rendimiento.
- Formatos regionales extensibles por JSON (DEC-038).
- Impresión y documento como componentes propios (`NebulaPrintView`, `NebulaDocumentViewer`).
- Cuatro tonos de estado con sub-estados (DEC-012 y DEC-054); el asistente elabora el catálogo y el solicitante lo aprueba.
