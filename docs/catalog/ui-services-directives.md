---
id: ref-ui-services
title: Servicios, directivas y utilidades de @miguelalrendon/ui
type: reference
status: current
source: code
last_verified: 2026-12-05
symbols: [pushNotification, notifications, markRead, markAllRead, removeNotification, unreadCount, createNotificationsStore, NEBULA_NOTIFICATIONS, NebulaNotification, confirm, prompt, ConfirmOptions, PromptOptions, density, initDensity, applyDensity, useI18n, createI18n, setLocale, extendDictionary, NEBULA_I18N, resolveStatus, hasStatus, registerStatuses, regionState, setRegion, useRegion, registerRegion, loadRegions, formatDate, formatNumber, formatMoney, getNumberSeparators, createDialogsStore, NEBULA_DIALOGS, registerHotkey, listHotkeys, notify, dismiss, openMenu, closeMenu, theme, initTheme, applyTheme, toggleTheme, vTooltip, vCtx, registerIcons, icons, useMedia, BP, lastPointer, NebulaUI]
related: [ref-ui-components, skill-theme-motion, skill-register-icons, skill-v-ctx]
---

# Servicios, directivas y utilidades

Todos se exportan desde `packages/ui/src/index.ts`.

## Plugin

`NebulaUI` (`app.use(NebulaUI, { theme, density, locale, region })`): registra las directivas `v-tooltip` y `v-ctx`, e inicializa el tema con `initTheme` y la densidad con `initDensity`. Si recibe `locale`, fija el idioma global con `setLocale`; si recibe `region`, la región activa con `setRegion`.

## Notificaciones

- `notify(tone, title, text?, ttl = 5200, { history?, substate? })`: `tone` ∈ `success` | `info` | `warning` | `error`. Máximo 4 simultáneas (se descarta la más antigua). Todo aviso entra además al historial del centro de notificaciones; `history: false` lo excluye. Con `substate` (id del catálogo de sub-estados) el aviso toma tono, icono y texto del sub-estado y muestra su nombre sobre el título.
- `pushNotification(tone, title, text?, { createdAt?, read? })` agrega al historial sin mostrar toast ni anunciarlo al lector de pantalla. `markRead(id)`, `markAllRead()`, `removeNotification(id)`, `unreadCount()` y `notifications` (estado reactivo, la más reciente primero) completan el servicio. El historial vive en memoria, guarda hasta 100 avisos y lo pinta `NebulaNotificationCenter`.
- `createNotificationsStore()` crea un historial propio; se inyecta con `NEBULA_NOTIFICATIONS`, y `createToastsStore(historial)` escribe en él.
- `dismiss(id)`, `toasts` (estado reactivo).
- `createToastsStore()`, `createMenuStore()` y `createTooltipStore()` crean instancias propias; se inyectan con `NEBULA_TOASTS`, `NEBULA_MENU` y `NEBULA_TOOLTIP`. `createCtxDirective(openMenu)` enlaza `v-ctx` a un menú propio y `createThemeStore(raíz)` aísla el tema en un elemento; su `stopTheme()` detiene la sincronización y el guardado iniciados por `initTheme`.
- `initials(nombre)`: hasta dos iniciales en mayúsculas; es la que usa `NebulaAvatar`.

## Diálogos

- `confirm({ title, message?, tone?, confirmLabel?, cancelLabel? })` devuelve `Promise<boolean>`. `tone` (`info` por defecto) fija el icono; con `error` el botón de aceptar es de peligro. La X, el fondo y Escape resuelven `false`.
- `prompt({ title, label?, defaultValue?, validate? })` devuelve `Promise<string | null>`; cancelar resuelve `null`. `validate(valor)` devuelve el mensaje de error o `null`; mientras haya mensaje el diálogo sigue abierto, y si lanza se muestra «Valor no válido». `label` toma el título si falta. Solo pide texto.
- Requieren un `NebulaProvider` montado: sin él la promesa queda pendiente. Las llamadas que llegan con un diálogo abierto se encolan y se muestran en orden; al cerrar, el foco vuelve a quien abrió la cadena.
- `createDialogsStore()` crea una cola de diálogos propia; `NebulaConfirm` y `NebulaPrompt` la reciben con `provide(NEBULA_DIALOGS, …)`.

## Capas y atajos

- Toda superposición pasa por el servicio de capas ([ADR 0026](../adr/0026-servicio-de-capas.md)): queda encima de las abiertas antes y Escape cierra solo la superior. Un control propio que consuma Escape llama `preventDefault()`.
- `registerHotkey({ keys, label, scope? })` devuelve la baja y `listHotkeys(scope?)` lista lo declarado. No enlaza el teclado. `NebulaHotkeysHelp` muestra ese registro.

## Menús

- `openMenu(items, x, y, { title?, align?, anchorTop? })` y `closeMenu()`. `align` ∈ `left` | `right`. `anchorTop` es el borde superior del disparador: si el menú no cabe bajo `y`, abre por encima de él sin cubrirlo y, si tampoco cabe, limita su alto y desplaza su contenido.
- El menú de vidrio toma su nombre de `title` o del diccionario y las flechas mueven el foco al elemento activo. El puntero solo lo mueve cuando se desplaza, no cuando un elemento pasa bajo él.
- `MenuItem`: `label`, `icon`, `danger`, `hint`, `divider`, `disabled`, `checked`, `action`.
- El menú se abre escalando desde `(x, y)`, se recoloca dentro del viewport y se navega con flechas, Enter y Esc.

## Tema

- `theme.mode` (`light`\|`dark`), `theme.hue` (matiz del color principal), `theme.motion` (`system`\|`full`\|`reduce`).
- `initTheme({ storageKey?, mode?, hue?, motion? })`: prioridad *preferencia guardada > opciones > preferencia del sistema*. Guarda con claves `<storageKey>-theme`, `-hue` y `-motion`.
- `applyTheme(animated?)` escribe `data-theme`, `data-motion` y `--hue` en `<html>`; `toggleTheme()` alterna el modo.

## Densidad

- `density.mode` (`comfortable`\|`compact`); un valor inválido cae a `comfortable`.
- `initDensity({ storageKey?, mode? })` guarda la preferencia con la clave `<storageKey>-density`; `applyDensity()` escribe `data-density` en `<html>`.
- `NebulaProvider` acepta la prop `density`; mientras está presente prevalece, y con el plugin instalado queda guardada como preferencia.

## Textos

Servicio de textos de la librería (`packages/ui/src/utils/i18n.ts`), según [ADR 0008](../adr/0008-internacionalizacion-inyectable.md). Comportamiento: [`hito-002-us-052.feature`](../../tests/features/hito-002-us-052.feature).

- `useI18n()`: devuelve la instancia que la aplicación proporcione con `NEBULA_I18N`; si no hay ninguna, o se llama fuera de `setup`, devuelve la global. Un componente la obtiene en el nivel superior de `setup`.
- `t(clave, parámetros?)`: busca en el idioma activo y después en `es` (en `ja`, primero en `en`: cadena `ja → en → es`); una clave desconocida devuelve la propia clave. `{param}` se reemplaza por su valor y un parámetro ausente deja el marcador. No hay motor de plurales: se usan claves separadas (`...One`, `...Many`).
- `createI18n({ locale?, dictionaries? })`: crea una instancia de idioma fijo cuyos textos propios prevalecen, dentro de cada idioma, sobre los globales. Se entrega con `app.provide(NEBULA_I18N, instancia)`.
- `setLocale(locale)`: cambia el idioma de la instancia global (`es` por defecto, `en` incluido y `ja` reconocido sin textos propios: los aporta la aplicación con `extendDictionary('ja', …)` o `createI18n`, [ADR 0032](../adr/0032-japones-aportado-por-la-aplicacion.md)). Un idioma desconocido cae a `es`.
- `extendDictionary(locale, entradas)`: añade o sustituye textos para todas las instancias; es reactivo. Ahí aporta el generador los textos de su dominio.
- `NebulaProvider` acepta la prop `locale`; al estar presente fija el idioma global y sigue sus cambios. No sustituye una instancia proporcionada con `NEBULA_I18N`.
- Tipos: `NebulaLocale`, `Dictionary`, `TranslateParams`, `NebulaI18n`.

### Claves

Las claves siguen la forma `nebula.<componente>.<texto>`.

| Clave | `es` | `en` |
|---|---|---|
| `nebula.datepicker.placeholder` | Elegir fecha | Pick a date |
| `nebula.datepicker.calendar` | Calendario, {month} | Calendar, {month} |
| `nebula.datepicker.today` | Hoy | Today |
| `nebula.datepicker.clear` | Borrar | Clear |
| `nebula.objectpicker.none` | Sin selección | No selection |
| `nebula.objectpicker.remove` | Quitar {label} | Remove {label} |
| `nebula.objectpicker.choose` | Elegir: {label} | Choose: {label} |
| `nebula.objectpicker.search` | Buscar… | Search… |
| `nebula.objectpicker.searchLabel` | Buscar en la lista | Search the list |
| `nebula.objectpicker.noMatches` | Sin coincidencias para «{query}». | No matches for “{query}”. |
| `nebula.objectpicker.selectedOne` | {count} seleccionado · arrastra la cabecera para mover o la esquina para redimensionar | {count} selected · drag the header to move or the corner to resize |
| `nebula.objectpicker.selectedMany` | {count} seleccionados · arrastra la cabecera para mover o la esquina para redimensionar | {count} selected · drag the header to move or the corner to resize |
| `nebula.objectpicker.apply` | Aplicar selección | Apply selection |
| `nebula.common.cancel` | Cancelar | Cancel |

## Estados

Servicio de estados de negocio (`packages/ui/src/utils/status.ts`). La tabla inicial reproduce el [catálogo de sub-estados](catalogo-subestados.md), que fija ids, tono, icono y texto. Comportamiento: [`hito-002-us-053.feature`](../../tests/features/hito-002-us-053.feature).

- `resolveStatus(id)`: devuelve `{ tone, icon, labelKey }`. El id se compara de forma exacta; uno desconocido lanza `Error`, porque no hay tono por defecto.
- `hasStatus(id)`: consulta previa para degradar sin error.
- `registerStatuses(tabla)`: añade sub-estados de la aplicación. Lanza `Error` si un tono no es `success`, `info`, `warning` o `error`, o si el id ya existe; en ese caso no registra ninguna entrada. Un sub-estado fuera del catálogo requiere la aprobación que indican sus reglas de uso.
- `icon` es una clave del registro `icons`; un glifo propio se añade con `registerIcons`.
- El texto se obtiene con `useI18n().t(labelKey)`; los del catálogo usan las claves `nebula.status.<id>` en `es` y `en`.
- Los tonos usan los tokens `--success-*`, `--info-*`, `--warning-*` y `--error-*`; el servicio no añade colores. Un estado se pinta con icono y texto además del color.
- Tipos: `StatusTone`, `StatusDefinition`, `StatusTable`.

## Formato regional

Servicio de formatos por país (`packages/ui/src/utils/region.ts`). La región es un eje independiente del idioma ([ADR 0020](../adr/0020-lucide-vue-y-animateicons-punto-de-extension.md), estado `accepted`). Comportamiento: [`hito-002-us-070.feature`](../../tests/features/hito-002-us-070.feature).

| id | `locale` | `currency` | `firstDayOfWeek` | `phoneMask` | `postalMask` |
|---|---|---|---|---|---|
| `mx` (por defecto) | `es-MX` | `MXN` | 1 | `###-###-####` | `#####` |
| `us` | `en-US` | `USD` | 0 | `(###) ###-####` | `#####` |
| `ca` | `en-CA` | `CAD` | 0 | `(###) ###-####` | `A#A #A#` |

En las máscaras `#` es un dígito y `A` una letra. La librería expone las máscaras como datos; no valida ni enmascara entradas.

- `regionState.active`: id de la región activa (reactivo). `setRegion(id)` la cambia.
- `useRegion(id?)`: definición de la región pedida o, sin `id`, de la activa. Es de solo lectura.
- Un id desconocido en `setRegion` o `useRegion` cae a `mx` y avisa una sola vez por id con `console.warn`.
- `formatDate(valor, opciones?, contexto?)`: acepta `Date`, marca de tiempo o texto. Un texto `YYYY-MM-DD` se interpreta a mediodía local; una fecha inválida o inexistente (`2026-02-29`) devuelve `''`.
- `formatNumber(valor, opciones?, contexto?)` y `formatMoney(valor, opciones?, contexto?)`: usan el `locale` de la región; `formatMoney` impone `style: 'currency'` y la moneda de la región. Con `style: 'percent'` el valor es una fracción; los tamaños usan `style: 'unit'`. `NaN` e infinitos se escriben como los escribe `Intl`.
- `getNumberSeparators(id?)`: `{ decimal, group }` de la región.
- `contexto` es `{ region?, lang? }`; `lang` es por defecto el idioma global. Un componente con instancia de textos propia pasa su `locale` en `lang`.
- Etiqueta `Intl` de `formatDate`: sin partes textuales (`month` `long`, `short` o `narrow`, `weekday`, `dateStyle` `long`, `full` o `medium`) se usa el `locale` de la región. Con ellas se usa ese `locale` si su idioma coincide con `lang`, y `<lang>-<país de la región>` si no.
- `NebulaProvider` acepta la prop `region`; al estar presente fija la región activa y sigue sus cambios. `NebulaDatePicker` acepta `region`, que prevalece sobre la activa y define también el primer día de la semana.
- Si `formatDate` muestra horas (`hour` o `timeStyle`) y no se pasa `hourCycle` ni `hour12`, aplica el ciclo horario de la región.
- Tipos: `RegionalFormat`, `FormatContext`.

### Añadir países: `nebula.regions.json`

La aplicación declara sus regiones en un arreglo JSON de `RegionalFormat` y lo precarga al arrancar con `loadRegions`. Ejemplo en uso: `apps/demo/src/nebula.regions.json`, cargado en `apps/demo/src/main.ts`.

```json
[
  { "id": "co", "locale": "es-CO", "currency": "COP", "firstDayOfWeek": 1 }
]
```

- `id`, `locale`, `currency` y `firstDayOfWeek` (`0` domingo, `1` lunes) son obligatorios; `phoneMask` y `postalMask`, opcionales. Otros campos se ignoran.
- `locale` debe estar soportado por `Intl` y `currency` figurar en `Intl.supportedValuesOf('currency')`.
- `hourCycle` (`h12` \| `h23`) es opcional; sin él se usa el del `locale`.
- `registerMask(nombre, patrón | { format, validate? })` añade una máscara; no se pueden sustituir las de fábrica ni repetir un nombre. Un nombre sin registrar y sin posiciones editables avisa una vez con `console.warn`.
- `registerRegion(formato)` añade una región; `loadRegions(config)` acepta el texto JSON o el arreglo.
- Un dato inválido o un `id` repetido (incluidos `mx`, `us` y `ca`) lanza `Error`; el JSON mal formado lanza `SyntaxError`. `loadRegions` es atómico: si una entrada falla no registra ninguna.

## Directivas

- `v-tooltip="'texto'"`: tooltip de vidrio al pasar el cursor o enfocar con teclado; Escape lo descarta sin mover el foco (WCAG 1.4.13).
- `v-ctx="() => ({ title, items })"` (o directamente un arreglo de `MenuItem`): abre el menú con clic derecho. Si no hay opciones no abre nada y el clic derecho sigue hacia el elemento exterior. El elemento más interno con opciones gana y los campos de texto conservan su menú nativo.

## Iconos

- `icons`: registro (basado en Lucide). `registerIcons({ nombre: Componente })` lo amplía; `NebulaIcon` acepta cualquier nombre registrado y avisa en consola de los que no lo están. Un nombre propio se tipa ampliando la interfaz `NebulaIconRegistry`. `IconName` tipa los nombres base.

## Utilidades

- `useMedia(consulta)` devuelve un `ref` booleano. `BP` = `{ mobile: '(max-width: 720px)', tablet: '(max-width: 1100px)' }`.
- `lastPointer`: último punto de interacción (ratón o foco por teclado); de ahí escalan menús y modales.
