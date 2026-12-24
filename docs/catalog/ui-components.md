---
id: ref-ui-components
title: Componentes de @miguelalrendon/ui
type: reference
status: current
source: code
last_verified: 2026-12-18
symbols: [NebulaWidgetBoard, BoardWidget, NebulaCommandPalette, CommandAction, CommandChoice, NebulaVirtualTable, NebulaPivotTable, PivotAggregate, PivotErrorReason, NebulaEditableLineGrid, LineColumn, LineColumnType, LineOption, LineRow, NebulaRichTextEditor, RichTextTool, RichTextErrorReason, NebulaFlowEditor, FlowModel, FlowNode, FlowEdge, FlowErrorReason, NebulaGanttChart, NebulaResourceScheduler, SchedulerResource, SchedulerEvent, SchedulerView, SchedulerErrorReason, NebulaOrgChart, OrgNode, OrgErrorReason, GanttTask, GanttTaskChange, GanttDependencyChange, GanttViewMode, GanttErrorReason, NebulaWindowManager, WindowSpec, NebulaTour, TourStep, NebulaBottomSheet, NebulaLightbox, LightboxImage, NebulaHotkeysHelp, NebulaDrawer, NebulaPopover, NebulaContextMenu, FloatingPlacement, NebulaStatusDot, NebulaCounterBadge, NebulaTag, NebulaChip, NebulaSkeletonGroup, NebulaProgressRing, NebulaNotificationCenter, NebulaNotification, NebulaAlert, NebulaBanner, NebulaResult, ResultVariant, NebulaConfirm, NebulaPrompt, NebulaTone, NebulaTabs, TabsItem, NebulaBreadcrumb, BreadcrumbItem, NebulaSteps, StepItem, NebulaAccordion, AccordionItem, NebulaDropdown, NebulaSplitButton, NebulaLink, NebulaPageHeader, PageHeaderStatus, NebulaAnchorNav, AnchorNavItem, NebulaSidebar, NavGroup, NavItem, NAV_MAX_DEPTH, NebulaTopbar, ShellCrumb, NebulaTabStrip, ShellTab, CollapsedGroups, NebulaAppContainer, NebulaShell, useShell, NEBULA_SHELL, NebulaList, ListItemData, NebulaListItem, NebulaDescriptionList, DescriptionItem, NebulaTree, TreeNode, NebulaTreeSelect, NebulaTransfer, TransferItem, NebulaEmptyState, NebulaSortableList, SortItem, NebulaTable, TableColumn, TableSort, NebulaPagination, NebulaTableToolbar, QuickFilter, BulkAction, NebulaColumnChooser, ColumnChoice, ColumnSelection, NebulaFilterChips, FilterChip, NebulaQueryBuilder, QueryField, QueryCondition, QueryGroup, NebulaForm, FormSchema, NebulaFormActions, NebulaAutosaveIndicator, AutosaveStatus, NebulaFormField, NebulaFormSection, NebulaReadonlyField, NebulaRadio, NebulaRadioGroup, NebulaCheckboxGroup, NebulaSlider, NebulaRangeSlider, NebulaNumberInput, NebulaCurrencyInput, NebulaPercentInput, NebulaMaskedInput, NebulaPasswordInput, NebulaSearchInput, NebulaTextarea, NebulaTimePicker, NebulaDateTimePicker, NebulaDateRangePicker, NebulaMonthPicker, NebulaCombobox, NebulaMultiSelect, NebulaTagInput, NebulaCascader, NebulaRating, NebulaOtpInput, NebulaFileUpload, NebulaButton, NebulaField, NebulaSelect, NebulaDatePicker, NebulaObjectPicker, NebulaDialog, NebulaFloatingWindow, NebulaCard, NebulaBadge, NebulaAvatar, NebulaAvatarStack, NebulaProgress, NebulaSkeleton, NebulaLoader, NebulaIcon, NebulaSwitch, NebulaCheckbox, NebulaSegmented, NebulaFloatingBar, NebulaProvider, NebulaAreaChart, NebulaBarChart, NebulaDonutChart, NebulaSparkline, NebulaStat, StatTrend, StatComparison, NebulaTimeline, TimelineItem, NebulaStatusPipeline, PipelineStage, NebulaApprovalTrail, ApprovalEntry, NebulaDiffViewer, DiffField, DiffChange, NebulaActivityFeed, FeedEvent, NebulaCommentThread, ThreadComment, ThreadAttachment, MentionOption, NebulaDivider, NebulaStack, NebulaGrid, NebulaScrollArea, NebulaKbd, NebulaPrintView, NebulaDocumentViewer, configurePdfViewer]
related: [ref-ui-services, ref-design-tokens, adr-0009, skill-use-nebula]
---

# Componentes de @miguelalrendon/ui

Fuente: `packages/ui/src/index.ts` y cada `.vue`. Todos los textos internos están hoy fijos en español (ver ADR 0008, i18n pendiente).

## Acciones

| Componente | Props | Eventos / slots |
|---|---|---|
| `NebulaButton` | `variant` (`filled`\|`bordered`), `icon`, `label` (accesible, solo-icono), `size` (`sm`\|`md`\|`lg`), `loading`, `disabled`, `danger`, `type`, `iconFilled` | slot por defecto. Sin slot y con `icon` es **circular**; con texto es **cápsula**. |
| `NebulaFloatingBar` | `show` | slot por defecto (barra de vidrio inferior) |

## Formulario

| Componente | Props | Eventos |
|---|---|---|
| `NebulaField` | `modelValue`, `label`, `type` (`text`\|`number`\|`email`\|`textarea`\|`search`), `placeholder`, `icon`, `required`, `disabled`, `error`, `success`, `hint`, `suffix`, `rows`, `min`, `max`, `mono`, `id`, `describedBy`, `invalid`, `autocomplete` | `update:modelValue`, `focus`, `blur` |
| `NebulaSelect` | `modelValue`, `options` (`{ value, label, icon?, hint? }`), `label`, `placeholder`, `required`, `error`, `disabled`, `icon`, `hint`, `id`, `describedBy`, `invalid` | `update:modelValue` |
| `NebulaDatePicker` | `modelValue` (ISO `YYYY-MM-DD`), `label`, `required`, `error`, `success`, `hint`, `disabled`, `placeholder`, `min`, `today`, `region`, `id`, `describedBy`, `invalid` | `update:modelValue`, `blur` |
| `NebulaObjectPicker` | `modelValue` (ids), `items` (`{ id, title, sub?, avatar?, meta? }`), `title`, `label`, `icon`, `placeholder`, `multiple`, `required`, `disabled`, `error`, `filter` (`(item, query) => boolean`) | `update:modelValue`. Slots `item` (`item`, `selected`) y `chip` (`item`) |
| `NebulaSwitch` | `modelValue`, `label`, `disabled` | `update:modelValue` |
| `NebulaCheckbox` | `modelValue`, `label`, `indeterminate`, `disabled` | `update:modelValue` |
| `NebulaSegmented` | `modelValue`, `options` (`{ value, label, icon?, textLabel?, disabled? }`), `label`, `variant` (`bordered`), `disabled` | `update:modelValue` |

## Entrada y selección (prefijo `Nebula`)

Todos los componentes llevan el prefijo `Nebula` (ADR 0021). Textos desde el diccionario (`nebula.<componente>.<texto>`) y densidad por `data-density`.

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
| `NebulaMaskedInput` | `label`, `mask` (`phone`\|`rfc`\|`clabe`\|patrón propio: `#` dígito, `A` letra, `*` alfanumérico, `\\` literal; o un nombre dado de alta con `registerMask`), `modelValue` (con máscara aplicada), `region`, `disabled`, `hint` | `update:modelValue`, `validate({ valid, reason })` al salir (`incomplete`, `format`, `checkDigit`); `phone` usa la máscara del formato regional |
| `NebulaPasswordInput` | `label`, `modelValue`, `showStrength` (`true`), `autocomplete`, `disabled`, `hint` | `update:modelValue`. Ojo para mostrar u ocultar e indicador de fortaleza de 5 niveles con icono, texto y tono |
| `NebulaSearchInput` | `label`, `modelValue`, `placeholder`, `debounce` (300 ms), `shortcut` (`/`), `disabled`, `id`, `inputAttrs` (atributos del campo), `hint` (texto de la tecla, sin registrar atajo) | `update:modelValue` (inmediato), `search` (tras el retardo o con Enter), `submit` (solo con Enter), `clear` |
| `NebulaTextarea` | `label`, `modelValue`, `maxlength`, `showCounter`, `autosize`, `minRows`, `maxRows`, `disabled`, `error`, `hint` | `update:modelValue`. Recorta al límite, contador con aviso al 90 % y al 100 % |
| `NebulaTimePicker` | `label`, `modelValue` (`HH:mm`), `minuteStep`, `min`, `max`, `region`, `disabled` | `update:modelValue`. Escribir `1430` se normaliza; el ciclo de 12 o 24 horas sale de la región (`us` y `ca` en 12, `mx` en 24) y en 12 horas se admite `2:30 p. m.`; listas de horas y minutos con teclado |
| `NebulaDateTimePicker` | `label`, `modelValue` (`YYYY-MM-DDTHH:mm`), `min`, `max`, `minuteStep`, `today`, `region`, `disabled` | `update:modelValue` solo con fecha y hora |
| `NebulaDateRangePicker` | `label`, `modelValue` (`{ start, end }` ISO o `null`), `min`, `max`, `shortcuts`, `today`, `region`, `disabled` | `update:modelValue`. Atajos «este mes» y «últimos 30 días» |
| `NebulaMonthPicker` | `label`, `modelValue` (`YYYY-MM`), `min`, `max`, `region`, `disabled` | `update:modelValue` |
| `NebulaCombobox` | `label`, `modelValue` (`string \| null`), `options` (`{ value, label, hint? }`), `loading`, `error`, `hasMore`, `search` (`true`), `creatable` (`true`), `debounceMs` (250), `minChars` (0), `selectedLabel`, `placeholder`, `hint`, `required`, `disabled` | `update:modelValue`, `search(query)` tras el retardo, `load-more`, `create(texto)`. Solo muestra estados: la aplicación consulta y guarda |
| `NebulaMultiSelect` | `label`, `modelValue` (`string[]`), `options` (`{ value, label, disabled? }`), `searchable` (`true`), `max`, `placeholder`, `hint`, `error`, `required`, `disabled` | `update:modelValue`. Etiquetas con «quitar»; la lista no se cierra al elegir; búsqueda interna sin mayúsculas ni acentos; con `max` alcanzado las demás opciones quedan `aria-disabled` y se avisa «Máximo alcanzado» |
| `NebulaTagInput` | `label`, `modelValue` (`string[]`), `validate` (`(tag) => motivo \| null`), `max`, `maxLength`, `allowDuplicates` (`false`), `separators` (`[',', ';', '\n']`), `placeholder`, `hint`, `disabled` | `update:modelValue` (un solo cambio por pegado), `invalid({ tag, reason })` con `too-long`, `duplicate`, `max` o el motivo de `validate` |
| `NebulaCascader` | `label`, `modelValue` (`string[]`, ruta de raíz a hoja), `options` (`CascaderNode[]`: `{ value, label, children?, disabled? }`), `placeholder`, `error`, `required`, `disabled` | `update:modelValue` solo al elegir una hoja. Una columna por nivel; en móvil pantalla completa con un nivel a la vez y botón «Volver» |
| `NebulaRating` | `label`, `modelValue` (`number`, se acota a 0..`max`), `max` (5), `mode` (`stars`\|`levels`), `levelLabels`, `readonly`, `disabled`, `clearable` (`true`) | `update:modelValue`. Grupo de radio con tabindex itinerante: flechas, `Home`, `End`, Espacio/Enter y `Delete`/`Backspace` para limpiar; pulsar la elegida la limpia |
| `NebulaOtpInput` | `label`, `modelValue` (`string`), `length` (6), `inputType` (`numeric`\|`alphanumeric`), `error` (`string` o `true` para el mensaje genérico), `disabled` | `update:modelValue`, `complete(code)` una vez por cada código completo distinto. Avance automático, Backspace retrocede, pegado reparte los caracteres válidos |
| `NebulaFileUpload` | `files` (`UploadFile[]`: `id`, `name`, `size`, `status` `en-cola`\|`subiendo`\|`completado`\|`fallido`, `progress`, `error`), `accept`, `maxSize` (bytes), `maxFiles`, `multiple`, `dragDrop`, `showList`, `showProgress` (todas `true`), `label`, `disabled` | `select(File[])`, `reject({ file, reason: 'type' \| 'size' \| 'count' })`, `remove(id)`, `retry(id)`, `cancel(id)` |

Las superficies de `NebulaSelect`, `NebulaDatePicker`, los selectores, `NebulaCombobox`, `NebulaMultiSelect` y `NebulaCascader` usan `usePopoverLayer` (`utils/popoverLayer.ts`, opciones `takeFocus` y `field`) , que toma su capa y su Escape del servicio de capas (`utils/layers.ts`, ADR 0026). Ninguna cubre su campo: si no cabe debajo ni encima, se abre del lado con más sitio, recortada y con desplazamiento interno (también `NebulaDatePicker`, que dibuja su calendario con `CalendarGrid`, igual que `NebulaDateRangePicker` y `NebulaDateTimePicker`). `NebulaCombobox`, `NebulaMultiSelect` y `NebulaSelect` comparten la navegación de listbox de `utils/useListbox.ts` (`handleNavKey`, `openList`, `onFieldClick`); las etiquetas de `NebulaMultiSelect` y `NebulaTagInput` salen de `internal/TagChip.vue`; etiqueta, nota, superficie y opciones comparten la hoja `styles/field-listbox.css` (`.n-field-*`, `.n-popover`, `.n-listbox`, `.n-option`). `CalendarGrid` y `TimeColumns` son internos y no se exportan.

Los campos numéricos comparten `utils/useNumericField.ts`; los separadores salen del formato regional (`region` o el activo).

Para más de cinco opciones conviene `NebulaSelect`; el límite no se impone en código.

### NebulaCombobox: cuándo usarlo

- `NebulaSelect`: lista cerrada de pocas opciones, sin texto. `NebulaObjectPicker`: elegir varios en una ventana con filas ricas. `NebulaCombobox`: campo con texto y lista que la aplicación llena según lo escrito.
- El componente no conoce la fuente de datos: no usa `fetch`, `XMLHttpRequest` ni almacenamiento. Escucha `search`, consulta, y devuelve `options`, `loading`, `error` y `hasMore`; con `hasMore` emite `load-more` a 24 px del final del listado o al llegar con el teclado a la última opción.
- Las funciones por defecto (`search` y `creatable` en `true`) no tienen efecto visible sin una aplicación que atienda `search` y `create`: sin ella la lista queda con las `options` recibidas y «Crear» solo emite el evento, sin cambiar `modelValue`. Con `search=false` filtra localmente por etiqueta sin distinguir mayúsculas ni acentos y no emite `search`.
- «Crear «texto»» se ofrece cuando el texto recortado no coincide exactamente con ninguna opción (sin mayúsculas ni acentos); Enter sobre esa fila emite `create` una sola vez y cierra la lista.
- Si el valor elegido ya no está en `options` se muestra `selectedLabel` o la última etiqueta elegida.

### NebulaMultiSelect, NebulaTagInput y NebulaCascader

- `NebulaMultiSelect` elige varios valores de una lista conocida y los muestra como etiquetas dentro del campo; `NebulaObjectPicker` sigue siendo la opción para elegir en una ventana con filas ricas. Backspace con el cursor al inicio quita la última etiqueta; ← recorre las etiquetas y Supr o Backspace quitan la enfocada.
- `NebulaTagInput` captura etiquetas libres con Enter o pegando varias separadas por `separators`. Reglas vigentes, en este orden: vacía (se descarta en silencio), `maxLength` (`too-long`), duplicada sin distinguir mayúsculas (`duplicate`, salvo `allowDuplicates`; se conserva la primera grafía y los acentos sí distinguen), `max` (`max`) y por último `validate` de la aplicación; un motivo propio que no es clave del diccionario se muestra tal cual. Un pegado sin separadores se inserta como texto.
- `NebulaCascader` recibe el árbol completo en `options` (sin carga perezosa) y solo emite al elegir una hoja; los nodos intermedios abren el nivel siguiente. Una ruta que no existe o que termina en un nodo intermedio se muestra vacía.

### NebulaRating, NebulaOtpInput y NebulaFileUpload

- `NebulaRating` con `mode="levels"` usa `levelLabels` si su longitud es `max`; si no, muestra «Nivel n» del diccionario. No hay medias estrellas.
- `NebulaOtpInput` mantiene el código contiguo: enfocar una casilla posterior a la primera vacía lleva el foco a esa vacía. La primera casilla lleva `autocomplete="one-time-code"`.
- `NebulaFileUpload` solo muestra estados y avisa con eventos: sin una aplicación que envíe y actualice `files`, la zona y la lista no tienen efecto real. `accept` admite extensiones (`.pdf`, sin mayúsculas, por el final del nombre) y MIME (`image/png`, `image/*`); `maxFiles` cuenta los `files` ya listados más la selección; un archivo de 0 bytes se acepta; el tamaño se escribe con `formatNumber` y unidades de base 1024 según la región activa. Los estados salen de `resolveStatus` (`en-cola`, `subiendo`, `completado`, `fallido`). El registro de iconos suma `file`.

### Campo, sección y solo lectura

| Componente | Props | Slots |
|---|---|---|
| `NebulaFormField` | `label`, `id` (se genera si falta), `hint`, `error`, `required` | por defecto, con `{ id, describedBy, invalid }`. El control del slot debe recibir `id`, `aria-describedby` y `aria-invalid` |
| `NebulaFormSection` | `title`, `description`, `showDescription` (`false`), `columns` (1 a 3, por defecto 1; fuera de rango se limita; una columna por debajo de 640 px) | por defecto (campos) |
| `NebulaReadonlyField` | `label`, `value` (`string`\|`number`\|`Date`\|`null`) | ninguno. Números y fechas siguen la región activa; `null`, sin valor, cadena vacía o fecha no válida muestran «Sin valor» |

No emiten eventos. Los tipos de props se exportan como `NebulaFormFieldProps`, `NebulaFormSectionProps` y `NebulaReadonlyFieldProps`.

`NebulaField`, `NebulaSelect` y `NebulaDatePicker` generan su propio `id`. Para que una etiqueta externa (la de `NebulaFormField`) quede asociada, se les pasa `id` (sustituye al generado y a sus ids derivados), `describedBy` (`aria-describedby` del control; `NebulaSelect` y `NebulaDatePicker` lo concatenan con el id de su propio mensaje de error, éxito o ayuda) e `invalid` (`aria-invalid` y aspecto de error, sin mensaje propio). `NebulaCheckbox` y `NebulaSwitch` reciben esos atributos directamente en su botón.

### Acciones del formulario y autoguardado

| Componente | Props | Eventos | Slots |
|---|---|---|---|
| `NebulaFormActions` | `dirty`, `saving`, `disabled` (`false`) | `save`, `cancel` | `extra` |
| `NebulaAutosaveIndicator` | `status` (`AutosaveStatus`: `idle`\|`saving`\|`saved`\|`error`), `savedAt` (`Date`), `enabled` (`true`) | `retry` | ninguno |

- `NebulaFormActions` es una barra de vidrio fija al pie (capa `--z-form-actions`) con un espaciador en flujo de su mismo alto y, mientras está montada, reserva como `scroll-padding-bottom` su alto medido en la raíz y en los contenedores con scroll propio que la contienen, para que no tape el foco. Guardar se deshabilita sin `dirty`, con `saving` o con `disabled`; Cancelar, con `saving` o `disabled`. No envía ni guarda: solo emite. Dentro de `NebulaAppContainer` ocupa solo el área de contenido; si hay varias visibles se apilan y la reserva es la suma de sus altos.
- `NebulaAutosaveIndicator` solo muestra el estado y emite `retry` (botón «Reintentar» en `error`); la aplicación guarda y persiste. `saving`, `saved` y `error` usan los sub-estados `guardando`, `guardado` y `fallido` de `resolveStatus`. La hora de `savedAt` aparece solo en `saved` y sigue la región activa. Con `idle` o un valor desconocido quedan vacías las regiones vivas; con `enabled="false"` no pinta nada.

Los tipos se exportan como `NebulaFormActionsProps`, `NebulaAutosaveIndicatorProps` y `AutosaveStatus`.

### Formulario declarativo

| Componente | Props | Eventos | Slots |
|---|---|---|---|
| `NebulaForm` | `label` (nombre accesible), `schema` (`FormSchema`), `modelValue`, `sanitize` (`true`), `readonly`, `showActions` (`false`), `saving` | `update:modelValue`, `submit` (modelo normalizado), `cancel`, `invalid` (`FormError[]`) | por defecto, después de las secciones |

Esquema: `{ sections: [{ id, title, description?, showDescription?, columns?, fields: [{ name, label, control, required?, hint?, options?, rules?, visibleWhen? }] }] }`. `control` es `text`, `number`, `email`, `textarea`, `select`, `checkbox`, `switch` o `date` (valor ISO `YYYY-MM-DD`). `options` usa `SelectOption`. `name` identifica el valor en el modelo y no se repite.

Reglas (`rules`): `required` (falla con `undefined`, `null`, cadena vacía o `false`), `minLength`, `maxLength`, `min`, `max`, `pattern` (`RegExp`) y `validate(value, model)`, que devuelve el texto del error o `undefined`. Un campo opcional vacío no evalúa las reglas de longitud, rango ni formato. Un campo con `visibleWhen(model)` falso no se pinta ni se valida; su valor se conserva en el modelo.

Valores: el formulario trabaja sobre una copia de `modelValue`. Si el modelo llega o se recarga después de montar, `dirty` lo sigue comparando con la copia inicial hasta que la aplicación llame a `markPristine()`. Mientras se escribe emite el valor tal cual; al salir del campo y al enviar lo sanea y convierte los `number` (vacío queda `undefined`). `select`, `checkbox` y `switch` validan al cambiar; `date`, al salir del campo, se haya abierto o no el calendario. Un número mal escrito (`1e`) da el error «Escribe un número válido.» y bloquea el envío; Cancelar vacía la caja. Con `saving`, ni Enter ni `requestSubmit()` envían. Con errores no emite `submit`: emite `invalid`, muestra un resumen con un enlace por campo y enfoca el primero.

Saneo: en cadenas quita caracteres de control (salvo salto de línea y tabulación), el marcado HTML y los espacios extremos. Cuenta como marcado, siempre que esté cerrado: comentarios (`-->`) y declaraciones; elementos HTML o SVG conocidos cuyos atributos tienen forma válida; las etiquetas con manejadores `on*` o con `javascript:`; y las de elementos con atributos de URL o de estilo o que absorben el contenido siguiente (`script`, `iframe`, `svg`, entre otros). Ante un `<` sin cierre no se borra nada: se neutraliza con un espacio (`precio<base` queda `precio< base`, `<!-- nota` queda `< !-- nota`) para que el navegador no lo lea como etiqueta ni comentario. El texto cerrado que solo se parece a una etiqueta se conserva (`a<b y c>d`, `<ana@x.com>`). Recorre objetos planos y arreglos. **Al enviar se sanea el modelo completo, incluidas las claves que no están en el esquema** (las que llegan en `modelValue`, por ejemplo identificadores o contenido que edite el slot); si alguna debe conservar HTML, hay que usar `sanitize="false"`. Es de presentación: **no sustituye la validación ni el escape en el servidor**.

`showActions` añade `NebulaFormActions`: Guardar envía el formulario, Cancelar restaura la copia inicial. La copia inicial se toma al montar; la aplicación llama al método expuesto `markPristine()` después de guardar o cargar datos (tras `await nextTick()` si acaba de reasignar `modelValue`). `markPristine()` también limpia los errores y el resumen. Los cambios se comparan ya normalizados, y un valor ausente equivale a `null`, `""` o `false`.

`readonly` muestra cada campo como `NebulaReadonlyField` y no tiene acciones ni envío. Tipos exportados: `NebulaFormProps`, `FormSchema`, `FormSectionDef`, `FormFieldDef`, `FormRules`, `FormControl`, `FormModel` y `FormError`.

## Tablas

| Componente | Props | Eventos | Slots |
|---|---|---|---|
| `NebulaTable` | `columns` (`TableColumn[]`), `rows`, `rowKey`, `ariaLabel`, `sort` (`TableSort`), `manualSort`, `selectable`, `selected`, `expandable`, `expanded`, `totals`, `stickyHeader`, `maxHeight` (`24rem`), `loading`, `region` | `update:sort`, `update:selected`, `update:expanded`, `row-click`, `row-contextmenu` | `cell-<key>` (`row`, `value`), `header-<key>` (`column`), `row-actions` (`row`), `expanded` (`row`), `empty` |
| `NebulaPagination` | `total`, `page` (1), `pageSize` (5), `pageSizeOptions` (5, 8, 12), `jump`, `region` | `update:page`, `update:pageSize` | - |
| `NebulaTableToolbar` | `search`, `quickFilters` (`QuickFilter[]`), `activeFilters`, `bulkActions` (`BulkAction[]`), `selectedCount`, `density`, `region` | `update:search`, `search`, `update:activeFilters`, `update:density`, `bulk-action` | - |
| `NebulaColumnChooser` | `columns` (`ColumnChoice[]`) | `update:columns`, `change` (`ColumnSelection`), `reset` | - |
| `NebulaFilterChips` | `filters` (`FilterChip[]`) | `remove`, `clear` | - |
| `NebulaQueryBuilder` | `modelValue` (`QueryGroup`), `fields` (`QueryField[]`), `maxDepth` (4), `region` | `update:modelValue` | - |

- `sort`, `selected` y `expanded` admiten `v-model`; sin enlazar, la tabla conserva su propio estado.
- La tabla ordena las filas recibidas y además emite `update:sort`; `manual-sort` apaga el orden local.
- `totals` es un objeto por clave de columna que aporta la aplicación; la tabla no suma. `format` debe tolerar `row` ausente porque también da formato a los totales.
- La casilla de cabecera alterna solo las filas recibidas y conserva la selección de otras páginas.
- A 720 px o menos se presenta como tarjetas, con un desplegable para ordenar; `sticky-header` no aplica en ese modo.

- `NebulaPagination`: `page` y `page-size` admiten `v-model`. Con menos de 5 filas solo muestra el total. Si el total baja emite la última página válida; con total 0 no toca la página. Cambiar el tamaño vuelve a la página 1. Un `pageSize` ajeno a `pageSizeOptions` se añade a la lista.
- `NebulaTable`: `rowKey` debe existir y ser único; las filas sin él o repetidas usan un identificador por posición en `selected` y `expanded`, y se avisa en consola.
- `NebulaTableToolbar`: `search`, `active-filters` y `density` admiten `v-model`. No cambia la densidad global: la aplicación decide. Las acciones masivas aparecen con `selectedCount` mayor que 0.
- `NebulaColumnChooser`: `columns` va en el orden actual y admite `v-model`; se reordena con los botones subir y bajar o arrastrando el asa (Escape cancela). `locked` y la última visible no se pueden ocultar. No persiste nada: `reset` pide a la aplicación restaurar su valor inicial.
- `NebulaFilterChips`: `value` llega ya formateado; «Limpiar todo» aparece con dos o más filtros.
- `NebulaQueryBuilder`: admite `v-model` y nunca muta el árbol recibido; la raíz es el nivel 1. Operadores: texto `contains`, `eq`, `neq`; número `eq`, `neq`, `gte`, `lte`; enumeración `eq`, `neq`; fecha `eq`, `before`, `after` (valor ISO). Cambiar de campo reinicia operador y valor. A 720 px o menos (pantalla completa) o con un contenedor de menos de 480 px (ventana) muestra un resumen y edita un borrador en un panel: solo «Aplicar» emite, y un valor vacío no lo bloquea.

## Listas y árbol

| Componente | Props | Eventos / slots |
|---|---|---|
| `NebulaList` | `items` (`{ id, title, subtitle?, meta?, metaNumeric?, status?, disabled? }`), `label`, `modelValue` (`string[]`), `selectable` (`none`\|`single`\|`multiple`), `loading`, `dragging` (id de la fila que se resalta) | `update:modelValue`, `activate(id)`. Slots `avatar` y `actions` (`{ item }`); `actions` solo sin selección. Expone `rows()` y `focus()` |
| `NebulaListItem` | `title`, `subtitle`, `meta`, `metaNumeric` (por defecto, si `meta` es número), `selected`, `disabled`, `clickable` | `click` (solo con `clickable`). Slots `avatar`, `status`, `actions` |
| `NebulaDescriptionList` | `items` (`{ term, value, numeric? }`), `columns` (1 a 3; en móvil siempre 1) | slot `value` (`{ item, index }`) |
| `NebulaTree` | `nodes` (`{ id, label, children?, hasChildren?, disabled? }`), `label`, `modelValue` (id), `expanded` (ids), `loadChildren(node)` | `update:modelValue`, `update:expanded`, `activate(node)` (clic, Enter o Espacio en un nodo habilitado), `load-error(node, error)`. Slot `node` (`{ node, level, expanded, selected }`), sin controles |
| `NebulaTreeSelect` | `nodes`, `label`, `modelValue` (id), `loadChildren(node)`, `selectedLabel`, `placeholder`, `hint`, `required`, `error`, `disabled` | `update:modelValue` (`null` al limpiar), `load-error(node, error)` |
| `NebulaTransfer` | `items` (`{ id, label, disabled? }`), `modelValue` (ids asignados, en su orden), `titles` (`[disponibles, asignados]`) | `update:modelValue` |
| `NebulaEmptyState` | `title`, `description`, `variant` (`empty`\|`no-results`\|`error`), `announce` (`role="status"`) | slot `action` |
| `NebulaSortableList` | `modelValue` (`{ id, label }[]`), `label`, `disabled`, `maxHeight` | `update:modelValue`, `reorder({ id, from, to })` |

- `NebulaList` sin selección es una lista con acciones por fila; con selección es un `listbox` (flechas, `Home`, `End`, Espacio selecciona, Enter o doble clic activan) y no admite acciones, porque una `option` no admite controles. `status` es un id del [catálogo de sub-estados](catalogo-subestados.md); uno desconocido no pinta estado.
- `NebulaTree` sigue el patrón Tree View de WAI-ARIA (flechas, `Home`, `End`, Enter, Espacio y `*`). Funciona con o sin `v-model:expanded`. Los hijos cargados se guardan hasta que cambia la prop `nodes`; un fallo deja el nodo contraído y expandirlo otra vez reintenta. Un nodo deshabilitado no se selecciona, pero se puede expandir.
- `NebulaTreeSelect` elige un solo nodo de cualquier nivel, con carga diferida. No confundir con `NebulaCascader` (elige una hoja por columnas y devuelve la ruta) ni con `NebulaObjectPicker` (lista plana, selección múltiple con búsqueda). Conserva entre aperturas la expansión y los hijos cargados hasta que cambia `nodes`; `selectedLabel` es el texto de un valor cuyo nodo aún no está cargado. Con un viewport de 720 px o menos abre a pantalla completa; con un contenedor de menos de 480 px, en una ventana; en otro caso, en un panel bajo el campo que cierra con clic fuera, Tab o Escape.
- `NebulaTransfer`: Enter o doble clic mueven un elemento. Los ids de `modelValue` ajenos a `items` se conservan. Los asignados se reordenan arrastrando el asa o, con uno solo seleccionado, con los botones subir y bajar. El contador de cada lista es «elementos en la lista de elementos totales». En móvil las listas se apilan.
- `NebulaSortableList`: por teclado, en el asa, Espacio (o Enter) toma y suelta, las flechas mueven y Escape o salir con Tab cancelan; solo al soltar se emite. Los botones mover arriba y abajo son la alternativa de un toque. Con `maxHeight` (un valor derivado de tokens) y contenido que no cabe aparece «Reordenar lista», solo en móvil (pantalla completa, viewport de 720 px o menos) o con un contenedor de menos de 480 px (ventana).
- Ids repetidos: `NebulaTree` y `NebulaTransfer` muestran solo la primera aparición y `NebulaSortableList` conserva todas las filas; los tres avisan en consola.
- Dentro de un diálogo, el primer Escape cierra o cancela lo interno (panel, arrastre o elemento tomado) y el diálogo sigue abierto.

## Carcasa

| Componente | Props | Eventos / slots |
|---|---|---|
| `NebulaSidebar` | `groups` (`{ label, items }[]`; cada ítem `{ id, label, icon?, children?, disabled?, navigable? }`), `activeId`, `floating`, `collapsed`, `search` | `select(item)`, `update:collapsed`, `update:search`. Slot `brand` (`{ collapsed }`) |
| `NebulaTopbar` | `crumbs` (`{ id?, label, href? }[]`, solo ancestros), `title`, `mobile`, `searchId`, `shortcutHint`, `search`, `searchPlaceholder` (por defecto, el del diccionario) | `update:search`, `menu-click`, `search-submit(query)`, `crumb-click(crumb, index, event)`. Slots `title`, `actions`, `user`, `search-results` (`{ query }`) |
| `NebulaTabStrip` | `tabs` (`{ id, title, icon?, parent?, closable? }[]`), `active`, `collapsedGroups` (`Record<string, boolean>`) | `update:tabs`, `update:active`, `update:collapsedGroups`, `close(id)`, `close-others(id)`, `close-right(id)` |
| `NebulaAppContainer` | `nav`, `resolveTab(item)`, `activeNavId`, `tabs`, `active`, `collapsedGroups`, `sidebarCollapsed` | `navigate(item)`, `crumb-click(crumb, index, event)`, `update:tabs`, `update:active`, `update:collapsedGroups`, `update:sidebarCollapsed`. Slots por defecto (`{ tabs, active }`), `title`, `sidebar`, `topbar`, `tabs` |

- `NebulaSidebar` pinta hasta `NAV_MAX_DEPTH` (3) niveles y avisa en consola de lo que queda fuera. `navigable` vale `true` en las hojas y `false` en los agrupadores; un agrupador navegable emite `select` y se expande con su botón aparte. La búsqueda ignora mayúsculas y acentos. Contraída muestra iconos y abre la rama en un menú; `floating` ignora `collapsed`. No registra atajos globales.
- `NebulaTopbar` usa un `h1` con `title` salvo que se pase el slot. El buscador es un `NebulaSearchInput`. El panel de resultados aparece con texto y el foco dentro del buscador; el primer Escape lo cierra sin borrar y el siguiente limpia. `mobile` muestra el botón de menú y oculta las migas. Con `searchId` se distinguen dos barras en la misma página.
- `NebulaTabStrip` cierra con el botón, el clic central, Supr o el menú de pestaña (clic derecho, Shift+F10 o tecla de menú); `closable: false` impide cerrarla. Las flechas, Inicio y Fin activan. Cerrar una madre cierra sus detalles, también los `closable: false`. Al cerrar la activa sin madre ni anterior se activa la siguiente. Con ids repetidos pinta la primera, avisa en consola y cerrar quita solo esa. Por debajo de 30 rem de ancho muestra solo la activa.
- `NebulaAppContainer` conecta las tres piezas por `provide`/`inject` (`useShell()` devuelve `undefined` fuera de él); una prop explícita en una pieza gana al contexto. No monta `NebulaProvider`. En móvil la barra lateral pasa a un panel modal y en tableta arranca contraída. La miga de la lista madre lleva su `id` y al pulsarla activa esa pestaña. Una pieza con una prop explícita no escribe ese valor en la carcasa. `resolveTab` que devuelve `null` no abre pestaña.

## Navegación y menús

| Componente | Props | Eventos / slots |
|---|---|---|
| `NebulaTabs` | `items` (`{ id, label, icon?, disabled? }[]`), `modelValue` | `update:modelValue`. Slot `panel-<id>` |
| `NebulaBreadcrumb` | `items` (`{ id?, label, href? }[]`, solo ancestros), `current`, `navigate(item)`, `label`, `interactive`, `collapse` (`true` por defecto) | `item-click(item, index, event)` |
| `NebulaSteps` | `steps` (`{ id, label, description?, error? }[]`), `current` (índice desde 0) | - |
| `NebulaAccordion` | `items` (`{ id, title, disabled? }[]`), `modelValue` (ids abiertos), `multiple` | `update:modelValue`. Slot `panel-<id>` |
| `NebulaDropdown` | `items` (`MenuItem[]`), `label`, `icon`, `align` (`left`\|`right`), `disabled`, `title` | slot por defecto (texto del botón) |
| `NebulaSplitButton` | `items` (`MenuItem[]`), `label`, `icon`, `disabled`, `variant` (`filled`\|`bordered`) | `click` (solo la acción principal) |
| `NebulaLink` | `href`, `external`, `target` | slot por defecto y `link` (`{ attrs, content, external }`) |
| `NebulaPageHeader` | `title`, `status` (`{ id, label? }`), `breadcrumb` (`{ id?, label, href? }[]`, solo ancestros), `headingLevel` (`1`\|`2`, `1` por defecto) | slots `actions`, `status`, `breadcrumb` |
| `NebulaAnchorNav` | `items` (`{ id, label }[]`), `offset` (px bajo cabeceras fijas, `0` por defecto) | - |

- `NebulaTabs` monta solo el panel activo. Las flechas, Inicio y Fin activan y saltan las deshabilitadas, y la tira se desplaza hasta la activa. Con `id` repetidos pinta solo la primera y avisa en consola.
- `NebulaBreadcrumb` enlaza los `href` relativos, `http` y `https`; lo demás es texto, salvo con `interactive` y un `id` o un `href`. Con `navigate`, el clic simple se delega en él. Con 720 px o menos y más de dos elementos muestra el primero, «…» y el último; `collapse: false` lo evita. `NebulaTopbar` la usa para sus migas.
- `NebulaSteps` marca completados los anteriores a `current`, actual el de `current` y con error el que lleve `error`, que prevalece. Los pendientes no tienen tono.
- `NebulaAccordion` abre una sección a la vez salvo con `multiple`; lo cerrado queda `inert`.
- `NebulaDropdown` y `NebulaSplitButton` usan el servicio de menú: solo hay un menú abierto, que nunca cubre su disparador. Las etiquetas largas se parten en varias líneas. Se cierra al hacer scroll o cambiar el tamaño de la ventana.
- `NebulaLink` marca externo un `href` `http` o `https` que resuelve a otro origen salvo que `external` diga otra cosa, con `target="_blank"` suma `noopener noreferrer` al `rel` recibido y no emite `href` para `javascript:`, `vbscript:` ni `data:`. Con el slot `link` se aplica `attrs` al enlace propio y se pinta `<component :is="content" />` dentro.
- `NebulaPageHeader` toma tono, icono y texto del sub-estado `status.id`; `label` solo cambia el texto. Un id fuera del catálogo avisa en consola y, con `label`, pinta una insignia informativa. Con la carcasa, que ya pone el `h1`, usa `headingLevel: 2`. Con 720 px o menos las acciones bajan bajo el título.
- `NebulaAnchorNav` marca con `aria-current="location"` la primera sección visible según el orden de `items`, o la última al final del desplazamiento; la elegida en el índice se mantiene hasta que el usuario vuelve a actuar. Observa también las secciones montadas después. Al elegir un enlace desplaza (sin animación con movimiento reducido), enfoca la sección y actualiza el hash con `replaceState`.

## Retroalimentación

| Componente | Props | Eventos / slots |
|---|---|---|
| `NebulaAlert` | `tone` (`NebulaTone`; `info` por defecto), `title`, `dismissible` | `dismiss`. Slots por defecto (texto) y `action` |
| `NebulaBanner` | `tone`, `modelValue`, `dismissible` (`true` por defecto) | `update:modelValue`, `dismiss`. Slots por defecto y `action` |
| `NebulaResult` | `variant` (`success`\|`403`\|`404`\|`500`\|`offline`), `title`, `description` | slots `extra` y `actions` |
| `NebulaConfirm`, `NebulaPrompt` | sin props: se piden con `confirm()` y `prompt()` y los monta `NebulaProvider` | - |
| `NebulaStatusDot` | `tone`, `substate`, `label` | - |
| `NebulaCounterBadge` | `value`, `max` (99), `tone` (`error`), `showZero`, `label` (admite `{n}`) | slot por defecto (el control sobre el que se monta) |
| `NebulaTag` | `tone` (`info`), `substate`, `icon` | slot por defecto (texto) |
| `NebulaChip` | `tone`, `substate`, `selected`, `selectable`, `removable`, `disabled`, `label` | `update:selected`, `remove`. Slot por defecto (texto) |
| `NebulaSkeletonGroup` | `kind` (`list`\|`card`\|`table`\|`form`), `rows` (3), `label` | - |
| `NebulaProgressRing` | `value` (0 a 100), `tone` (`info`), `size` (`sm`\|`md`\|`lg`), `label` | - |
| `NebulaNotificationCenter` | `items`, `maxItems` | `read`, `read-all`, `remove` |

- `NebulaTone` es `success`, `info`, `warning` o `error`; un valor desconocido se trata como `info`. `warning` y `error` se anuncian con `role="alert"` y los otros dos con `role="status"`.
- `NebulaAlert` solo emite `dismiss`: la aplicación decide si lo retira.
- `NebulaBanner` es `sticky`; colócalo como primer hijo del contenedor de la página. Al cerrarlo se oculta aunque no haya `v-model`, y con el mismo `modelValue` no reaparece.
- Con `substate` (clave del [catálogo](catalogo-subestados.md)), tono, icono y texto salen del sub-estado y `tone` se ignora; una clave desconocida se muestra como información con la propia clave de texto. `label` (punto de estado) o el slot (etiqueta y chip) sustituyen solo el texto. Sin `substate`, `label` ni slot, `NebulaStatusDot`, `NebulaTag` y `NebulaChip` muestran el nombre del tono (Éxito, Información, Advertencia, Error), de modo que el botón de quitar del chip siempre tiene nombre.
- `NebulaCounterBadge`: con 0 no hay burbuja (`showZero` la pinta); sobre `max` muestra «99+»; un valor negativo, no entero o no finito no muestra burbuja ni texto. El lector de pantalla oye el valor real.
- `NebulaChip` es controlado: la selección solo cambia si la aplicación actualiza `selected`. Suprimir o Retroceso lo quitan si es `removable`; al retirarlo, la aplicación decide dónde queda el foco. `label` da nombre al botón de quitar y, si falta, se toma del texto pintado.
- `NebulaSkeletonGroup` es `role="status"` con «Cargando»; `rows` repite filas en lista, tabla y formulario y nunca baja de 1. Un `kind` desconocido se pinta como lista.
- `NebulaProgressRing` recorta `value` a 0–100 (no finito es 0) y formatea el porcentaje según la región.
- `NebulaNotificationCenter` sin `items` usa el historial de la librería y lo actualiza; con `items` solo emite y la aplicación actualiza la lista. `maxItems` limita las filas, no el contador. La hora usa el formato regional y se omite si `createdAt` no es un número que dé una fecha válida. La bandeja se monta en `body` sobre la capa flotante compartida, alineada a la derecha de la campana. Escape, Tab fuera, el clic fuera o la campana la cierran; una ventana modal abierta encima la conserva y Escape cierra primero la ventana.
- `NebulaResult` toma tono, icono y textos de la variante; una desconocida se muestra como `500`. `title` y `description` sustituyen a los del diccionario.

## Superficies

| Componente | Props | Slots |
|---|---|---|
| `NebulaCard` | `title`, `variant` (`card`\|`simple`), `padded`, `columns` (1–3), `flush` | por defecto, `head` |
| `NebulaDialog` | `modelValue`, `title`, `size` (`sm`\|`md`\|`lg`; `md` por defecto), `describedby` (id del texto que describe el diálogo) | por defecto, `footer` |
| `NebulaFloatingWindow` | las de `NebulaDialog` sin `describedby`; arrastrable por la cabecera y redimensionable; un menú en la cabecera la mueve (izquierda, centro, derecha) y cambia su tamaño (`sm`, `md`, `lg`) sin arrastrar | por defecto, `footer` |

Ambas son modales: escalan desde el último punto de interacción, atrapan el foco y cierran con Esc o con clic en el fondo. Los anchos salen de `--window-w-sm`, `--window-w-md` y `--window-w-lg`; a 640 px o menos ocupan todo el ancho disponible. `NebulaDialog` sustituye al antiguo modal y `NebulaFloatingWindow` al modal con `floating`; la prop `width` pasa a ser `size`.

## Panel lateral, superficie anclada y menú contextual

| Componente | Props | Eventos | Slots |
|---|---|---|---|
| `NebulaDrawer` | `modelValue`, `side` (`left`\|`right`; `right` por defecto y para cualquier otro valor), `title` (encabezado y nombre accesible), `width` (`--window-w-sm` por defecto) | `update:modelValue`, `close` | por defecto, `header`, `footer` |
| `NebulaPopover` | `modelValue`, `placement` (`top`\|`bottom`\|`left`\|`right`; `bottom` por defecto), `offset` (8), `anchor` (ancla externa sin slot `trigger`), `dismissible` (`true`) | `update:modelValue` | `trigger` (`{ open, toggle }`), por defecto |
| `NebulaContextMenu` | `items` (`MenuItem[]` o función como la de `v-ctx`), `title`, `disabled` | `open`, `close` | por defecto (área sensible) |

- `NebulaDrawer` es modal: atrapa el foco, cierra con Esc, con el velo o con su botón, y devuelve el foco a quien lo abrió. A 320 px ocupa todo el ancho.
- `NebulaPopover` no es modal ni atrapa el foco. Se voltea al lado opuesto si no cabe. El primer elemento enfocable del slot `trigger` recibe `aria-expanded` y `aria-controls`; al abrirse con `trigger`, el foco pasa a la superficie, y Tab desde el último elemento la cierra y sigue desde el disparador. Esc y el botón de cerrar devuelven el foco; el clic fuera no. Con `dismissible` en `false` no cierra sola. El nombre accesible se sustituye con `aria-label`.
- `NebulaContextMenu` abre el mismo menú que `v-ctx` (lo dibuja `NebulaGlassMenu`, montado por `NebulaProvider`) y respeta el menú nativo en campos de texto. El área recibe `tabindex="0"` solo si su contenido no es enfocable.

## Hoja inferior, vista ampliada y ayuda de atajos

| Componente | Props | Eventos | Slots |
|---|---|---|---|
| `NebulaBottomSheet` | `modelValue`, `title` (encabezado y nombre accesible), `closeThreshold` (fracción de la altura; 0.4) | `update:modelValue` | por defecto, `footer` |
| `NebulaLightbox` | `modelValue`, `images` (`LightboxImage[]`: `src`, `alt`, `caption?`, `mimeType?`), `index` (posición en `images`; admite `v-model:index`) | `update:modelValue`, `update:index`, `invalid-source` (índice) | `caption` (`{ image, index }`) |
| `NebulaHotkeysHelp` | `modelValue`, `items` (`Hotkey[]`, sustituye al registro), `scope` (filtra el registro), `title` | `update:modelValue` | - |

- Las tres son modales: atrapan el foco, cierran con Esc, con el velo o con su botón, y devuelven el foco a quien las abrió.
- `NebulaBottomSheet` es una hoja pegada abajo con viewport de 720 px o menos y un panel centrado sin asa en pantallas mayores. Se cierra al bajar el asa más de `closeThreshold` de su altura o al soltarla con más de 0.5 px/ms; si la aplicación no cambia `modelValue`, vuelve a su sitio.
- `NebulaLightbox` solo muestra imágenes: decide por `mimeType` y, sin él, por `data:image/` o la extensión (`png`, `jpg`, `jpeg`, `gif`, `webp`, `avif`, `svg`). Lo demás se omite y se avisa con `invalid-source`; el contador cuenta solo las válidas. Las flechas no dan la vuelta. Una imagen sin `alt` se trata como decorativa y avisa en consola.
- `NebulaHotkeysHelp` agrupa por `scope` (los generales primero) y separa cada combinación por `+` o espacio y dibuja las teclas con `NebulaKbd` (nombres y textos de `nebula.kbd.*` del diccionario). No enlaza el teclado: lo hace la aplicación.

## Administrador de ventanas y recorrido guiado

| Componente | Props | Eventos | Slots |
|---|---|---|---|
| `NebulaWindowManager` | `windows` (`WindowSpec[]`: `id`, `title`, `x?`, `y?`, `w?`, `h?`; admite `v-model:windows`), `minWidth` (240), `minHeight` (160) | `update:windows`, `focus` (id), `close` (id) | `title-<id>`, `window-<id>` (`{ window }`) |
| `NebulaTour` | `modelValue`, `steps` (`TourStep[]`: `target` como selector CSS, `title`, `text`), `index` (admite `v-model:index`) | `update:modelValue`, `update:index`, `finish`, `skip`, `step-missing` (índice) | `step` (`{ step, index, next, prev }`) |

- `NebulaWindowManager` ocupa el ancho y alto de su padre (mínimo `--window-min-h`) y mantiene cada ventana dentro. No son modales; la pulsada o enfocada pasa al frente. Se mueven por la barra de título o con las flechas sobre el título (8 px) y se redimensionan con el asa o con Mayús y flechas. Un menú en la cabecera mueve (izquierda, centro, derecha) y redimensiona (pequeño, mediano, grande) sin arrastrar. El anfitrión no es una capa: no tapa lo que hay debajo ni a los diálogos abiertos. Un `id` repetido se descarta con aviso. No hay minimizar ni maximizar.
- Con viewport de 720 px o menos, la ventana activa que no cabe se muestra a pantalla completa; si no es móvil y el contenedor mide menos de 480 px, la activa es una emergente centrada. En ambos casos es modal, sin mover ni redimensionar, y Esc la cierra. La geometría guardada no se pierde al recortar.
- `NebulaTour` resalta el elemento del paso y lo lleva a la vista. Las flechas cambian de paso desde el globo, Esc y «Omitir» emiten `skip`, y el foco vuelve a quien lo abrió. Un paso sin elemento o no visible se salta con `step-missing`.
- El globo de `NebulaTour` queda anclado si cabe; si no, ocupa la pantalla en móvil o es una emergente centrada cuando el contenedor del componente mide menos de 480 px.

## Indicadores

| Componente | Props |
|---|---|
| `NebulaBadge` | `tone` (`success`\|`info`\|`warning`\|`error`; por defecto `info`), `status` (sub-estado del catálogo: fija tono, icono y texto), `icon`, `size` (`sm`\|`md`). Siempre icono + texto + color; el texto numérico es tabular. |
| `NebulaProgress` | `value`, `tone` (`primary` es énfasis sin estado; `warning`, `error` y `success` pintan icono y texto accesible), `thick`, `label` |
| `NebulaAvatar` | `name`, `hue`, `size` (por defecto `--avatar-size`) |
| `NebulaAvatarStack` | `people` (`{ name, hue? }[]`), `max`, `size` (por defecto `--avatar-size`); el contador «+N» es tabular |
| `NebulaSkeleton` | `w`, `h`, `r` |
| `NebulaLoader` | `size` (por defecto `--loader-size`), `mode` (`loading`\|`static`\|`hover`), `label` (por defecto `nebula.loader.label`; en `static` y `hover` el nombre es `nebula.loader.brand`) |
| `NebulaIcon` | `name`, `size`, `stroke` (2.5 por defecto), `filled` |

Nombres del registro de iconos: los de base son alias cortos en minúsculas según su uso (`home`, `trash`, `addcircle`); los de sub-estados conservan el nombre de Lucide en kebab-case (`calendar-clock`). `registerIcons` acepta nombres propios y actualiza los `NebulaIcon` ya montados.

## Servicios montados por el provider

`NebulaProvider` (`ambient`, por defecto `true`) monta `NebulaGlassMenu`, `NebulaToastHost`, `NebulaConfirm`, `NebulaPrompt`, `NebulaTooltipHost`, el filtro `#nebula-goo` del isotipo y el fondo ambiental. Ver @docs/catalog/ui-services-directives.md.

## Gráficas

| Componente | Props |
|---|---|
| `NebulaAreaChart` | `labels`, `series` (`{ name, data, tone? }[]`), `height` (por defecto `--chart-area-h`), `unit`. Tolera series vacías, un punto, huecos y valores no finitos; el color de cada serie sale de la paleta compartida. El gráfico recibe foco con Tab: las flechas, Inicio y Fin recorren los puntos y muestran el valor; un resumen oculto con todos los valores lo enlaza `aria-describedby`; el nombre sale del diccionario (`nebula.chart.areaLabel`) |
| `NebulaBarChart` | `labels`, `a`, `b?`, `aName`, `bName?`, `height` (por defecto `--chart-h`), `dataToggle` (botón «Ver datos» con una tabla visible con los mismos valores; sin la prop no hay tabla). Valores no finitos o negativos cuentan como 0. Un resumen oculto con los valores de cada barra lo enlaza `aria-describedby`; el nombre sale del diccionario (`nebula.chart.barLabel`) |
| `NebulaDonutChart` | `items` (`{ label, value, color? }[]`; sin `color` cicla la paleta compartida), `center`, `sub`, `size` (por defecto `--donut-size`); los valores de la leyenda son tabulares |
| `NebulaSparkline` | `data`, `tone` (`up` usa éxito y `down` usa error, con icono de tendencia y texto accesible; sin `tone` es decorativa). Tamaño por `--spark-w` y `--spark-h` |
| `NebulaLineChart` | `categories`, `series` (`{ id, label, values, color?, axis?, pointColors? }[]`), `hiddenIds`, `ariaLabel`, `region`; evento `cursor`; slot `tooltip` |
| `NebulaStackedBarChart` | `categories`, `series`, `mode` (`absolute`, `percent`), `hiddenIds`, `dataToggle`, `ariaLabel`, `region`; evento `select`; slot `tooltip` |
| `NebulaHorizontalBarChart` | `items` (`{ id, label, value, color? }[]`), `sort`, `ariaLabel`, `region`; evento `select` |
| `NebulaComboChart` | `categories`, `bars`, `line`, `hiddenIds`, `ariaLabel`, `region`; evento `cursor`; slot `tooltip` |
| `NebulaGaugeChart` | `value`, `min`, `max`, `target`, `thresholds` (`{ upTo, label, color?, status? }[]`), `ariaLabel`, `region`; slot `center` |
| `NebulaFunnelChart` | `stages` (`{ id, label, value, color? }[]`), `ariaLabel`, `region`; evento `select` |
| `NebulaWaterfallChart` | `steps` (`{ id, label, value, kind?, color? }[]`), `ariaLabel`, `region`; evento `select` |
| `NebulaBulletChart` | `value`, `target`, `ranges`, `label`, `region` |
| `NebulaHeatmapChart` | `rows`, `cols`, `values` (`(number \| null)[][]`), `cellColors`, `ariaLabel`, `region`; evento `select({ row, col })`; slot `tooltip` |
| `NebulaTreemapChart` | `nodes` (`{ id, label, value, children?, color? }[]`), `ariaLabel`, `region`; evento `select(id)`; slot `tooltip` |
| `NebulaRadarChart` | `axes`, `series`, `max`, `hiddenIds`, `ariaLabel`, `region`; evento `select({ seriesId, axis })`; slot `tooltip` |
| `NebulaScatterChart` | `points` (`{ id, x, y, size?, color?, label? }[]`), `ariaLabel`, `region`; evento `select(id)`; slot `tooltip` |
| `NebulaCalendarHeatmap` | `year`, `days` (`{ date, value, color? }[]`), `ariaLabel`, `region`; evento `select(fecha)`; slot `tooltip` |
| `NebulaChartLegend` | `items` (`{ id, label, color? }[]`), `v-model` (ids activos), `orientation`, `minActive`, `ariaLabel`; slot `item` |

## Indicadores y proceso

| Componente | Props | Eventos y slots |
|---|---|---|
| `NebulaStat` | `label`, `value` (número o texto), `unit`, `trend` (`up`\|`down`\|`flat`), `tone` (cuatro tonos), `comparison` (`{ value, label }`), `series` (`number[]`), `format` (`Intl.NumberFormatOptions`), `region` | slots `icon` y `footer` |
| `NebulaTimeline` | `items` (`{ id, type, title, description?, at, icon?, tone?, substate?, stateLabel? }[]`), `region` | slot `item` (`{ item, index }`) |
| `NebulaStatusPipeline` | `stages` (`{ id, label, state?, stateLabel?, tone?, icon? }[]`), `current` | slot `stage` (`{ stage, index, current }`) |
| `NebulaApprovalTrail` | `entries` (`{ id, approver, at, decision, decisionLabel?, tone?, icon?, note? }[]`), `region` | - |
| `NebulaDiffViewer` | `fields` (`{ key, label, before?, after?, kind? }[]`, `kind`: `text`\|`number`\|`date`), `onlyChanges`, `region` | - |
| `NebulaActivityFeed` | `events` (`{ id, at, actor?, text, icon? }[]`), `region` | slot `event` (`{ event, index }`) |
| `NebulaCommentThread` | `comments` (`{ id, author, at, body, parentId?, attachments? }[]`), `attachments` (por defecto `true`), `pendingAttachments` (`UploadFile[]`), `mentions` y `mentionOptions` (`{ id, label }[]`), `v-model` (borrador), `v-model:replyDraft`, `v-model:replyingTo`, `maxLength`, `region` | eventos `submit(text, attachmentIds)`, `reply(parentId, text)`, `attach(file)`, `remove-attachment(id)`, `retry-attachment(id)`, `cancel-attachment(id)`, `mention-query(text)` |

`NebulaStat` calcula la variación como `(valor - base) / |base|` y la formatea como porcentaje con signo; con base cero, valor no numérico o resultado no finito muestra «—». El color de la tendencia lo decide el consumidor con `tone`: la flecha solo indica dirección y el texto («sube», «baja», «sin cambio») acompaña siempre. El sparkline (`series`) solo se dibuja con dos o más puntos finitos y es decorativo. El slot `footer` recibe contenido propio de la aplicación junto a la tendencia y la comparación.

`NebulaTimeline` es una lista ordenada que respeta el orden recibido; `type` es una cadena libre del consumidor y el nodo toma su `icon` (o un punto si falta o no está registrado) y su `tone`. Con `tone`, `substate` o `stateLabel` el estado se pinta con `NebulaTag`.

`NebulaStatusPipeline` es de solo lectura: horizontal en un contenedor ancho y vertical bajo 480 px. La etapa cuyo `id` es `current` lleva `aria-current="step"`; un `current` inexistente no marca ninguna.

`NebulaDiffViewer` compara cada campo por su valor completo, sin diferencia de caracteres: vacío es `undefined`, `null` o `''`; fechas se comparan por tiempo, objetos y arreglos por su JSON (sensible al orden de claves) y el resto con `Object.is`. Cada fila lleva el cambio (agregado, quitado, modificado o sin cambios) con icono y texto; `onlyChanges` oculta las filas sin cambios. En un contenedor de 480 px o menos cada fila se apila con su etiqueta visible. Un valor que no casa con su `kind` se muestra tal cual.

`NebulaActivityFeed` agrupa por día con la fecha local del navegador, el día más reciente primero («Hoy», «Ayer» o la fecha regional) y, dentro del día, el evento más reciente primero. Los eventos sin fecha válida se descartan y la prop no se modifica.

`NebulaCommentThread` solo muestra estados y avisa con eventos: no usa red ni almacenamiento y la aplicación guarda, conserva los archivos y limpia los borradores (el hilo no vacía `v-model` al enviar). El cuerpo es siempre texto; el token `@id` presente en `mentions` se pinta como `@etiqueta` y el resto queda literal. Al escribir `@` se emite `mention-query(texto)` y la aplicación responde con `mentionOptions`; la lista se maneja con flechas, Enter inserta y Escape cierra. Las respuestas a respuestas se agrupan bajo el comentario raíz y un `parentId` huérfano, propio o en ciclo deja el comentario en la raíz. Los adjuntos solo se eligen en el comentario nuevo (`attach` por archivo, `attachmentIds` son los completados de `pendingAttachments`); con `:attachments="false"` no hay selector ni listas. No hay adjuntos en respuestas, envío de solo adjuntos ni descarga de adjuntos publicados. El texto en blanco no emite `submit` ni `reply`, y el texto emitido va sin espacios al inicio ni al final. Un segundo envío del mismo texto (doble clic) se ignora hasta que el borrador cambie, ya sea porque la persona edita o porque la aplicación actualiza `v-model` (o `v-model:replyDraft` en una respuesta); sin `v-model` y sin editar, el mismo texto no se vuelve a emitir. Ctrl+Enter o Cmd+Enter envía desde el campo. `maxLength` (opcional) recorta el texto y muestra un contador en el comentario nuevo y en las respuestas; sin él no hay límite.

La librería no conoce estados de negocio. El consumidor define las etapas, los estados y su mapeo a uno de los cuatro tonos: cada `state` o `decision` se busca en el catálogo de sub-estados (`hasStatus`); si no existe se muestra la clave con tono información, y `tone`, `icon` y `stateLabel` o `decisionLabel` mandan sobre el catálogo. Siempre hay icono y texto además del color.

```vue
<NebulaStatusPipeline :stages="[{ id: 'a', label: 'Captura', state: 'completado' }, { id: 'b', label: 'Cierre', tone: 'warning', stateLabel: 'Con retraso' }]" current="b" />
```

## Disposición, impresión y documento

| Componente | Props | Eventos / slots |
|---|---|---|
| `NebulaDivider` | `orientation` (`horizontal`\|`vertical`), `label` | slot por defecto (etiqueta rica). `role="separator"` con `aria-orientation`; con etiqueta se nombra con ella |
| `NebulaStack` | `direction` (`vertical`\|`horizontal`), `gap` (1 a 9, índice de `--sp-N`; fuera de rango se acota, no numérico usa 4), `align`, `justify`, `wrap` | slot por defecto |
| `NebulaGrid` | `columns` (número o plantilla), `gap`, `minItemWidth` (`repeat(auto-fill, minmax(min(…, 100%), 1fr))`, manda sobre `columns`) | slot por defecto |
| `NebulaScrollArea` | `axis` (`y`\|`x`\|`both`), `maxHeight`, `label` (obligatoria) | evento `scroll`. Región con foco y teclado (sin `label` no se declara región y se avisa en consola); sombras de borde solo con desbordamiento en esa dirección |
| `NebulaKbd` | `keys` (`string[]`), `separator` (`+`) | slot por defecto (una sola tecla). `Ctrl`, `Shift`, `Alt`, `Meta`, `Enter`, `Escape` y flechas toman texto y nombre accesible del diccionario (`nebula.kbd.*`) |
| `NebulaPrintView` | `documentTitle`, `showButton` (`true`) | eventos `before-print` y `after-print`; slots por defecto (contenido) y `actions` (`{ print, printing }`) |
| `NebulaDocumentViewer` (`@miguelalrendon/ui/document-viewer`) | `src` (`string \| ArrayBuffer \| Uint8Array`), `page` (`v-model:page`), `scale` (1), `label` | eventos `update:page`, `load({ pages })` y `error(Error)`; slots `loading` y `error` (`{ error }`) |

`NebulaPrintView` no aplica un tema propio: al imprimir con su `print()` o su botón marca `<html>` con `data-nebula-printing`, fuerza `data-theme="light"` y oculta con `@media print` todo lo que no sea su contenido (ni ancestros ni descendientes), neutralizando el recorte de los ancestros; `afterprint`, un error de `print()` o desmontar restauran atributos, tema y título. Si el navegador no dispara `afterprint`, restaura 1 s después de que `print()` vuelva con la ventana enfocada, o al recuperar el foco. Imprimir desde el menú del navegador, sin pasar por el componente, **no aísla el contenido ni fuerza el tema claro**.

`NebulaDocumentViewer` solo abre PDF (ADR 0022). Está fuera de la raíz del paquete para que `pdfjs-dist` no pese a quien no lo use: se importa de `@miguelalrendon/ui/document-viewer` y la aplicación aporta el worker con `configurePdfViewer({ workerSrc })`. En Vite: `import workerSrc from 'pdfjs-dist/build/pdf.worker.min.mjs?url'`. Sin worker configurado el fallo de pdfjs cae en el slot `error`. Un documento corrupto, sin páginas o protegido con contraseña muestra el aviso de error; una página fuera de rango se acota y se emite `update:page`. El texto de la página actual va en un contenedor solo para lectores; un PDF escaneado, sin texto, declara «Esta página no tiene texto disponible» y no tiene otra alternativa. `page` y `scale` aceptan también texto numérico. Teclas con el visor enfocado: ←/→, RePág/AvPág, Inicio y Fin.

```vue
<script setup lang="ts">
import workerSrc from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import { NebulaDocumentViewer, configurePdfViewer } from '@miguelalrendon/ui/document-viewer'

configurePdfViewer({ workerSrc })
</script>

<template><NebulaDocumentViewer v-model:page="page" src="/contrato.pdf" /></template>
```

## Planeación

| Componente | Props | Eventos / slots |
|---|---|---|
| `NebulaGanttChart` (`@miguelalrendon/ui/gantt-chart` y raíz) | `tasks` (`{ id, name, start, end, progress?, dependencies? }[]`, fechas ISO `YYYY-MM-DD`), `viewMode` (`v-model:viewMode`: `day`\|`week`\|`month`, por defecto `week`), `readonly`, `region`, `label` | eventos `update:viewMode`, `task-change({ id, start, end })`, `task-select(id)`, `dependency-add({ id, dependsOn })`, `dependency-remove({ id, dependsOn })` y `error(reason)` |

`NebulaGanttChart` envuelve `frappe-gantt` (ADR 0023), que se carga con `import()` al montar; mientras tanto muestra un esqueleto y, si la carga falla, una alerta y `error('load-failed')`. Importarlo de la raíz no carga la biblioteca: solo `utils/lazy/gantt.ts` la referencia. El componente no muta `tasks`: el padre aplica `task-change`, `dependency-add` y `dependency-remove`.

- **Mover y redimensionar:** con el ratón se arrastra la barra o sus bordes y el cambio se emite al soltar (Escape durante el arrastre lo cancela). Con teclado, cada barra es un botón con nombre, fechas, avance y dependencias; flecha izquierda o derecha mueve la tarea un día, Alt más flecha cambia el fin, flecha arriba, abajo, Inicio y Fin recorren las barras y Enter o Espacio la eligen. Al elegir una barra aparece un panel con botones para mover la tarea, el inicio y el fin un día, sin arrastrar. Una región en vivo anuncia las fechas nuevas.
- **Dependencias:** se muestran como flechas. Se crean arrastrando el asa de la esquina inferior derecha de una barra hasta otra (la segunda pasa a depender de la primera) o con el selector «Depende de» del panel, y se quitan con el botón de cada dependencia. Un ciclo, una dependencia repetida o sobre sí misma no se crean y se reportan.
- **Datos hostiles:** una tarea con fecha inexistente o fin anterior al inicio, un id repetido o vacío se omiten (`invalid-task`); una dependencia a un id inexistente se ignora (`unknown-dependency`); un ciclo se rompe (`dependency-cycle`); más de 5 000 tareas o un rango de más de 3 650 días se recortan (`too-many-tasks`, `invalid-task`). El nombre se escapa antes de llegar a la biblioteca.
- **Región:** los encabezados, las fechas y el primer día de la semana salen de `region` (por defecto la activa); la escala semanal marca la semana donde empieza según la región.
- **Presupuesto:** la entrada estática pesa 34.82 kB de JS y 4.12 kB de CSS gzip; el fragmento diferido de `frappe-gantt`, 14.58 kB.

```vue
<script setup lang="ts">
import { NebulaGanttChart, type GanttTask, type GanttTaskChange } from '@miguelalrendon/ui/gantt-chart'

const tasks = ref<GanttTask[]>([{ id: 'a', name: 'Análisis', start: '2026-12-01', end: '2026-12-04' }])
const move = (change: GanttTaskChange) => {
  tasks.value = tasks.value.map((task) => (task.id === change.id ? { ...task, ...change } : task))
}
</script>

<template><NebulaGanttChart :tasks="tasks" @task-change="move" /></template>
```

| Componente | Props | Eventos / slots |
|---|---|---|
| `NebulaResourceScheduler` (`@miguelalrendon/ui/resource-scheduler` y raíz) | `resources` (`{ id, name }[]`), `events` (`{ id, resourceId, start, end, title }[]`, fecha-hora local ISO `YYYY-MM-DDTHH:mm[:ss]`), `view` (`v-model:view`: `day`\|`week`, por defecto `week`), `date` (`v-model:date`, fecha ancla ISO, por defecto hoy), `dayStartHour` (8), `dayEndHour` (18), `slotMinutes` (30), `region`, `label` | eventos `update:view`, `update:date`, `event-select(id)` y `error(reason)` |
| `NebulaOrgChart` (`@miguelalrendon/ui/org-chart` y raíz) | `nodes` (`{ id, parentId, name, title?, hue? }[]`), `expanded` (`v-model:expanded`, ids abiertos; por defecto todo abierto), `label` | slot `node` (`{ node, expanded }`: sustituye el avatar y el texto, por ejemplo con una foto), eventos `update:expanded`, `node-select(id)` y `error(reason)` |

`NebulaResourceScheduler` y `NebulaOrgChart` son HTML y CSS con roles ARIA (`grid` y `tree`), sin biblioteca externa ni carga diferida. Ninguno muta sus datos.

- **Agenda, vistas:** la vista día muestra una columna por ranura (20 de 30 minutos entre 08:00 y 18:00 por defecto) y la semana siete columnas, que empiezan en lunes o domingo según la región. Anterior, siguiente y Hoy cambian el periodo (un día o una semana) y emiten `update:date`; Día y Semana emiten `update:view`. Funciona con o sin `v-model`.
- **Agenda, eventos:** uno por recurso y carril; los traslapados del mismo recurso se apilan en carriles. Un evento fuera del horario visible se recorta u omite; uno que cruza días aparece una vez por día y elegirlo emite el mismo `id`. No se arrastran ni se redimensionan. Teclado: Tab entra al primer evento, las flechas recorren los eventos (arriba y abajo saltan de recurso), Inicio y Fin van al primero y al último, Enter lo elige y RePág y AvPág cambian de periodo.
- **Agenda, datos hostiles:** `end <= start`, recurso desconocido, fecha inexistente, id repetido o vacío se omiten con `error('invalid-event')`; recursos sin id o repetidos, `error('invalid-resource')`; `dayStartHour >= dayEndHour`, `slotMinutes <= 0` o que no divida el rango, `error('invalid-range')` y vuelven a 08:00–18:00 y 30 minutos; una fecha ancla inválida usa hoy y emite `error('invalid-date')`; más de 5 000 recursos o eventos se recortan con `error('too-many-items')`.
- **Organigrama:** árbol con `role="tree"`; cada nodo es un `treeitem` con nivel, posición y `aria-expanded`. Un `parentId` inexistente trata al nodo como raíz (`error('orphan-node')`); un ciclo omite sus nodos y descendientes (`error('cycle')`); varias raíces se pintan como bosque; sin nodos muestra un texto. Más de 5 000 nodos se recortan (`too-many-nodes`) y la jerarquía se corta a 50 niveles (`too-deep`). Teclado: abajo y arriba recorren los visibles, derecha expande o baja al primer hijo, izquierda contrae o sube al padre, Inicio y Fin, Enter o Espacio emiten `node-select`; el botón de cada nodo expande y contrae con ratón o toque.
- **Presupuesto:** la entrada de la agenda pesa 28.71 kB de JS y 2.18 kB de CSS gzip y la del organigrama 26.69 kB y 2.06 kB.

```vue
<NebulaResourceScheduler v-model:view="view" v-model:date="date" :resources="rooms" :events="bookings" @event-select="open" />
<NebulaOrgChart :nodes="people" @node-select="open">
  <template #node="{ node }"><img :src="photoOf(node.id)" alt="" />{{ node.name }}</template>
</NebulaOrgChart>
```

| Componente | Props | Eventos / slots |
|---|---|---|
| `NebulaRichTextEditor` (`@miguelalrendon/ui/rich-text-editor` y raíz) | `modelValue` (`v-model`, HTML), `label` (nombre accesible), `placeholder`, `disabled`, `toolbar` (`('bold'\|'italic'\|'underline'\|'h2'\|'h3'\|'bulletList'\|'orderedList'\|'link'\|'undo'\|'redo')[]`, por defecto todas) | eventos `update:modelValue(html)`, `ready` y `error(reason)` (`invalid-link`, `load-failed`) |
| `NebulaFlowEditor` (`@miguelalrendon/ui/flow-editor` y raíz) | `modelValue` (`v-model`, `{ nodes: { id, label, position: { x, y } }[], edges: { id, source, target }[] }`), `label`, `readonly` | eventos `update:modelValue`, `node-select(id)` y `error(reason)` (`invalid-edge`, `duplicate-node`, `load-failed`) |

`NebulaRichTextEditor` envuelve Tiptap (`@tiptap/vue-3` y `@tiptap/starter-kit` 3.35.1, ADR 0024) y `NebulaFlowEditor` Vue Flow (`@vue-flow/core` 1.48.2, ADR 0025). Ambas bibliotecas se cargan con `import()` al montar (esqueleto mientras tanto; si falla, una alerta y `error('load-failed')`) y solo `utils/lazy/richText.ts` y `utils/lazy/flow.ts` las referencian. Importar los componentes de la raíz no las carga. Sus estilos son reglas propias con tokens: no se importa ninguna hoja de las bibliotecas.

- **Editor de texto, formato:** negrita, cursiva, subrayado, encabezados 2 y 3, listas con viñetas y numeradas, enlace, deshacer y rehacer. La barra es `role="toolbar"` con tabindex itinerante (flechas, Inicio y Fin) y `aria-pressed` en cada formato; Tab sale al contenido, que es un `role="textbox"` multilínea.
- **Editor de texto, enlace y saneamiento:** el botón de enlace abre una fila en línea con el campo, aplicar, quitar (si el cursor está en un enlace) y cancelar; solo se aceptan `http:`, `https:` y `mailto:`, y cualquier otro esquema (`javascript:`) muestra el mensaje y emite `error('invalid-link')`. El `v-model` es siempre HTML saneado: el HTML de entrada y el pegado pasan por una lista blanca (`p`, `br`, `strong`, `em`, `u`, `h2`, `h3`, `ul`, `ol`, `li`, `a`; los enlaces llevan `rel="noopener noreferrer nofollow"`) que elimina scripts, estilos, imágenes, manejadores y atributos. Un contenido vacío emite `''`.
- **Editor de flujos:** nodos de una etiqueta, conexión arrastrando de la asa inferior de un nodo a la superior de otro, zoom y ajustar vista. El componente no muta `modelValue`: emite una copia nueva en cada cambio. Un id de nodo repetido se omite (`duplicate-node`); una arista a un nodo inexistente, de un nodo consigo mismo o duplicada se rechaza con `error('invalid-edge')` y se anuncia; borrar un nodo borra sus aristas.
- **Editor de flujos, teclado y sin arrastrar:** cada nodo es enfocable; las flechas lo mueven 10 px (Mayús, 50), Supr o Retroceso lo borran, Enter o Espacio lo eligen y `C` marca el origen y, sobre otro nodo, conecta (Escape cancela). Al elegir un nodo aparece un panel con botones para moverlo en las cuatro direcciones, «Conectar» (seguido de un clic en el destino), eliminarlo y quitar cada una de sus conexiones. Cada acción se anuncia en una región `aria-live`. El teclado de Vue Flow se desactiva para no duplicarlo. «Añadir nodo» pone un nodo con id único y ajusta la vista para que se vea. `readonly` oculta añadir y el panel y no emite; zoom y ajustar vista siguen disponibles.
- **Presupuesto:** la entrada del editor de texto pesa 31.6 kB de JS y 3.35 kB de CSS gzip y su parte diferida (Tiptap y ProseMirror) 152.6 kB de JS, por encima de 100 kB con motivo (ADR 0024); la del flujo, 30.98 kB y 2.59 kB, con 56.59 kB diferidos (ADR 0025).

```vue
<script setup lang="ts">
import { NebulaRichTextEditor } from '@miguelalrendon/ui/rich-text-editor'
import { NebulaFlowEditor, type FlowModel } from '@miguelalrendon/ui/flow-editor'

const note = ref('<p>Hola</p>')
const flow = ref<FlowModel>({ nodes: [], edges: [] })
</script>

<template>
  <NebulaRichTextEditor v-model="note" label="Acta" />
  <NebulaFlowEditor v-model="flow" label="Flujo de aprobación" />
</template>
```

## Tablas de gran volumen

| Componente | Props | Eventos / slots |
|---|---|---|
| `NebulaVirtualTable` (`@miguelalrendon/ui/nebula-virtual-table` y raíz) | `columns` (`TableColumn[]`), `rows`, `rowKey`, `ariaLabel`, `height` (px, por defecto 400), `overscan` (5), `rowHeight?` (px), `sort` (`v-model:sort`), `manualSort`, `region` | eventos `update:sort` y `row-click(row)`; slots `cell-<clave>` (`{ row, value }`) y `empty` |
| `NebulaPivotTable` (`@miguelalrendon/ui/nebula-pivot-table` y raíz) | `rows`, `rowFields`, `colFields`, `valueField`, `aggregate` (`sum`\|`count`\|`avg`\|`min`\|`max`, por defecto `sum`), `valueFormat` (`number`\|`money`), `fieldLabels`, `ariaLabel`, `region` | evento `error(reason)` (`too-many-columns`, `overflow`) |
| `NebulaEditableLineGrid` (`@miguelalrendon/ui/nebula-editable-line-grid` y raíz) | `modelValue` (`v-model`, `LineRow[]`), `rowKey`, `columns` (`LineColumn[]`: `key`, `label`, `type` `text`\|`number`\|`select`, `options?`, `editable?`, `required?`, `compute?(row)`, `total?`, `format?` `number`\|`money`), `newRow()`, `maxRows` (tope de renglones, por defecto 500), `ariaLabel`, `region` | eventos `error(reason)` (`too-many-rows`), `update:modelValue`, `update:valid(valid)` (`v-model:valid`: falso si alguna celda es inválida; se emite al montar), `add-line(row)` y `remove-line(row, index)` |

- **`NebulaVirtualTable`:** markup propio con `role="grid"` (no compone `NebulaTable`). Solo pinta la ventana visible: a lo sumo `ceil(height / alto de fila) + 2 * overscan` filas de datos, con relleno arriba y abajo que conserva el alto total; con 10 000 o 100 000 filas el DOM sigue acotado. El alto de fila es fijo y sale de `--h-row` (se mide con una fila sonda y se recalcula al cambiar la densidad) o de `rowHeight`. `aria-rowcount` es filas más la cabecera y cada fila lleva `aria-rowindex`. Teclado (una sola parada de tabulación): flechas, Inicio, Fin, Ctrl+Inicio, Ctrl+Fin, RePág y AvPág desplazan la ventana al destino; Enter sobre una celda emite `row-click`. Si la fila enfocada sale de la ventana al desplazar con el ratón, el foco pasa al contenedor y conserva la posición. En móvil se desplaza de lado, sin tarjetas. No tiene selección, totales ni filas expandibles. Ordena localmente (o emite con `manualSort`).
- **`NebulaPivotTable`:** `buildPivot` (`utils/pivot.ts`) agrupa por `rowFields` y `colFields`, agrega `valueField` y calcula totales por fila, por columna y general sobre las filas originales (promedio, mínimo y máximo no se suman). Varios `colFields` se aplanan en una cabecera («2026 / Enero»). Los valores no finitos se ignoran. Con suma, una celda sin números da 0; con promedio, mínimo y máximo queda vacía (también en los totales), nunca `NaN` ni `Infinity`. Una suma desbordada se muestra como «—» y emite `error('overflow')`; un importe de 1e15 o más se escribe en notación científica. Las filas `null` o que no son objeto se ignoran. Compone `NebulaTable` (tarjetas en móvil, pie de totales). Los ejes se cambian por props; sin arrastrar campos, sin cabeceras agrupadas ni orden. Más de 200 combinaciones de columna se recortan y se emite `error('too-many-columns')`; los totales siguen siendo de todas las filas.
- **`NebulaEditableLineGrid`:** rejilla `role="grid"` en dos modos: en navegación las flechas, Inicio, Fin, RePág y AvPág mueven la celda y Enter o F2 entran a editarla; en edición las flechas son del control, Enter confirma y baja, Tab confirma y avanza, Escape revierte. Las celdas componen `NebulaField`, `NebulaSelect` y `NebulaNumberInput` (o `NebulaCurrencyInput` con `format: 'money'`); fuera del modo de edición el editor es inerte y la celda lleva el nombre, el valor y el error. Validaciones: obligatorio, número mayor o igual a 0 y opción de la lista; el mensaje y `aria-invalid` están junto a la celda. Las columnas con `compute(row)` son de solo lectura y las que tienen `total` suman en el pie. Agregar usa `newRow()` de la aplicación y quitar mueve el foco al renglón siguiente, al anterior o a «Agregar renglón». No muta `modelValue`. Por encima de `maxRows` (por defecto 500, tope defensivo: miles de renglones con editores en cada celda bloquean el hilo principal varios segundos) solo se pintan los primeros, se emite `error('too-many-rows')`, se muestra un aviso con el total y «Agregar renglón» se deshabilita al alcanzar el tope; el total y la validez siguen contando todos los renglones. Los totales enormes se escriben en notación científica y un total desbordado, como «—».
- **Presupuesto (entrada estática, gzip):** `NebulaVirtualTable` (las filas `null` o no objeto se ignoran; si los datos se reducen con el foco en una celda, el foco pasa a la última celda existente) 28.69 kB de JS y 0.8 kB de CSS, `NebulaPivotTable` 35.49 kB y 3.49 kB, `NebulaEditableLineGrid` 36.99 kB y 3.19 kB; sin carga diferida ni bibliotecas nuevas. Con 10 000 filas el desplazamiento de `NebulaVirtualTable` mide 59.6 fps en Chromium (`e2e/NebulaVirtualTable.perf.spec.ts`).

```vue
<NebulaVirtualTable v-model:sort="sort" :columns="columns" :rows="movements" row-key="id" aria-label="Movimientos" :height="400" @row-click="open" />
<NebulaPivotTable :rows="sales" :row-fields="['sector']" :col-fields="['year', 'month']" value-field="amount" aggregate="sum" value-format="money" />
<NebulaEditableLineGrid v-model="lines" row-key="id" :columns="lineColumns" :new-row="() => ({ id: crypto.randomUUID(), qty: 1 })" />
```

## Tablero de widgets y paleta de comandos

| Componente | Props | Eventos / slots |
|---|---|---|
| `NebulaWidgetBoard` (`@miguelalrendon/ui/nebula-widget-board` y raíz) | `modelValue` (`v-model`, `BoardWidget[]`: `id`, `x`, `y`, `w`, `h`, `title?`), `editing` (`v-model:editing`), `columns` (12 por defecto, de 1 a 24), `ariaLabel` | eventos `update:modelValue`, `update:editing`, `commit(widgets)` y `cancel`; slot `widget-<id>` (`{ widget }`) |
| `NebulaCommandPalette` (`@miguelalrendon/ui/nebula-command-palette` y raíz) | `open` (`v-model:open`), `modules` (`NavGroup[]`, el mismo valor que la barra lateral), `actions` (`CommandAction[]`: `id`, `label`, `icon?`, `run`), `hotkey` (`mod+k` por defecto; vacío lo desactiva), `maxResults` (50) | eventos `update:open` y `select(choice)` con `{ kind: 'module', item }` o `{ kind: 'action', action }` |

- **`NebulaWidgetBoard`:** solo se reorganiza en el modo de edición (botón «Editar disposición» o `editing`); fuera de él no hay agarre ni controles y un arrastre no cambia `modelValue`. Rejilla de 12 columnas: al mover o redimensionar, el widget movido queda fijo y los que choquen bajan (en orden `y`, `x`) hasta no solapar. En edición cada widget es enfocable: flechas mueven una celda, Mayús + flechas redimensionan, Intro guarda y Escape cancela (con `preventDefault`); además cada widget trae botones de mover y de ancho y alto para un solo puntero (WCAG 2.5.7) y una región `aria-live` anuncia la posición. Al entrar en edición se toma una copia: «Cancelar» o Escape restauran el layout y emiten `cancel`; «Guardar disposición» o Intro emiten `commit`. El arrastre registra `pointermove`, `pointerup` y `pointercancel` en `window` solo mientras dura (`pointercancel` revierte); el componente no registra `keydown` global ni usa capas. Con `BP.mobile` apila en una columna por orden `y`, `x` y en edición solo reordena con subir y bajar. Datos hostiles: ids repetidos (se conserva el primero, con aviso), posiciones fuera de la rejilla, solapes y medidas no finitas se normalizan al mostrar sin mutar `modelValue`.
- **`NebulaCommandPalette`:** diálogo modal de vidrio flotante (capa del servicio de capas, velo, foco atrapado y retorno de foco) que escala desde `lastPointer`. Solo busca en `modules` y `actions`, nunca en registros (ADR 0018): lista los módulos navegables y no deshabilitados (los hijos de un módulo deshabilitado tampoco), sin distinguir acentos ni mayúsculas, y luego las acciones. Combobox y listbox con `aria-activedescendant`: flechas con vuelta, Intro elige, Escape limpia el texto y, con el campo vacío, cierra; una región `aria-live` anuncia el número de resultados. Pinta como máximo `maxResults` opciones y avisa cuando hay más. Escucha su `hotkey` en `window` mientras está montada y la declara en el registro de atajos. Elegir una acción llama `run`; en ambos casos emite `select` y cierra.
- **Presupuesto (entrada estática, gzip):** `NebulaWidgetBoard` 30.36 kB de JS y 1.92 kB de CSS, `NebulaCommandPalette` 32.73 kB y 1.95 kB; sin carga diferida ni bibliotecas nuevas.

```vue
<NebulaWidgetBoard v-model="widgets" v-model:editing="editing" @commit="save"><template #widget-sales>...</template></NebulaWidgetBoard>
<NebulaCommandPalette v-model:open="open" :modules="nav" :actions="actions" @select="onSelect" />
```

## Estado

- Cobertura por pruebas: parcial (`NebulaButton`, `NebulaAvatar`, `NebulaField`); ver @docs/catalog/quality-pipeline.md.
