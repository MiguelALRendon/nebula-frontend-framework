# @nebula/ui

Componentes Vue 3 del sistema de diseño Nébula: neumorfismo en lo interactivo, vidrio en lo flotante y movimiento orgánico.
Requiere `@nebula/tokens` (estilos globales) y `vue` ≥ 3.5.

## Uso

```ts
// main.ts
import { createApp } from 'vue'
import { NebulaUI } from '@nebula/ui'
import '@nebula/tokens'          // tokens + estilos base
import '@nebula/ui/style.css'    // estilos de los componentes
import App from './App.vue'

createApp(App).use(NebulaUI, { theme: { storageKey: 'mi-app' } }).mount('#app')
```

```vue
<!-- App.vue: una sola vez en la raíz (menús, notificaciones, tooltips, fondo ambiental) -->
<NebulaProvider>
  <NButton icon="plus" @click="notify('success', 'Listo', 'Se guardó')">Guardar</NButton>
</NebulaProvider>
```

## Contenido
| Grupo | Exportaciones |
|---|---|
| Acciones | `NButton` (círculo / cápsula / icono+texto × filled / bordered), `FloatingBar` |
| Formulario | `NField`, `NSelect`, `NDatePicker`, `NObjectPicker`, `NSwitch`, `NCheckbox`, `NSegmented` |
| Entrada y selección | `NebulaRadio`, `NebulaRadioGroup`, `NebulaCheckboxGroup`, `NebulaSlider`, `NebulaRangeSlider`, `NebulaNumberInput`, `NebulaCurrencyInput`, `NebulaPercentInput`, `NebulaMaskedInput`, `NebulaPasswordInput`, `NebulaSearchInput`, `NebulaTextarea`, `NebulaTimePicker`, `NebulaDateTimePicker`, `NebulaDateRangePicker`, `NebulaMonthPicker`, `NebulaCombobox`, `NebulaMultiSelect`, `NebulaTagInput`, `NebulaCascader`, `NebulaRating`, `NebulaOtpInput`, `NebulaFileUpload` |
| Formularios declarativos | `NebulaForm`, `NebulaFormSection`, `NebulaFormField`, `NebulaReadonlyField`, `NebulaFormActions`, `NebulaAutosaveIndicator` |
| Listas y árboles | `NebulaList`, `NebulaListItem`, `NebulaDescriptionList`, `NebulaTree`, `NebulaTreeSelect`, `NebulaTransfer`, `NebulaSortableList`, `NebulaEmptyState` |
| Carcasa | `NebulaSidebar` (grupos, búsqueda, tres niveles y modo contraído), `NebulaTopbar` (migas, búsqueda contextual y acciones), `NebulaTabStrip` (pestañas de trabajo con grupos de detalle), `NebulaAppContainer` (une las tres, con versión móvil) |
| Navegación y menús | `NebulaTabs` (indicador líquido y paneles), `NebulaBreadcrumb` (se colapsa en móvil), `NebulaSteps`, `NebulaAccordion`, `NebulaDropdown`, `NebulaSplitButton`, `NebulaLink`, `NebulaPageHeader` (título, estado, acciones y migas), `NebulaAnchorNav` (índice que sigue las secciones) |
| Tablas | `NebulaTable` (orden, selección, acciones, totales, filas expandibles y tarjetas en móvil), `NebulaPagination`, `NebulaTableToolbar`, `NebulaColumnChooser`, `NebulaFilterChips`, `NebulaQueryBuilder` |
| Superficies | `NCard` (1–3 columnas), `NebulaDialog` y `NebulaFloatingWindow` (escalan desde el clic; la segunda es arrastrable y redimensionable) |
| Panel, superficie y menú | `NebulaDrawer` (panel lateral a izquierda o derecha), `NebulaPopover` (superficie anclada que se voltea si no cabe) y `NebulaContextMenu` (versión como componente de `v-ctx`) |
| Hoja, visor y atajos | `NebulaBottomSheet` (hoja inferior en teléfono, panel centrado en pantallas mayores), `NebulaLightbox` (imágenes ampliadas con navegación) y `NebulaHotkeysHelp` (atajos registrados con `registerHotkey`) |
| Ventanas y recorrido | `NebulaWindowManager` (varias ventanas flotantes que se mueven y redimensionan) y `NebulaTour` (guía paso a paso que resalta elementos) |
| Retroalimentación | `NebulaAlert`, `NebulaBanner`, `NebulaResult` (éxito, 403, 404, 500 y sin conexión), `NebulaConfirm` y `NebulaPrompt` (incluidos en `NebulaProvider`), `NebulaStatusDot`, `NebulaCounterBadge`, `NebulaTag`, `NebulaChip`, `NebulaSkeletonGroup`, `NebulaProgressRing`, `NebulaNotificationCenter` |
| Indicadores | `NBadge`, `NProgress`, `NAvatar`, `NAvatarStack`, `NSkeleton`, `NLoader` (isotipo), `NIcon` |
| Flotantes | `GlassMenu`, `ToastHost`, `TooltipHost` (incluidos en `NebulaProvider`) |
| Gráficas | `AreaChart`, `BarChart`, `DonutChart`, `Sparkline` |
| Servicios | `notify`, `pushNotification`, `confirm`, `prompt`, `openMenu`, `theme`, `toggleTheme`, `initTheme`, `registerIcons`, `useMedia` |
| Directivas | `v-tooltip="'texto'"`, `v-ctx="() => ({ title, items })"` (clic derecho) |

## Capas
Ventanas, menús, desplegables, selectores y paneles comparten un servicio de capas (ADR 0026): cada superposición queda por encima de las abiertas antes y Escape cierra solo la superior. Los avisos, los tooltips y las barras usan tokens fijos. `registerHotkey` y `listHotkeys` declaran los atajos de una aplicación; no los enlazan al teclado.

## Iconos
Registro basado en Lucide (trazo 2.5). Se amplía con `registerIcons({ nombre: Componente })`; `NIcon` acepta cualquier nombre registrado.

## Tema
`theme.mode` (`'light' | 'dark'`), `theme.hue` (color principal), `theme.motion` (`'system' | 'full' | 'reduce'`) son reactivos y se persisten con `storageKey`.

## Desarrollo
```bash
npm run build -w @nebula/ui   # dist/nebula-ui.js, dist/style.css, dist/**/*.d.ts
```

## Documentación

Referencia completa de componentes, servicios y tokens en `docs/catalog/` (`ui-components.md`, `ui-services-directives.md`, `design-tokens.md`) y guías en `docs/to-skills/` del repositorio.

## Limitaciones conocidas
- Los textos internos usan el diccionario inyectable (español por defecto, inglés incluido), salvo textos fijos en español en `ToastHost`, `FloatingBar`, `GlassMenu`, `NProgress`, `NLoader`, `AreaChart`, `BarChart` y `DonutChart`.
- Falta la auditoría formal de accesibilidad. La automática con axe (`e2e/*.a11y.spec.ts`) cubre los componentes `Nebula*` (salvo `NebulaProvider`), `NButton` y `NField`, no el resto.
- La cobertura y la mutación por componente están en `docs/catalog/baseline-calidad.md`.
