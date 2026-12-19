---
id: skill-theme-motion
title: Cambiar tema, color principal y movimiento
type: to-skill
status: current
source: code
last_verified: 2026-11-28
symbols: [theme, toggleTheme, initTheme]
related: [ref-ui-services, concept-motion]
---

# Cambiar tema, color principal y movimiento

```ts
import { theme, toggleTheme } from '@nebula/ui'

toggleTheme()          // alterna claro / oscuro
theme.hue = 214        // color principal (matiz 0–360); el secundario se deriva
theme.motion = 'reduce' // 'system' | 'full' | 'reduce'
```

- Los cambios se aplican de inmediato a `<html>` (`data-theme`, `data-motion`, `--hue`) y se guardan en `localStorage` con la `storageKey` indicada en `initTheme` o en el plugin.
- Para fijar valores iniciales: `app.use(NebulaUI, { theme: { mode: 'dark', hue: 188, motion: 'system' } })`. Una preferencia ya guardada tiene prioridad.
- Para enlazar controles, `theme.mode`, `theme.hue` y `theme.motion` son reactivos y sirven con `v-model` (por ejemplo en un `NebulaSegmented`).
