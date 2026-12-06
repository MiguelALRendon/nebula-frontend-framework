---
id: ref-ui-components
title: Componentes de @nebula/ui
type: reference
status: current
source: code
last_verified: 2026-11-28
symbols: [NebulaRadio, NebulaRadioGroup, NebulaCheckboxGroup, NebulaSlider, NebulaRangeSlider, NebulaNumberInput, NebulaCurrencyInput, NebulaPercentInput, NebulaMaskedInput, NebulaPasswordInput, NebulaSearchInput, NebulaTextarea, NebulaTimePicker, NebulaDateTimePicker, NebulaDateRangePicker, NebulaMonthPicker, NButton, NField, NSelect, NDatePicker, NObjectPicker, NModal, NCard, NBadge, NAvatar, NAvatarStack, NProgress, NSkeleton, NLoader, NIcon, NSwitch, NCheckbox, NSegmented, FloatingBar, NebulaProvider, AreaChart, BarChart, DonutChart, Sparkline]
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

## Entrada y selección (prefijo `Nebula`)

Componentes nuevos con prefijo `Nebula`; los de arriba conservan su nombre hasta HITO-019. Textos desde el diccionario (`nebula.<componente>.<texto>`) y densidad por `data-density`.

| Componente | Props | Eventos |
|---|---|---|
| `NebulaRadio` | `value`, `label`, `modelValue`, `disabled`, `name` | `update:modelValue` (dentro de `NebulaRadioGroup` usa el modelo del grupo) |
| `NebulaRadioGroup` | `legend`, `modelValue` (`string \| number`), `options` (`{ value, label, disabled? }`), `name`, `orientation` (`vertical`\|`horizontal`), `disabled`; ranura por defecto con `NebulaRadio` | `update:modelValue`. Flechas, `Home` y `End` mueven y eligen; la elegida se muestra hundida |
| `NebulaCheckboxGroup` | `legend`, `options` (`{ value, label, disabled? }`), `modelValue` (`(string \| number)[]`), `selectAll` (`true`), `disabled` | `update:modelValue`. Casilla «seleccionar todos» con estado indeterminado y contador «n de m» |
| `NebulaSlider` | `label`, `modelValue`, `min` (0), `max` (100), `step` (1), `marks` (`true` o `{ value, label? }[]`), `showValue`, `disabled`, `region` | `update:modelValue`, `change` (al soltar o por teclado). Riel hundido, perilla elevada; flechas, `PageUp`/`PageDown`, `Home`, `End` |
| `NebulaRangeSlider` | las del deslizador con `modelValue` `[min, max]` y `minGap` | `update:modelValue`, `change`. Dos perillas que no se cruzan |
| `NebulaNumberInput` | `label`, `modelValue` (`number \| null`), `min`, `max`, `step` (1), `precision`, `region`, `disabled`, `readonly`, `error`, `hint` | `update:modelValue`. Botones circulares `+`/`−`, flechas y rueda con foco; el texto se valida al salir del campo |
| `NebulaCurrencyInput` | `label`, `modelValue`, `currency` (por defecto la de la región), `region`, `allowNegative` (`true`), `min`, `max`, `disabled`, `error`, `hint` | `update:modelValue`. Muestra con símbolo y separadores regionales; al enfocar edita el número |
| `NebulaPercentInput` | `label`, `modelValue` (unidades de porcentaje), `min` (0), `max` (100), `step` (1), `precision`, `region`, `disabled`, `error`, `hint` | `update:modelValue`. Sufijo `%` fuera del texto editable |
| `NebulaMaskedInput` | `label`, `mask` (`phone`\|`rfc`\|`clabe`\|patrón propio: `#` dígito, `A` letra, `*` alfanumérico, `\\` literal), `modelValue` (con máscara aplicada), `region`, `disabled`, `hint` | `update:modelValue`, `validate({ valid, reason })` al salir (`incomplete`, `format`, `checkDigit`); `phone` usa la máscara del formato regional |
| `NebulaPasswordInput` | `label`, `modelValue`, `showStrength` (`true`), `autocomplete`, `disabled`, `hint` | `update:modelValue`. Ojo para mostrar u ocultar e indicador de fortaleza de 5 niveles con icono, texto y tono |
| `NebulaSearchInput` | `label`, `modelValue`, `placeholder`, `debounce` (300 ms), `shortcut` (`/`), `disabled` | `update:modelValue` (inmediato), `search` (tras el retardo o con Enter), `clear` |
| `NebulaTextarea` | `label`, `modelValue`, `maxlength`, `showCounter`, `autosize`, `minRows`, `maxRows`, `disabled`, `error`, `hint` | `update:modelValue`. Recorta al límite, contador con aviso al 90 % y al 100 % |
| `NebulaTimePicker` | `label`, `modelValue` (`HH:mm`), `minuteStep`, `min`, `max`, `region`, `disabled` | `update:modelValue`. Escribir `1430` se normaliza; listas de horas y minutos con teclado |
| `NebulaDateTimePicker` | `label`, `modelValue` (`YYYY-MM-DDTHH:mm`), `min`, `max`, `minuteStep`, `today`, `region`, `disabled` | `update:modelValue` solo con fecha y hora |
| `NebulaDateRangePicker` | `label`, `modelValue` (`{ start, end }` ISO o `null`), `min`, `max`, `shortcuts`, `today`, `region`, `disabled` | `update:modelValue`. Atajos «este mes» y «últimos 30 días» |
| `NebulaMonthPicker` | `label`, `modelValue` (`YYYY-MM`), `min`, `max`, `region`, `disabled` | `update:modelValue` |

Las superficies de los cuatro selectores usan `utils/pickerLayer.ts` y el token `--z-popover` hasta que HITO-013 cree el servicio de capas. `CalendarGrid` y `TimeColumns` son internos y no se exportan.

Los campos numéricos comparten `utils/useNumericField.ts`; los separadores salen del formato regional (`region` o el activo).

Para más de cinco opciones conviene `NSelect`; el límite no se impone en código.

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
