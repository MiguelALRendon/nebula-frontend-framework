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
| Entrada y selección | `NebulaRadio`, `NebulaRadioGroup`, `NebulaCheckboxGroup`, `NebulaSlider`, `NebulaRangeSlider`, `NebulaNumberInput`, `NebulaCurrencyInput`, `NebulaPercentInput`, `NebulaMaskedInput`, `NebulaPasswordInput`, `NebulaSearchInput`, `NebulaTextarea`, `NebulaTimePicker`, `NebulaDateTimePicker`, `NebulaDateRangePicker`, `NebulaMonthPicker` |
| Tablas | `NebulaTable` (orden, selección, acciones, totales, filas expandibles y tarjetas en móvil), `NebulaPagination`, `NebulaTableToolbar`, `NebulaColumnChooser`, `NebulaFilterChips`, `NebulaQueryBuilder` |
| Superficies | `NCard` (1–3 columnas), `NebulaDialog` y `NebulaFloatingWindow` (escalan desde el clic; la segunda es arrastrable y redimensionable) |
| Indicadores | `NBadge`, `NProgress`, `NAvatar`, `NAvatarStack`, `NSkeleton`, `NLoader` (isotipo), `NIcon` |
| Flotantes | `GlassMenu`, `ToastHost`, `TooltipHost` (incluidos en `NebulaProvider`) |
| Gráficas | `AreaChart`, `BarChart`, `DonutChart`, `Sparkline` |
| Servicios | `notify`, `openMenu`, `theme`, `toggleTheme`, `initTheme`, `registerIcons`, `useMedia` |
| Directivas | `v-tooltip="'texto'"`, `v-ctx="() => ({ title, items })"` (clic derecho) |

## Capas de los selectores
Los selectores de hora, fecha y periodo comparten una capa provisional (`utils/popoverLayer.ts`, token `--z-popover`). HITO-013 la integra al servicio de capas (ADR 0026).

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

## Limitaciones conocidas (v0.1)
- Textos internos en español (etiquetas de `NDatePicker`, `NObjectPicker`, `ToastHost`); falta i18n.
- Cobertura de pruebas parcial (12 pruebas, línea base en `docs/catalog/quality-pipeline.md`) y sin auditoría formal de accesibilidad.
- No incluye aún tabla/lista genérica, constructor de consultas, formulario declarativo ni la carcasa (sidebar/pestañas); viven en `apps/demo` como referencia.
