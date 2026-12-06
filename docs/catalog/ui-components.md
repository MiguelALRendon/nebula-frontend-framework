---
id: ref-ui-components
title: Componentes de @nebula/ui
type: reference
status: current
source: code
last_verified: 2026-11-28
symbols: [NButton, NField, NSelect, NDatePicker, NObjectPicker, NModal, NCard, NBadge, NAvatar, NAvatarStack, NProgress, NSkeleton, NLoader, NIcon, NSwitch, NCheckbox, NSegmented, FloatingBar, NebulaProvider, AreaChart, BarChart, DonutChart, Sparkline]
related: [ref-ui-services, ref-design-tokens, adr-0009, skill-use-nebula]
---

# Componentes de @nebula/ui

Fuente: `packages/ui/src/index.ts` y cada `.vue`. Todos los textos internos están hoy fijos en español (ver ADR 0008, i18n pendiente).

## Acciones

| Componente | Props | Eventos / slots |
|---|---|---|
| `NButton` | `variant` (`filled`\|`bordered`), `icon`, `label` (accesible, solo-icono), `size` (`sm`\|`md`\|`lg`), `loading`, `disabled`, `danger`, `type`, `forceState` (`hover`\|`pressed`\|`focus`, para catálogo), `iconFilled` | slot por defecto. Sin slot y con `icon` es **circular**; con texto es **cápsula**. |
| `FloatingBar` | `show` | slot por defecto (barra de vidrio inferior) |

## Formulario

| Componente | Props | Eventos |
|---|---|---|
| `NField` | `modelValue`, `label`, `type` (`text`\|`number`\|`email`\|`textarea`\|`search`), `placeholder`, `icon`, `required`, `disabled`, `error`, `success`, `hint`, `suffix`, `rows`, `min`, `max`, `forceState`, `mono` | `update:modelValue`, `focus`, `blur` |
| `NSelect` | `modelValue`, `options` (`{ value, label, icon?, hint? }`), `label`, `placeholder`, `required`, `error`, `disabled`, `icon`, `hint` | `update:modelValue` |
| `NDatePicker` | `modelValue` (ISO `YYYY-MM-DD`), `label`, `required`, `error`, `success`, `hint`, `disabled`, `placeholder`, `min`, `today`, `region` | `update:modelValue`, `blur` |
| `NObjectPicker` | `modelValue` (ids), `items` (`{ id, title, sub?, avatar?, meta? }`), `title`, `label`, `icon`, `placeholder`, `multiple`, `required`, `error` | `update:modelValue` |
| `NSwitch` | `modelValue`, `label`, `disabled` | `update:modelValue` |
| `NCheckbox` | `modelValue`, `label`, `indeterminate` | `update:modelValue` |
| `NSegmented` | `modelValue`, `options` (`{ value, label, icon?, textLabel? }`), `label` | `update:modelValue` |

## Superficies

| Componente | Props | Slots |
|---|---|---|
| `NCard` | `title`, `variant` (`card`\|`simple`), `padded`, `columns` (1–3), `flush` | por defecto, `head` |
| `NModal` | `modelValue`, `title`, `width`, `floating` (arrastrable y redimensionable) | por defecto, `footer` |

El modal escala desde el último punto de interacción y cierra con Esc.

## Indicadores

| Componente | Props |
|---|---|
| `NBadge` | `tone` (`success`\|`info`\|`warning`\|`error`\|`neutral`), `icon`, `size` (`sm`\|`md`). Siempre icono + texto + color. |
| `NProgress` | `value`, `tone` (`primary`\|`warning`\|`error`\|`success`), `thick`, `label` |
| `NAvatar` | `name`, `hue`, `size` |
| `NAvatarStack` | `people` (`{ name, hue? }[]`), `max`, `size` |
| `NSkeleton` | `w`, `h`, `r` |
| `NLoader` | `size`, `mode` (`loading`\|`static`\|`hover`), `label` |
| `NIcon` | `name`, `size`, `stroke` (2.5 por defecto), `filled` |

## Servicios montados por el provider

`NebulaProvider` (`ambient`, por defecto `true`) monta `GlassMenu`, `ToastHost`, `TooltipHost`, el filtro `#nebula-goo` del isotipo y el fondo ambiental. Ver @docs/catalog/ui-services-directives.md.

## Gráficas

| Componente | Props |
|---|---|
| `AreaChart` | `labels`, `series` (`{ name, data, tone? }[]`), `height`, `unit` |
| `BarChart` | `labels`, `a`, `b?`, `aName`, `bName?`, `height` |
| `DonutChart` | `items` (`{ label, value, color }[]`), `center`, `sub`, `size` |
| `Sparkline` | `data`, `tone` |

## Estado

- Cobertura por pruebas: parcial (`NButton`, `NAvatar`, `NField`); ver @docs/catalog/quality-pipeline.md.
- Aún no existen: tabla, árbol, formulario declarativo, carcasa, modo compacto, i18n (ADR 0002, 0004, 0008).
