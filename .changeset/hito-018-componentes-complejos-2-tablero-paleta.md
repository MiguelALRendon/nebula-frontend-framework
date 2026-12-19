---
'@nebulafrw/ui': patch
---

Componentes nuevos `NebulaWidgetBoard` y `NebulaCommandPalette` (cada uno con su subruta `@nebulafrw/ui/nebula-widget-board` y `@nebulafrw/ui/nebula-command-palette`, y en la raíz). El tablero reorganiza widgets en una rejilla de 12 columnas solo en modo de edición, con ajuste a rejilla, teclado, botones de un solo puntero, guardar y cancelar; la paleta se abre con `Ctrl+K` o `Cmd+K`, es de vidrio flotante y solo busca módulos y acciones. `NebulaEditableLineGrid` emite `update:valid` con la validez global. Las claves `nebula.widgetboard.*` y `nebula.commandpalette.*` (es y en) se suman al diccionario.
