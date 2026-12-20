---
id: skill-theme-motion
title: Cambiar tema, color principal, densidad y movimiento
type: to-skill
status: current
source: code
last_verified: 2026-12-19
symbols: [theme, toggleTheme, initTheme, density, --hue, data-density]
related: [ref-ui-services, concept-motion]
---

# Cambiar tema, color principal, densidad y movimiento

```ts
import { theme, toggleTheme } from '@miguelalrendon/ui'

toggleTheme()          // alterna claro / oscuro
theme.hue = 214        // color principal (matiz 0–360); el secundario se deriva
theme.motion = 'reduce' // 'system' | 'full' | 'reduce'
```

- Los cambios se aplican de inmediato a `<html>` (`data-theme`, `data-motion`, `--hue`) y se guardan en `localStorage` con la `storageKey` indicada en `initTheme` o en el plugin.
- Para fijar valores iniciales: `app.use(NebulaUI, { theme: { mode: 'dark', hue: 188, motion: 'system' } })`. Una preferencia ya guardada tiene prioridad.
- Para enlazar controles, `theme.mode`, `theme.hue` y `theme.motion` son reactivos y sirven con `v-model` (por ejemplo en un `NebulaSegmented`).

## Densidad

```ts
import { density } from '@miguelalrendon/ui'

density.mode = 'compact' // 'comfortable' | 'compact'
```

`density.mode` escribe `data-density` en `<html>`; los componentes leen de ahí sus alturas y espaciados (`--h-control`, `--h-row`, `--sp-2` a `--sp-6`). También se puede fijar con `<NebulaProvider density="compact">`. Todo objetivo táctil conserva al menos 24×24 px.

## Tokens propios sobre los de Nébula

Los nombres de los tokens son API pública: renómbralos solo con un cambio mayor. Para ajustar el aspecto en tu aplicación, redefine el valor en un selector que tenga más prioridad que `:root`:

```css
:root[data-theme='dark'] {
  --glass-blur: 36px;
}
```

- El color principal se cambia con `theme.hue`; no redefinas `--p-*` a mano.
- Los semánticos (`--success-*`, `--info-*`, `--warning-*`, `--error-*`) son cuatro tonos; cada aplicación asigna sus estados de negocio a uno de ellos y se distinguen por icono y texto.
- Para consumir el tema desde tus propios componentes usa las variables (`var(--card)`, `var(--text)`, `var(--sp-3)`) y no valores literales; así respondes al tema claro y oscuro, a la densidad y al movimiento reducido sin código extra.
- Catálogo completo de tokens: [tokens de diseño](../catalog/design-tokens.md).
