---
'@nebulafrw/ui': patch
'@nebulafrw/tokens': patch
---

Componentes nuevos `NebulaDrawer`, `NebulaPopover`, `NebulaContextMenu`, `NebulaBottomSheet`, `NebulaLightbox` (tipo `LightboxImage`), `NebulaHotkeysHelp`, `NebulaWindowManager` (tipo `WindowSpec`) y `NebulaTour` (tipo `TourStep`).

Las superficies ancladas de `NebulaPopover` dejan con el borde de la ventana el mismo margen que los menús.

Servicio de capas (ADR 0026): cada ventana, menú, desplegable, selector y panel queda por encima de los abiertos antes y Escape cierra solo el superior. Registro de atajos `registerHotkey` y `listHotkeys` (tipo `Hotkey`) y cola de diálogos inyectable con `createDialogsStore` y `NEBULA_DIALOGS`.

Tokens nuevos `--z-sticky`, `--z-layer-base` y `--z-pinned`. Los avisos y los tooltips suben de valor para quedar sobre cualquier capa. Se borran `--z-panel`, `--z-drawer` y `--z-popover`, sin consumidor y nunca publicados.

`NebulaWindowManager` y `NebulaFloatingWindow` suman en la cabecera un menú para mover (izquierda, centro, derecha) y cambiar el tamaño (pequeño, mediano, grande) sin arrastrar. El anfitrión de `NebulaWindowManager` deja de ocupar una capa y descarta los `id` repetidos con aviso.

Un clic en el velo cierra solo la capa de arriba; el foco vuelve al origen al cerrar una capa con otra encima o al cambiar una por otra; `NebulaPopover` con ancla recibe el foco, marca el ancla y lee `dismissible` en vivo; `NebulaTour`, `NebulaLightbox`, `NebulaContextMenu`, `NebulaBottomSheet` y `NebulaHotkeysHelp` corrigen sus casos límite. Los controles ocultos con `display: none` ya no cuentan como paradas del foco en ninguna capa.

