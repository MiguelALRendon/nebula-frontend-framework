---
id: skill-v-ctx
title: Añadir un menú contextual con v-ctx
type: to-skill
status: current
source: code
last_verified: 2026-11-28
symbols: [vCtx, openMenu, MenuItem]
related: [ref-ui-services]
---

# Añadir un menú contextual con v-ctx

```vue
<tr v-ctx="() => ({ title: fila.id, items: [
  { label: 'Abrir', icon: 'external', action: () => abrir(fila) },
  { label: 'Duplicar', icon: 'copy', action: () => duplicar(fila) },
  { divider: true },
  { label: 'Eliminar', icon: 'trash', danger: true, action: () => eliminar(fila) },
] })">
```

- Abre con clic derecho (o la tecla de menú). El elemento más interno gana: un menú en una fila tiene prioridad sobre el de la tarjeta que la contiene.
- Los campos de texto conservan el menú nativo del navegador.
- Para un menú anclado a un botón usa `openMenu(items, x, y, { title, align })` en el manejador de clic.
- Un menú general de respaldo para el resto de la aplicación se puede instalar escuchando `contextmenu` en `document` y comprobando `event.defaultPrevented` (ejemplo: `apps/demo/src/utils/appMenu.ts`).
