# @miguelalrendon/ui

Componentes Vue 3 del sistema de diseño Nébula: neumorfismo en lo interactivo, vidrio en lo flotante y movimiento orgánico.
Requiere `@miguelalrendon/tokens` (estilos globales) y `vue` ≥ 3.5.

## Instalación

Los paquetes se publican en GitHub Packages, no en npm público. Antes de instalar, configurar el registro del scope y un token de lectura en el `.npmrc` del proyecto (o del usuario):

```ini
@miguelalrendon:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GITHUB_PACKAGES_TOKEN}
```

`GITHUB_PACKAGES_TOKEN` es un token personal clásico con el permiso `read:packages` (GitHub, Settings, Developer settings, Personal access tokens, Tokens (classic), Generate new token). Se define como variable de entorno; no se escribe el valor en el repositorio. En CI de GitHub se puede usar `GITHUB_TOKEN` con `packages: read`.

```bash
npm install @miguelalrendon/ui @miguelalrendon/tokens vue
```

Licencia MIT. Las piezas con bibliotecas pesadas se importan por subruta y se cargan de forma diferida: `@miguelalrendon/ui/gantt-chart`, `/resource-scheduler`, `/org-chart`, `/rich-text-editor`, `/flow-editor`, `/document-viewer`, `/nebula-virtual-table`, `/nebula-pivot-table`, `/nebula-editable-line-grid`, `/nebula-widget-board` y `/nebula-command-palette`.

Guías: [primeros pasos](https://github.com/MiguelALRendon/nebula-frontend-framework/blob/main/docs/human-explanations/primeros-pasos-con-nebula.md), [usar la librería en una aplicación](https://github.com/MiguelALRendon/nebula-frontend-framework/blob/main/docs/to-skills/use-nebula-in-an-app.md), [armar un componente](https://github.com/MiguelALRendon/nebula-frontend-framework/blob/main/docs/to-skills/armar-un-componente.md), [tema y movimiento](https://github.com/MiguelALRendon/nebula-frontend-framework/blob/main/docs/to-skills/customize-theme-and-motion.md) y [publicar con Changesets](https://github.com/MiguelALRendon/nebula-frontend-framework/blob/main/docs/to-skills/publicar-con-changesets.md).

## Uso

```ts
// main.ts
import { createApp } from 'vue'
import { NebulaUI } from '@miguelalrendon/ui'
import '@miguelalrendon/tokens'          // tokens + estilos base
import '@miguelalrendon/ui/style.css'    // estilos de los componentes
import App from './App.vue'

createApp(App).use(NebulaUI, { theme: { storageKey: 'mi-app' } }).mount('#app')
```

```vue
<!-- App.vue: una sola vez en la raíz (menús, notificaciones, tooltips, fondo ambiental) -->
<NebulaProvider>
  <NebulaButton icon="plus" @click="notify('success', 'Listo', 'Se guardó')">Guardar</NebulaButton>
</NebulaProvider>
```

## Contenido
| Grupo | Exportaciones |
|---|---|
| Acciones | `NebulaButton` (círculo / cápsula / icono+texto × filled / bordered), `NebulaFloatingBar` |
| Formulario | `NebulaField`, `NebulaSelect`, `NebulaDatePicker`, `NebulaObjectPicker`, `NebulaSwitch`, `NebulaCheckbox`, `NebulaSegmented` |
| Entrada y selección | `NebulaRadio`, `NebulaRadioGroup`, `NebulaCheckboxGroup`, `NebulaSlider`, `NebulaRangeSlider`, `NebulaNumberInput`, `NebulaCurrencyInput`, `NebulaPercentInput`, `NebulaMaskedInput`, `NebulaPasswordInput`, `NebulaSearchInput`, `NebulaTextarea`, `NebulaTimePicker`, `NebulaDateTimePicker`, `NebulaDateRangePicker`, `NebulaMonthPicker`, `NebulaCombobox`, `NebulaMultiSelect`, `NebulaTagInput`, `NebulaCascader`, `NebulaRating`, `NebulaOtpInput`, `NebulaFileUpload` |
| Formularios declarativos | `NebulaForm`, `NebulaFormSection`, `NebulaFormField`, `NebulaReadonlyField`, `NebulaFormActions`, `NebulaAutosaveIndicator` |
| Listas y árboles | `NebulaList`, `NebulaListItem`, `NebulaDescriptionList`, `NebulaTree`, `NebulaTreeSelect`, `NebulaTransfer`, `NebulaSortableList`, `NebulaEmptyState` |
| Carcasa | `NebulaSidebar` (grupos, búsqueda, tres niveles y modo contraído), `NebulaTopbar` (migas, búsqueda contextual y acciones), `NebulaTabStrip` (pestañas de trabajo con grupos de detalle), `NebulaAppContainer` (une las tres, con versión móvil) |
| Navegación y menús | `NebulaTabs` (indicador líquido y paneles), `NebulaBreadcrumb` (se colapsa en móvil), `NebulaSteps`, `NebulaAccordion`, `NebulaDropdown`, `NebulaSplitButton`, `NebulaLink`, `NebulaPageHeader` (título, estado, acciones y migas), `NebulaAnchorNav` (índice que sigue las secciones) |
| Tablas | `NebulaTable` (orden, selección, acciones, totales, filas expandibles y tarjetas en móvil), `NebulaPagination`, `NebulaTableToolbar`, `NebulaColumnChooser`, `NebulaFilterChips`, `NebulaQueryBuilder` |
| Superficies | `NebulaCard` (1–3 columnas), `NebulaDialog` y `NebulaFloatingWindow` (escalan desde el clic; la segunda es arrastrable y redimensionable) |
| Panel, superficie y menú | `NebulaDrawer` (panel lateral a izquierda o derecha), `NebulaPopover` (superficie anclada que se voltea si no cabe) y `NebulaContextMenu` (versión como componente de `v-ctx`) |
| Hoja, visor y atajos | `NebulaBottomSheet` (hoja inferior en teléfono, panel centrado en pantallas mayores), `NebulaLightbox` (imágenes ampliadas con navegación) y `NebulaHotkeysHelp` (atajos registrados con `registerHotkey`) |
| Ventanas y recorrido | `NebulaWindowManager` (varias ventanas flotantes que se mueven y redimensionan) y `NebulaTour` (guía paso a paso que resalta elementos) |
| Retroalimentación | `NebulaAlert`, `NebulaBanner`, `NebulaResult` (éxito, 403, 404, 500 y sin conexión), `NebulaConfirm` y `NebulaPrompt` (incluidos en `NebulaProvider`), `NebulaStatusDot`, `NebulaCounterBadge`, `NebulaTag`, `NebulaChip`, `NebulaSkeletonGroup`, `NebulaProgressRing`, `NebulaNotificationCenter` |
| Indicadores | `NebulaBadge` (cuatro tonos o un `status` del catálogo), `NebulaProgress`, `NebulaAvatar`, `NebulaAvatarStack`, `NebulaSkeleton`, `NebulaLoader` (isotipo), `NebulaIcon` |
| Flotantes | `NebulaGlassMenu`, `NebulaToastHost`, `NebulaTooltipHost` (incluidos en `NebulaProvider`) |
| Gráficas | `NebulaAreaChart`, `NebulaBarChart`, `NebulaDonutChart`, `NebulaSparkline`, `NebulaLineChart`, `NebulaStackedBarChart`, `NebulaHorizontalBarChart`, `NebulaComboChart`, `NebulaGaugeChart`, `NebulaFunnelChart`, `NebulaWaterfallChart`, `NebulaBulletChart`, `NebulaHeatmapChart`, `NebulaTreemapChart`, `NebulaRadarChart`, `NebulaScatterChart`, `NebulaCalendarHeatmap`, `NebulaChartLegend` |
| Indicadores y proceso | `NebulaStat` (indicador clave), `NebulaTimeline`, `NebulaStatusPipeline`, `NebulaApprovalTrail`, `NebulaDiffViewer`, `NebulaActivityFeed` y `NebulaCommentThread` |
| Servicios | `notify`, `pushNotification`, `confirm`, `prompt`, `openMenu`, `theme`, `toggleTheme`, `initTheme`, `registerIcons`, `useMedia` |
| Directivas | `v-tooltip="'texto'"`, `v-ctx="() => ({ title, items })"` (clic derecho) |

## Capas
Ventanas, menús, desplegables, selectores y paneles comparten un servicio de capas (ADR 0026): cada superposición queda por encima de las abiertas antes y Escape cierra solo la superior. Los avisos, los tooltips y las barras usan tokens fijos. `registerHotkey` y `listHotkeys` declaran los atajos de una aplicación; no los enlazan al teclado.

## Iconos
Registro basado en Lucide (trazo 2.5). Se amplía con `registerIcons({ nombre: Componente })`; `NebulaIcon` acepta cualquier nombre registrado.

## Tema
`theme.mode` (`'light' | 'dark'`), `theme.hue` (color principal), `theme.motion` (`'system' | 'full' | 'reduce'`) son reactivos y se persisten con `storageKey`.

## Desarrollo
```bash
npm run build -w @miguelalrendon/ui   # dist/nebula-ui.js, dist/style.css, dist/**/*.d.ts
```

## Documentación

Referencia completa de componentes, servicios y tokens en `docs/catalog/` (`ui-components.md`, `ui-services-directives.md`, `design-tokens.md`) y guías en `docs/to-skills/` del repositorio.

## Gráficas

Las gráficas `Nebula*` son SVG propios, con color por serie y por punto (`color` o `pointColors`; sin color cicla variables de `@miguelalrendon/tokens` y `seriesColor(índice)` da el mismo color a quien lo necesite), cifras tabulares y formato regional (`region`). Cada una lleva una tabla de datos oculta para lector de pantalla, una sola parada de tabulación con flechas, `Home` y `End`, y un `ariaLabel` obligatorio. Los colores que pasa la aplicación son su responsabilidad: deben tener 3:1 contra el fondo.

| Componente | Props principales | Eventos |
|---|---|---|
| `NebulaLineChart` | `categories`, `series` (`{ id, label, values, color?, axis?, pointColors? }[]`), `hiddenIds`, `ariaLabel`, `region` | `cursor(índice)`; slot `tooltip` |
| `NebulaStackedBarChart` | `categories`, `series`, `mode` (`absolute`, `percent`), `hiddenIds`, `dataToggle`, `ariaLabel` | `select({ seriesId, index })`; slot `tooltip` |
| `NebulaHorizontalBarChart` | `items` (`{ id, label, value, color? }[]`), `sort` (`none`, `asc`, `desc`), `ariaLabel` | `select(id)` |
| `NebulaComboChart` | `categories`, `bars`, `line` (eje secundario), `hiddenIds`, `ariaLabel` | `cursor(índice)`; slot `tooltip` |
| `NebulaGaugeChart` | `value`, `min`, `max`, `target`, `thresholds` (`{ upTo, label, color?, status? }[]`), `ariaLabel` | slot `center` |
| `NebulaFunnelChart` | `stages` (`{ id, label, value, color? }[]`), `ariaLabel` | `select(id)` |
| `NebulaWaterfallChart` | `steps` (`{ id, label, value, kind?, color? }[]`), `ariaLabel` | `select(id)` |
| `NebulaBulletChart` | `value`, `target`, `ranges` (como los umbrales del medidor), `label` | - |
| `NebulaHeatmapChart` | `rows`, `cols`, `values` (`(number \| null)[][]`), `cellColors`, `ariaLabel`, `region` | `select({ row, col })`; slot `tooltip` |
| `NebulaTreemapChart` | `nodes` (`{ id, label, value, children?, color? }[]`), `ariaLabel`, `region` | `select(id)`; slot `tooltip` |
| `NebulaRadarChart` | `axes` (al menos 3), `series`, `max`, `hiddenIds`, `ariaLabel`, `region` | `select({ seriesId, axis })`; slot `tooltip` |
| `NebulaScatterChart` | `points` (`{ id, x, y, size?, color?, label? }[]`), `ariaLabel`, `region` | `select(id)`; slot `tooltip` |
| `NebulaCalendarHeatmap` | `year`, `days` (`{ date: 'AAAA-MM-DD', value, color? }[]`), `ariaLabel`, `region` | `select(fecha)`; slot `tooltip` |
| `NebulaChartLegend` | `items` (`{ id, label, color? }[]`), `v-model` (ids activos), `orientation`, `minActive`, `ariaLabel` | `update:modelValue`; slot `item` |
| `NebulaStat` | `label`, `value`, `unit`, `trend`, `tone`, `comparison` (`{ value, label }`), `series`, `format`, `region` | slots `icon` y `footer` |
| `NebulaTimeline` | `items` (`{ id, type, title, description?, at, icon?, tone?, substate?, stateLabel? }[]`), `region` | slot `item` |
| `NebulaStatusPipeline` | `stages` (`{ id, label, state?, stateLabel?, tone?, icon? }[]`), `current` | slot `stage` |
| `NebulaApprovalTrail` | `entries` (`{ id, approver, at, decision, decisionLabel?, tone?, icon?, note? }[]`), `region` | - |
| `NebulaDiffViewer` | `fields` (`{ key, label, before?, after?, kind? }[]`), `onlyChanges`, `region` | - |
| `NebulaActivityFeed` | `events` (`{ id, at, actor?, text, icon? }[]`), `region` | slot `event` |
| `NebulaCommentThread` | `comments`, `attachments`, `pendingAttachments`, `mentions`, `mentionOptions`, `v-model`, `v-model:replyDraft`, `v-model:replyingTo`, `maxLength`, `region` | `submit`, `reply`, `attach`, `remove-attachment`, `retry-attachment`, `cancel-attachment`, `mention-query` |

El mapa de calor y el calendario toman su intensidad de `rampColor(t)` (de 0 a 1); una celda con `color` propio la sustituye. El calendario empieza la semana según la región (`useRegion(region).firstDayOfWeek`), ignora las fechas inválidas o de otro año y mantiene celdas de 24 px con desplazamiento horizontal. En el árbol de áreas, los rectángulos diminutos conservan su proporción; se eligen igual desde la tabla de datos oculta.

La leyenda se une a una gráfica de series con `hiddenIds`:

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { NebulaChartLegend, NebulaLineChart } from '@miguelalrendon/ui'

const active = ref(['ventas', 'costos'])
const hidden = computed(() => series.filter((item) => !active.value.includes(item.id)).map((item) => item.id))
</script>

<template>
  <NebulaChartLegend v-model="active" :items="series" />
  <NebulaLineChart :categories="months" :series="series" :hiddenIds="hidden" ariaLabel="Ventas y costos" />
</template>
```

`NebulaCommentThread` no guarda nada: la aplicación recibe los eventos, persiste comentarios y archivos y limpia los borradores. Un segundo envío del mismo texto se ignora hasta que el borrador cambia (edición o `v-model` de la aplicación), así que un doble clic no duplica el comentario; Ctrl+Enter envía y `maxLength` limita el largo con contador.

```vue
<NebulaCommentThread
  v-model="draft"
  :comments="comments"
  :pending-attachments="pending"
  :mentions="people"
  :mention-options="options"
  @mention-query="search"
  @submit="(text, attachmentIds) => save(text, attachmentIds)"
  @attach="upload"
/>
```

Los umbrales del medidor y los rangos de la bala toman su tono, icono y texto del sub-estado indicado en `status`; un `color` propio los sustituye.

## Disposición, impresión y documento

`NebulaDivider`, `NebulaStack`, `NebulaGrid` (el `gap` es el índice 1 a 9 de `--sp-N`), `NebulaScrollArea` (con `label`) y `NebulaKbd` ordenan el contenido con tokens. `NebulaPrintView` imprime su contenido: fuerza el tema claro mientras dura y oculta el resto de la página con `@media print`; imprimir desde el menú del navegador, sin el botón del componente, no aísla el contenido.

`NebulaDocumentViewer` muestra PDF con navegación de páginas y vive en una subruta para que `pdfjs-dist` solo se cargue (de forma diferida) al usarlo. La aplicación aporta el worker:

```ts
import workerSrc from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import { NebulaDocumentViewer, configurePdfViewer } from '@miguelalrendon/ui/document-viewer'

configurePdfViewer({ workerSrc })
```

## Planeación

`NebulaGanttChart` muestra tareas con dependencias en una escala de día, semana o mes (`frappe-gantt`, cargada de forma diferida; subruta `@miguelalrendon/ui/gantt-chart`). Mover, redimensionar y crear o quitar dependencias se pide con eventos y el padre decide: el componente no modifica `tasks`.

`NebulaResourceScheduler` (subruta `@miguelalrendon/ui/resource-scheduler`) muestra una agenda de recursos por día o semana con ranuras de 30 minutos y `NebulaOrgChart` (`@miguelalrendon/ui/org-chart`) un organigrama jerárquico con árbol accesible, foto opcional por el slot `node` y expandir y contraer; ambos son HTML y CSS con roles ARIA y no modifican sus datos.

```vue
<NebulaResourceScheduler v-model:view="view" v-model:date="date" :resources="rooms" :events="bookings" @event-select="open" />
<NebulaOrgChart :nodes="people" @node-select="open" />
```

```vue
<NebulaGanttChart :tasks="tasks" v-model:view-mode="view" @task-change="move" @dependency-add="link" @dependency-remove="unlink" />
```

`NebulaRichTextEditor` (subruta `@miguelalrendon/ui/rich-text-editor`, Tiptap cargado de forma diferida) edita texto con negrita, cursiva, subrayado, encabezados 2 y 3, listas, enlace, deshacer y rehacer; su `v-model` es HTML saneado y los enlaces solo admiten `http`, `https` y `mailto`. `NebulaFlowEditor` (subruta `@miguelalrendon/ui/flow-editor`, Vue Flow cargado de forma diferida) edita un flujo de nodos y conexiones con `v-model="{ nodes, edges }"`, zoom, ajustar vista, teclado y una alternativa sin arrastrar; rechaza aristas duplicadas, a sí mismo o a nodos inexistentes.

```vue
<NebulaRichTextEditor v-model="note" label="Acta" />
<NebulaFlowEditor v-model="flow" label="Flujo de aprobación" />
```

## Tablas de gran volumen

`NebulaVirtualTable` muestra miles de filas con una ventana virtualizada (a lo sumo `height / alto de fila + 2 * overscan` filas en el DOM), `NebulaPivotTable` resume los datos por filas y columnas con suma, conteo, promedio, mínimo o máximo y totales, y `NebulaEditableLineGrid` captura renglones (por ejemplo, de una factura) con validación por celda, subtotal calculado y total. `NebulaEditableLineGrid` admite `maxRows` (500 por defecto) como tope defensivo y emite `error('too-many-rows')` al superarlo. Cada una tiene su subruta (`@miguelalrendon/ui/nebula-virtual-table`, `@miguelalrendon/ui/nebula-pivot-table` y `@miguelalrendon/ui/nebula-editable-line-grid`) además de la raíz.

```vue
<NebulaVirtualTable :columns="columns" :rows="movements" row-key="id" aria-label="Movimientos" />
<NebulaPivotTable :rows="sales" :row-fields="['sector']" :col-fields="['month']" value-field="amount" aggregate="avg" />
<NebulaEditableLineGrid v-model="lines" row-key="id" :columns="lineColumns" :new-row="newLine" />
```

## Tablero de widgets y paleta de comandos

`NebulaWidgetBoard` es un panel de widgets en una rejilla de 12 columnas que solo se reorganiza en un modo de edición explícito (arrastre con ajuste a rejilla, teclado, botones de un solo puntero, guardar o cancelar). `NebulaCommandPalette` abre con `Ctrl+K` (o `Cmd+K`) y busca únicamente módulos y acciones, nunca registros. Cada una tiene su subruta (`@miguelalrendon/ui/nebula-widget-board` y `@miguelalrendon/ui/nebula-command-palette`) además de la raíz. `NebulaEditableLineGrid` expone además `v-model:valid` para saber si hay celdas inválidas.

```vue
<NebulaWidgetBoard v-model="widgets" v-model:editing="editing" @commit="save"><template #widget-sales>...</template></NebulaWidgetBoard>
<NebulaCommandPalette v-model:open="open" :modules="nav" :actions="actions" @select="onSelect" />
```

Al añadir una entrada a la librería se declara en `packages/ui/lib-entries.ts`, se crea `src/entries/<clave>.ts` y se añade `exports["./<clave>"]` al `package.json`; `tests/entries.test.ts` valida las tres cosas.

## Limitaciones conocidas
- Los textos internos usan el diccionario inyectable (español por defecto, inglés incluido; el japonés lo aporta la aplicación con `extendDictionary('ja', …)`, y lo que falte cae a inglés y luego a español), salvo textos fijos en español en `NebulaToastHost`, `NebulaFloatingBar`, `NebulaGlassMenu`, `NebulaLoader`, `NebulaAreaChart`, `NebulaBarChart` y `NebulaDonutChart`.
- Falta la auditoría formal de accesibilidad. La automática con axe (`e2e/*.a11y.spec.ts`) cubre los componentes `Nebula*`, no el resto.
- La cobertura y la mutación por componente están en `docs/catalog/baseline-calidad.md`.
