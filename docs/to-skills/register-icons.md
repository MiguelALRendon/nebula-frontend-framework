---
id: skill-register-icons
title: Registrar iconos propios
type: to-skill
status: current
source: code
last_verified: 2026-12-19
symbols: [registerIcons, icons, NebulaIcon]
related: [ref-ui-services, adr-0007]
---

# Registrar iconos propios

```ts
import { registerIcons } from '@miguelalrendon/ui'
import MiIcono from './MiIcono.vue'

registerIcons({ 'mi-icono': MiIcono })
```

```vue
<NebulaIcon name="mi-icono" :size="20" />
```

- `NebulaIcon` acepta cualquier nombre registrado; los nombres base están tipados por `IconName`.
- Cada icono debe aceptar `size`, `strokeWidth` y `class` como los de Lucide. El trazo de referencia del sistema es 2.5 px (ADR 0007).
- Esta es la vía para integrar AnimateIcons de forma opcional.
- Instalación: `npm install @miguelalrendon/ui @miguelalrendon/tokens vue`; registra los iconos una vez, antes de montar la aplicación (`main.ts`).
- Si un nombre no está registrado, `NebulaIcon` avisa en consola; los nombres propios se tipan ampliando la interfaz `NebulaIconRegistry`.
