---
id: skill-register-icons
title: Registrar iconos propios
type: to-skill
status: current
source: code
last_verified: 2026-11-28
symbols: [registerIcons, icons, NIcon]
related: [ref-ui-services, adr-0007]
---

# Registrar iconos propios

```ts
import { registerIcons } from '@nebula/ui'
import MiIcono from './MiIcono.vue'

registerIcons({ 'mi-icono': MiIcono })
```

```vue
<NIcon name="mi-icono" :size="20" />
```

- `NIcon` acepta cualquier nombre registrado; los nombres base están tipados por `IconName`.
- Cada icono debe aceptar `size`, `strokeWidth` y `class` como los de Lucide. El trazo de referencia del sistema es 2.5 px (ADR 0007).
- Esta es la vía para integrar AnimateIcons de forma opcional.
