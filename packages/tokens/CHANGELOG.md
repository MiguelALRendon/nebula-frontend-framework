# @miguelalrendon/tokens

## 0.1.1

### Patch Changes

- 49cb2f5: `NavItem` admite `expanded` y `expandOnSelect`, y `NebulaTable` admite `compactSort`. El buscador de `NebulaTopbar` se estrecha antes de saltar de fila, `NebulaFormField` marca lo obligatorio con el color de error y `ToastHost` declara su región. `base.css` ya no oculta el desbordamiento de `body`.
- 49cb2f5: `NebulaTopbar` recorre los resultados de búsqueda con las flechas. Dentro de `NebulaAppContainer`, `NebulaFormActions` ocupa solo el área de contenido y varias barras se apilan sin taparse. `FloatingBar` usa todo el ancho disponible en pantallas estrechas. Los textos largos sin espacios ya no desbordan los avisos, las etiquetas ni las cabeceras de página. Se exportan `openShellTab` y `closeShellTab` con el tipo `TabsState`.
- d563326: Componentes nuevos `NebulaDrawer`, `NebulaPopover`, `NebulaContextMenu`, `NebulaBottomSheet`, `NebulaLightbox` (tipo `LightboxImage`), `NebulaHotkeysHelp`, `NebulaWindowManager` (tipo `WindowSpec`) y `NebulaTour` (tipo `TourStep`).

  Las superficies ancladas de `NebulaPopover` dejan con el borde de la ventana el mismo margen que los menús.

  Servicio de capas (ADR 0026): cada ventana, menú, desplegable, selector y panel queda por encima de los abiertos antes y Escape cierra solo el superior. Registro de atajos `registerHotkey` y `listHotkeys` (tipo `Hotkey`) y cola de diálogos inyectable con `createDialogsStore` y `NEBULA_DIALOGS`.

  Tokens nuevos `--z-sticky`, `--z-layer-base` y `--z-pinned`. Los avisos y los tooltips suben de valor para quedar sobre cualquier capa. Se borran `--z-panel`, `--z-drawer` y `--z-popover`, sin consumidor y nunca publicados.

  `NebulaWindowManager` y `NebulaFloatingWindow` suman en la cabecera un menú para mover (izquierda, centro, derecha) y cambiar el tamaño (pequeño, mediano, grande) sin arrastrar. El anfitrión de `NebulaWindowManager` deja de ocupar una capa y descarta los `id` repetidos con aviso.

  Un clic en el velo cierra solo la capa de arriba; el foco vuelve al origen al cerrar una capa con otra encima o al cambiar una por otra; `NebulaPopover` con ancla recibe el foco, marca el ancla y lee `dismissible` en vivo; `NebulaTour`, `NebulaLightbox`, `NebulaContextMenu`, `NebulaBottomSheet` y `NebulaHotkeysHelp` corrigen sus casos límite. Los controles ocultos con `display: none` ya no cuentan como paradas del foco en ninguna capa.

- 0751f69: `NebulaBadge` pierde el tono `neutral` (el tono por defecto pasa a `info`) y gana la prop `status`. `NebulaProgress` pinta icono y texto en `warning`, `error` y `success`. `NebulaSparkline` pinta `up` y `down` como éxito y error con icono y texto accesible. `notify` admite `substate`. `NebulaDonutChart` admite `color` opcional y las cuatro gráficas antiguas toleran datos vacíos, un punto y valores no finitos. `NebulaSelect` y `NebulaDatePicker` usan las capas, asocian su mensaje con `aria-describedby` y el selector de fecha usa el calendario compartido. Los componentes existentes toman alturas y tamaños de los tokens de densidad y cambian a móvil en 720 px. Se retiran las claves `nebula.datepicker.prevMonth`, `nextMonth` y `weekdays`.
  Tokens nuevos de densidad: `--pad-window`, `--h-badge`, `--h-badge-sm`, `--h-bar`, `--h-bar-thick`, `--h-option`, `--h-seg`, `--loader-size`, `--sw-w`, `--sw-h`, `--check-size`, `--day-size`, `--spark-w`, `--spark-h`, `--chart-h`, `--chart-area-h` y `--donut-size`; `--avatar-size` pasa a depender de la densidad; también `--toast-w`, `--avatar-from`, `--avatar-to` y `--avatar-ink`.
  Los textos fijos de `NebulaLoader`, `NebulaToastHost`, `NebulaFloatingBar`, `NebulaField` y las gráficas de área, barras y dona salen del diccionario (claves `nebula.loader.*`, `nebula.toast.*`, `nebula.floatingbar.label`, `nebula.field.required` y `nebula.chart.areaLabel`, `barLabel` y `donutLabel`). `v-tooltip` se descarta con Escape. `NebulaAreaChart` recibe foco y se recorre con las flechas, y `NebulaAreaChart` y `NebulaBarChart` describen sus valores a lectores de pantalla.
  `NebulaBarChart` admite `dataToggle` (botón «Ver datos» con una tabla visible). `NebulaCheckbox`, `NebulaSegmented` (también por opción) y `NebulaObjectPicker` admiten `disabled`.
- e3170ba: Primera publicación en npm bajo licencia MIT: tokens CSS y componentes Vue del sistema de diseño Nébula. Los cambios de los hitos anteriores se reúnen en esta versión como parche porque ningún paquete se había publicado.
