---
'@nebulafrw/ui': patch
---

Gráficas nuevas `NebulaLineChart`, `NebulaStackedBarChart`, `NebulaHorizontalBarChart`, `NebulaComboChart`, `NebulaGaugeChart`, `NebulaFunnelChart`, `NebulaWaterfallChart`, `NebulaBulletChart`, `NebulaHeatmapChart`, `NebulaTreemapChart`, `NebulaRadarChart`, `NebulaScatterChart`, `NebulaCalendarHeatmap` y `NebulaChartLegend`, con tipos `ChartNode`, `ChartPoint`, `ChartDay`, `ChartLegendItem`, `ChartCellSelection`, `RadarSelection`, `ChartSeries`, `ChartItem`, `ChartStep`, `ChartThreshold`, `ChartSelection`, `ChartTooltipItem`, `ChartAxis`, `StackMode` y `StepKind`, y las utilidades `seriesColor` y `rampColor`.

Cada serie, punto, etapa, paso o rango acepta su color; sin color se cicla la paleta `CHART_COLORS`, hecha de variables existentes. Los umbrales del medidor y los rangos de la bala toman tono, icono y texto de un sub-estado (`status`). Cada gráfica lleva una tabla de datos oculta para lector de pantalla y teclado completo con una sola parada de tabulación.

`NebulaStackedBarChart` y `NebulaWaterfallChart` aceptan `dataToggle`, que añade el botón «Ver datos» y una tabla visible desde la que también se elige. Los valores con módulo mayor que 1e15 se ignoran con un aviso en consola y el treemap recorta la jerarquía a 12 niveles.

El mapa de calor y el calendario toman la intensidad de `rampColor`; el calendario empieza la semana según la región. `NebulaChartLegend` se une con `v-model` a la prop `hiddenIds` de las gráficas de series.
