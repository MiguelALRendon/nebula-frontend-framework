# Design — HITO-004 Entrada y selección I

> Diseno del hito. Modulo: existente `packages/ui`. Cubre FEAT-001 (parte 1): 16 componentes nuevos `Nebula*`.

## Contexto

Primera mitad de FEAT-001. Son los primeros componentes nuevos de la libreria: fijan el patron que repetiran los demas. Los 26 existentes conservan su nombre actual hasta HITO-019 (renombrado obligatorio sin alias, `biblia/notas.md` primera entrada).

## Fuentes de verdad de las reglas visuales

- Objetivo tactil de 24 px: biblia US-051, AC-051.2 (`requerimientos.md:1198-1215`; AC-051.4 en `:1214` dice que los 44 px no se exigen) y `biblia/notas.md`. El ADR 0004 se cita SOLO para el mecanismo `--density` (`docs/adr/0004-modo-de-densidad-compacto.md:36`); su minimo de 44 px (`:24`, `:36`) esta superado en 44 px; lo reemplaza el ADR 0019 de HITO-001.
- Cuatro tonos: biblia (AC-053.2, `requerimientos.md:1258`) y `biblia/notas.md`; el ADR 0006 esta superado por el ADR 0019. Este hito no tiene estados de negocio, asi que solo toca esto en el indicador de fortaleza de contrasena (US-004).

## Estado actual verificado del repo

| Dato | Evidencia |
|---|---|
| Existentes con los que se solapa | `NCheckbox.vue:3-4` (props `modelValue: boolean, label, indeterminate?`), `NField.vue:7-25` (`type` incluye `number`, `textarea`, `search`; emite `string`), `NDatePicker.vue:7` (valor ISO `YYYY-MM-DD`), `NDatePicker.vue:21-22` (locale `es-MX` fijo), `NDatePicker.vue:96` (`.cal` con `position: fixed; z-index: 950`, superficie `--glass-bg-strong`) |
| Iconos | `packages/ui/src/icons/index.ts:32-33` (`icons` y `registerIcons`); existen `search`, `close`, `plus`, `minus`, `eye`, `clock`, `date`, `left`, `right`, `check`; no existe un icono de ojo tachado |
| Entorno de pruebas | `packages/ui/vitest.config.ts:9` usa `jsdom`; HITO-003 lo cambia a happy-dom |
| Stryker | `stryker-config.json` (`mutate` solo `stores` y `utils`); HITO-003 lo amplia a `components` |
| Cucumber | `cucumber.js:1`: hoy `paths` `tests/features/**/*.feature` e `import` de `tests/steps/**/*.ts`; ambos directorios estan vacios. El paso 1.0 de HITO-001 lo cambia a `requireModule: ["tsx/cjs"]` + `require` e instala `tsx`. `tsx` no carga `.vue` (paso 0.5) |
| theme-check | El chequeo interno `style-check` solo analiza `*.css` y `*.scss`: no revisa los `<style>` de un `.vue` (ver C12) |
| Formatos base | Con `Intl` (Node 22.22.1) `es-MX`, `en-US` y `en-CA` usan los mismos separadores (`1,234.5`) y los tres dan hora de 12 h por defecto; las diferencias de separadores solo se prueban con un formato anadido (p. ej. `de-DE`) |
| Lineas citadas de `NDatePicker.vue` | Son del codigo de hoy; HITO-002 (pasos 2.5 y 5.6) edita el archivo: reencontrarlas con grep |
| Exports | `grep -n "NCheckbox" packages/ui/src/index.ts` (hoy linea 21; no se cita por rango) |

## Decisiones (opcion elegida vs descartadas)

| Decision | Elegida | Descartadas + por que | ADR |
|---|---|---|---|
| Nombre y archivo | `packages/ui/src/components/Nebula<Nombre>.vue`, prefijo `Nebula` desde el inicio | Prefijo `N` como `NButton.vue`: descartado, la biblia fija `Nebula*` y HITO-019 renombra los existentes | sin ADR: lo fija la biblia |
| NebulaCheckboxGroup vs `NCheckbox` | Componer: el grupo renderiza un `NCheckbox` por opcion | Reescribir la casilla: descartado, duplicaria `NCheckbox.vue`. Migracion del nombre: HITO-019 | sin ADR |
| NebulaRadio / NebulaRadioGroup | Nuevos, siguiendo el patron de estructura de `NCheckbox` (boton con `role`, `aria-*` y emit `update:modelValue`) | Extender `NCheckbox` con `type=radio`: descartado, los roles y el teclado (flechas) son distintos | sin ADR |
| NebulaNumberInput, NebulaCurrencyInput, NebulaPercentInput | Tres SFC que comparten el composable `packages/ui/src/utils/useNumericField.ts` (recorte a limites, paso, parseo, formato, confirmacion al salir del campo) | Envolver `NField type=number`: descartado, `NField` emite `string` (`NField.vue:25`) y no tiene botones circulares. Coexisten `NField` y estos; la migracion de `NField` a `NebulaFormField` es de HITO-019/HITO-006 | sin ADR |
| Motor de mascara | Propio, `packages/ui/src/utils/mask.ts`, sin dependencia (supuesto — verificar) | Libreria de mascaras: descartado por defecto, ADR 0014:23-29 exige un ADR con alternativa, peso y licencia por cada libreria nueva. Si el usuario prefiere libreria, se redacta antes `docs/adr/00NN-...` (numero libre a partir del 0027) | ADR 0014 |
| Fortaleza de contrasena | Funcion propia `packages/ui/src/utils/passwordStrength.ts` de 5 niveles (0-4) por longitud y clases de caracteres (supuesto — verificar) | zxcvbn: descartado por peso (ADR 0014) | ADR 0014 |
| Calendario compartido | `packages/ui/src/utils/calendar.ts` (funciones puras: celdas del mes, ISO, parseo, limites) y SFC interno `packages/ui/src/components/internal/CalendarGrid.vue` (NO exportado en `index.ts`), usados por DateTime y DateRange | Copiar la rejilla de `NDatePicker.vue`: descartado, triplicaria logica. Modificar `NDatePicker` para usar el calendario nuevo: lo asigna HITO-019 (supuesto — verificar) | sin ADR |
| Capa de los selectores | Los cuatro selectores comparten UNA utilidad interna `packages/ui/src/utils/pickerLayer.ts` (posicion fija, volteo, cierre al clic fuera, devolucion de foco) con el patron de `NDatePicker.vue:96` (vidrio nivel 3) y un token nuevo `--z-popover` en `tokens.css` (supuesto — verificar nombre), hasta que HITO-013 cree el servicio de capas (ADR 0026) | Crear aqui un servicio de capas: descartado, es de HITO-013. Copiar la logica en cada selector: descartado, sumaria cuatro implementaciones a TD-09 | ADR 0026 (HITO-013) |
| Formatos y textos | Todo texto y formato sale de «API publica que exporta este hito» de `plans/hito-002-requisitos-comunes/design.md` (`useI18n`, `useRegion`, `formatDate`, `formatNumber`, `formatMoney`, `getNumberSeparators`) | Textos o `Intl` con locale fijo `es-MX`: descartado (`NDatePicker.vue:21-22` es justo el problema que AC-052.1 y AC-070.1 corrigen) | sin ADR |

## Contratos publicos propuestos (supuesto — verificar: los nombres de props no los fija la biblia)

| Componente | Archivo | v-model | Props | Eventos |
|---|---|---|---|---|
| NebulaRadio | `NebulaRadio.vue` | `string \| number` (valor del grupo) | `value`, `label`, `disabled?`, `name?` | `update:modelValue` |
| NebulaRadioGroup | `NebulaRadioGroup.vue` | `string \| number \| undefined` | `options?: NebulaRadioOption[]` (`{value,label,disabled?}`), `legend`, `name?`, `orientation?: 'vertical'\|'horizontal'`, `disabled?`; slot por defecto con `NebulaRadio` | `update:modelValue` |
| NebulaCheckboxGroup | `NebulaCheckboxGroup.vue` | `(string \| number)[]` | `options: NebulaCheckboxOption[]`, `legend`, `selectAll?: boolean` (por defecto `true`), `disabled?` | `update:modelValue` |
| NebulaSlider | `NebulaSlider.vue` | `number` | `label`, `min=0`, `max=100`, `step=1`, `marks?: boolean \| {value,label?}[]`, `showValue?`, `disabled?` | `update:modelValue`, `change` |
| NebulaRangeSlider | `NebulaRangeSlider.vue` | `[number, number]` | las del slider y `minGap=0` | `update:modelValue`, `change` |
| NebulaNumberInput | `NebulaNumberInput.vue` | `number \| null` | `label`, `min?`, `max?`, `step=1`, `precision?`, `disabled?`, `readonly?`, `error?`, `hint?` | `update:modelValue` |
| NebulaCurrencyInput | `NebulaCurrencyInput.vue` | `number \| null` | `label`, `currency?` (ISO 4217; por defecto la `currency` del formato regional, MXN en `mx`), `min?`, `max?`, `allowNegative=true`, `disabled?`, `error?`, `hint?` | `update:modelValue` |
| NebulaPercentInput | `NebulaPercentInput.vue` | `number \| null` en unidades de porcentaje (12.5 = 12.5 %) | `label`, `min=0`, `max=100`, `step=1`, `precision?`, `disabled?`, `error?`, `hint?` | `update:modelValue` |
| NebulaMaskedInput | `NebulaMaskedInput.vue` | `string` (valor con mascara aplicada) | `label`, `mask: 'phone' \| 'rfc' \| 'clabe' \| string` (patron propio, `#` digito, `A` letra, `*` alfanumerico), `region?: string` (id de formato regional), `disabled?`, `hint?` | `update:modelValue`, `validate({valid, reason})` |
| NebulaPasswordInput | `NebulaPasswordInput.vue` | `string` | `label`, `showStrength=true`, `disabled?`, `hint?` | `update:modelValue` |
| NebulaSearchInput | `NebulaSearchInput.vue` | `string` | `label` (nombre accesible), `placeholder?`, `debounce=300` (ms), `shortcut='/'`, `disabled?` | `update:modelValue` (inmediato), `search(value)` (tras el retardo), `clear` |
| NebulaTextarea | `NebulaTextarea.vue` | `string` | `label`, `maxlength?`, `showCounter=true`, `autosize=true`, `minRows=3`, `maxRows?`, `disabled?`, `error?`, `hint?` | `update:modelValue` |
| NebulaTimePicker | `NebulaTimePicker.vue` | `string` `HH:mm` (24 h) | `label`, `minuteStep=1`, `min?`, `max?`, `disabled?` | `update:modelValue` |
| NebulaDateTimePicker | `NebulaDateTimePicker.vue` | `string` `YYYY-MM-DDTHH:mm` | `label`, `min?`, `max?`, `minuteStep=1`, `disabled?` | `update:modelValue` |
| NebulaDateRangePicker | `NebulaDateRangePicker.vue` | `{start: string, end: string} \| null` (ISO `YYYY-MM-DD`) | `label`, `min?`, `max?`, `shortcuts?: {id,label,range}[]` (por defecto «este mes» y «ultimos 30 dias»), `disabled?` | `update:modelValue` |
| NebulaMonthPicker | `NebulaMonthPicker.vue` | `string` `YYYY-MM` | `label`, `min?`, `max?`, `disabled?` | `update:modelValue` |

Ademas, NebulaSlider, NebulaRangeSlider, NebulaNumberInput, NebulaCurrencyInput, NebulaPercentInput, NebulaMaskedInput y los cuatro selectores aceptan `region?: string` (id de formato regional) que prevalece sobre la activa, igual que `NDatePicker` en HITO-002 (AC-070.3 «indicado con una propiedad del componente»).

Los tipos (`NebulaRadioOption`, `NebulaCheckboxOption`, `NebulaDateRange`, `NebulaMaskPreset`) se exportan con `export type` desde `packages/ui/src/index.ts` (API publica, ADR 0009).

## Requisitos comunes por componente

«aplica» = hay paso en `plan.md`. Columnas: 051 densidad y 24 px, 052 textos del diccionario, 053 cifras tabulares/estados, 054 catalogo y capturas, 055 accesibilidad, 057 presupuesto de peso, 060 iconos, 070 formato regional.

| Componente | 051 | 052 | 053 | 054 | 055 | 057 | 060 | 070 |
|---|---|---|---|---|---|---|---|---|
| NebulaRadio | aplica | no aplica: sin textos propios, el `label` lo da el consumidor | no aplica: sin cifras ni estados de negocio | aplica | aplica | aplica | no aplica: el punto es CSS, sin icono | no aplica: sin diferencia por pais |
| NebulaRadioGroup | aplica | no aplica: la `legend` la da el consumidor | no aplica: sin cifras ni estados | aplica | aplica | aplica | no aplica: sin icono | no aplica |
| NebulaCheckboxGroup | aplica | aplica («seleccionar todos», «n de m seleccionados») | aplica: contador tabular | aplica | aplica | aplica | aplica (`check` y `minus` via `NCheckbox`) | no aplica |
| NebulaSlider | aplica | aplica (`aria-valuetext`, rotulo de marcas) | aplica: valor mostrado tabular | aplica | aplica | aplica | no aplica: perilla CSS | aplica: separador decimal del valor mostrado |
| NebulaRangeSlider | aplica | aplica («minimo», «maximo» en etiquetas accesibles) | aplica | aplica | aplica | aplica | no aplica | aplica |
| NebulaNumberInput | aplica | aplica (etiquetas de + y −) | aplica: cifras tabulares a la derecha | aplica | aplica | aplica | aplica (`plus`, `minus`) | aplica: separadores |
| NebulaCurrencyInput | aplica | aplica (mensaje de fuera de rango) | aplica: tabular a la derecha, negativos con signo | aplica | aplica | aplica | no aplica: el simbolo lo da `Intl` | aplica: separadores y posicion del simbolo |
| NebulaPercentInput | aplica | aplica | aplica | aplica | aplica | aplica | no aplica: el `%` es texto | aplica: separador decimal |
| NebulaMaskedInput | aplica | aplica (mensajes de formato invalido) | no aplica: texto con formato, no importes; el estado de error usa icono y texto ya definidos | aplica | aplica | aplica | aplica (icono de estado `error`/`success` de la validacion) | aplica: mascaras por pais (AC-004.2) |
| NebulaPasswordInput | aplica | aplica (mostrar/ocultar, niveles de fortaleza) | aplica: el indicador de fortaleza usa los cuatro tonos con icono y texto (AC-053.3) | aplica | aplica | aplica | aplica (`eye` y un icono nuevo de ojo tachado) | no aplica |
| NebulaSearchInput | aplica | aplica (placeholder por defecto, «limpiar», ayuda del atajo) | no aplica: sin cifras | aplica | aplica | aplica | aplica (`search`, `close`) | no aplica |
| NebulaTextarea | aplica | aplica (texto del contador y aviso de limite) | aplica: contador tabular | aplica | aplica | aplica | no aplica | no aplica |
| NebulaTimePicker | aplica | aplica | aplica: horas tabulares | aplica | aplica | aplica | aplica (`clock`) | aplica (supuesto — verificar: formato de visualizacion 24 h/12 h por pais) |
| NebulaDateTimePicker | aplica | aplica | aplica | aplica | aplica | aplica | aplica (`date`, `clock`, `left`, `right`) | aplica |
| NebulaDateRangePicker | aplica | aplica (atajos) | aplica | aplica | aplica | aplica | aplica (`date`, `left`, `right`) | aplica |
| NebulaMonthPicker | aplica | aplica | aplica: anio tabular | aplica | aplica | aplica | aplica (`date`, `left`, `right`) | aplica: nombres de mes |

## Convenciones de ejecucion (los pasos de `plan.md` las referencian)

- **C1 Densidad y 24 px (US-051).** El cambio de densidad lo hace el atributo `data-density` (en `<html>` o un contenedor; `NebulaProvider` prop `density`); alturas y espaciados usan los tokens derivados (`--h-control`, `--h-control-sm`, `--h-control-lg`, `--h-row`, `--sp-2` a `--sp-6`). `--density` es solo informativo y no se usa en CSS ni calculos. Objetivo tactil `min-width`/`min-height: var(--tap)` (24 px en ambos modos). Verificacion: `packages/ui/e2e/<Nombre>.density.spec.ts` mide `getBoundingClientRect()` >= 24x24 de cada elemento interactivo sobre la URL sandbox (C4) en ambas densidades: `npm exec -w @nebulafrw/ui -- playwright test --project=chromium density`.
- **C2 Textos (US-052).** Toda cadena visible o de `aria-*` se lee con `useI18n().t('nebula.<componente en minusculas>.<texto>', params)`; cada clave se agrega a `packages/ui/src/utils/i18n/es.ts` y `en.ts` (HITO-002 exige las mismas claves en ambos). Sin motor de plurales. El consumidor aporta etiquetas y leyendas. Verificacion: la prueba monta con `NebulaProvider` `locale="en"` (o `setLocale('en')`, restaurando `es` al terminar) y comprueba el texto.
- **C3 Cifras (US-053).** Campos numericos y contadores usan la clase `.n-num` de HITO-002 (tabular y a la derecha, `requerimientos.md:165`); en celdas centradas (dias, listas de hora, meses) solo `font-variant-numeric: tabular-nums`. Verificacion: la prueba comprueba la clase (o el estilo) y la historia se captura.
- **C4 Catalogo, capturas y navegadores (US-054, AC-051.3).** Rutas y nombres: seccion «Contratos que exporta este hito» de `plans/hito-003-calidad-verificable/design.md`. Historia `packages/ui/src/components/<Nombre>.story.vue` (`<Story id="<nombre en minusculas>">`, `<Variant id="<storyId>-<estado>">`, contenido en `data-testid="story-root"`) con cada estado: reposo, hover, presionado, foco, deshabilitado, mas error, vacio, lleno o abierto segun aplique (CL-14). Capturas en `packages/ui/e2e/<Nombre>.visual.spec.ts` (titulos `@visual`) recorriendo `buildMatrix()`/`applyCombo` de `e2e/matrix.ts`: 8 combinaciones (tema x densidad x movimiento) por variante. Toda prueba en navegador usa `/__sandbox.html?storyId=<storyId>&variantId=<variantId>` (no `/story/<id>`). Navegadores: `e2e/<Nombre>.browsers.spec.ts` (`@browsers`) abre cada variante sin errores de consola. Movil (CL-13): la misma spec comprueba a 360 px de ancho que no hay desbordamiento horizontal ni superficie fuera de la ventana. Verificacion local: `npm run test:visual -w @nebulafrw/ui -- --update-snapshots` seguido de `npm run test:visual -w @nebulafrw/ui` en verde y `npm run test:browsers -w @nebulafrw/ui`. Las referencias versionadas solo las genera CI; las locales quedan en `e2e/.local-screenshots/`.
- **C5 Accesibilidad (US-055).** Patron ARIA propio del componente (en cada paso), foco visible, teclado completo, `prefers-reduced-motion` respetado (`packages/tokens/css/base.css:67`, `tokens.css:237`). `packages/ui/e2e/<Nombre>.a11y.spec.ts` (`@a11y`) usa `auditStory` y `measureContrast` de `e2e/a11y.ts` (texto >= 4.5:1; icono y foco >= 3:1) sobre `buildMatrix()` y prueba teclado y `aria-label` de controles solo-icono; las superficies teletransportadas a `body` quedan fuera de `story-root`, asi que la spec de los selectores ejecuta ademas `AxeBuilder` sobre `[role="dialog"]`. La revision con lector de pantalla (AC-055.1) la ejecuta y firma una persona segun `docs/catalog/auditoria-lector-pantalla.md`; el registro queda con la linea `Auditoria WCAG 2.2 AA: pendiente` hasta la firma y el agente no la marca pasada.
- **C6 Presupuesto (US-057).** Cada componente se agrega a `packages/ui/perf-entries.json` (`"<Nombre>": "src/components/<Nombre>.vue"`) y se mide con `npm run perf -w @nebulafrw/ui -- <Nombre> ...`: JS <= 60 kB y CSS <= 10 kB gzip; ampliar hasta 100/15 kB exige entrada con `motivo` en `perf-budget.json` (AC-057.3). Ninguna libreria pesada entra en este hito.
- **C7 Iconos (US-060).** Se usan por nombre con `NIcon` (registro en `icons/index.ts:32`); un nombre nuevo se agrega a `baseIcons` y se prueba. Sin AnimateIcons registrado el componente funciona igual (AC-060.3).
- **C8 Formato regional (US-070).** `useRegion(props.region)` (`RegionalFormat`: `locale`, `currency`, `firstDayOfWeek`, `phoneMask?`), `getNumberSeparators`, `formatNumber`, `formatMoney` y `formatDate` pasando `{ region: props.region, lang: useI18n().locale }`; `regionState`/`setRegion` para cambiar la activa y `registerRegion`/`loadRegions` para otros paises. `registerRegion` lanza con un `id` repetido: historias y steps de cucumber (un solo proceso) registran `test-de` dentro de `try { ... } catch {}`. Sin proveedor el formato es Mexico (AC-070.2). Como `mx`, `us` y `ca` comparten separadores, los cambios de separador se prueban con una region de prueba `{ id: 'test-de', locale: 'de-DE', currency: 'EUR', firstDayOfWeek: 1 }`.
- **C9 Checklist (US-066).** El resultado de cada componente se registra en `docs/catalog/registro-validacion/<Componente>.md`, creado desde `_plantilla.md` de HITO-001, con una fila por cada criterio CL-01 a CL-25 de `docs/catalog/checklist-validacion-componentes.md` (cumple / no cumple / no aplica con motivo). Supuesto — verificar: HITO-001 cerrado y checklist aprobado (AC-066.2); si no, detener.
- **C10 Pruebas.** `packages/ui/tests/<Componente>.test.ts` con happy-dom y `@vue/test-utils`, adversarial primero y camino feliz al final; cobertura 80 % y mutacion 60 % sobre todo el archivo, presentacion incluida; la compuerta que falla por debajo del umbral es `npm run check:changed -w @nebulafrw/ui -- --base <commit de cierre de HITO-003>` (`stryker-config.json` mantiene `break: 0` y Stryker solo muta el `<script>` de un `.vue`). Gherkin en `tests/features/hito-004-us-00N.feature` (`# language: es`, exactamente un escenario `@happy` y va al final, todos con `@cubre`) y steps en `tests/steps/hito-004-us-00N.steps.ts`, cargados con `tsx` (paso 1.0 de HITO-001) y el cargador de `.vue` del paso 0.5; el texto de cada step es unico en toda la suite. Las etiquetas se escriben `@borde @cubre:AC-001.1`, sin espacio, y las palabras clave en espanol. Steps de cucumber sin `vi` (el retardo se espera de verdad con `debounce` corto) y desmontando cada montaje. happy-dom (ensayo 2026-12-04): `getBoundingClientRect` y `scrollHeight` dan 0 (se simulan), `textarea` no aplica `maxlength`; lo teletransportado a `body` se busca en `document.body` con `attachTo`.
- **C11 Sin comentarios** en el codigo (`.claude/rules/comentarios.md`).
- **C12 Estilos.** Colores, radios, sombras y tamanos salen de tokens de `@nebulafrw/tokens` (o `calc()` sobre ellos); un token que falte se agrega en `packages/tokens/css` con theme-first. Como `theme-check` no lee `.vue`, la verificacion es `grep -nE '#[0-9a-fA-F]{3,8}\b|(rgb|hsl)a?\(|[1-9][0-9]*(px|rem)\b' packages/ui/src/components/Nebula*.vue packages/ui/src/components/internal/*.vue` sin coincidencias en bloques `<style>` o `:style` (excepcion anotada: `NebulaProvider.vue`, previo). `packages/ui/coverage/` ya queda excluida de `theme-check` por `style.vendorExempt` (HITO-001 1.0(b)). La etapa `theme-check-vue` de HITO-003 (paso 1.13) tambien corre; el grep de arriba cubre ademas tamanos.
- **C13 SFC compatibles con Stryker y textos inyectados** (aplica a todo `.vue` nuevo; ensayo 2026-12-04 con el ignorer de HITO-002 1.0(e)): `v-model` con `defineProps` + `defineEmits<{ 'update:modelValue': [v: T] }>()`; prohibidos `defineModel` y `defineEmits([...])` en forma de arreglo, que tumban el dry run de Stryker. `withDefaults(defineProps<...>(), {...})` si funciona. `const i18n = useI18n()` y `useId()` en el nivel superior de `<script setup>`, nunca dentro de `computed`, watchers o manejadores (ignoraria la instancia inyectada); `i18n.t` y `useRegion(props.region)` si se llaman dentro de `computed`.

## Preguntas abiertas para el usuario

1. Nombres de props y de eventos de la tabla de contratos: los fija este diseno como propuesta (supuesto — verificar). Confirmar o corregir antes de implementar.
2. Motor de mascara propio o libreria con ADR (sin dependencia por defecto).
3. Algoritmo de fortaleza de contrasena: 5 niveles por longitud y clases; confirmar la regla y la lista comun del paso 4.5.
4. Retardo de busqueda por defecto 300 ms y atajo por defecto `/` (propuestos; la biblia solo exige que exista, `requerimientos.md:214`).
5. «Pocas opciones» de AC-001.1: se propone documentar >5 opciones como caso para `NSelect` sin imponer un limite en codigo.
6. Valor de `NebulaPercentInput`: se propone unidades de porcentaje (0-100), no fraccion (0-1).
7. Formato de valores de los selectores (`HH:mm`, `YYYY-MM-DDTHH:mm`, `{start,end}`, `YYYY-MM`) y hora de 24 h.
8. Atajos de `NebulaDateRangePicker`: la biblia da dos ejemplos («este mes», «ultimos 30 dias»); se implementan esos dos y una prop `shortcuts` para ampliar.
9. supuesto — verificar: validacion de RFC (patron de 12 o 13 caracteres, sin verificar fecha ni homoclave) y de CLABE (digito verificador del paso 4.3, ensayado en Node con dos ejemplos), sin confirmar contra SAT ni Banxico. Recomendacion: aplicar el paso 4.3 y confirmar antes de publicar.
10. Que `NDatePicker` adopte el calendario compartido (HITO-019) y que HITO-013 integre los selectores en el servicio de capas.
11. supuesto — verificar: formato de hora visible en los selectores. Recomendacion: 24 h (`hourCycle: 'h23'`) en las tres regiones, porque `RegionalFormat` no declara ciclo horario y `es-MX` daria 12 h por defecto.
12. supuesto — verificar: moneda por defecto de NebulaCurrencyInput = la de la region (`mx` MXN, `us` USD, `ca` CAD) y no MXN fijo. Recomendacion: aceptarlo.
13. supuesto — verificar: una region anadida sin `phoneMask` usa la de `mx`. Recomendacion: aceptarlo.
14. supuesto — verificar: AC-055.1 (lector de pantalla) y las referencias de capturas de CI (AC-054.2, sin remoto de GitHub, pregunta 7 de HITO-003) pueden quedar pendientes al cerrar el hito. Recomendacion: no bloquear; reportar AC-x.3 como parcial en los seis AC comunes hasta la firma humana y la primera corrida de CI.
15. supuesto — verificar: AC-051.3 se verifica con Chromium, Firefox y WebKit de Playwright (Edge = Chromium, Safari = WebKit), como propone HITO-003. Recomendacion: aceptarlo.
16. supuesto — verificar (tecnica): los steps de cucumber montan los `.vue` con un cargador propio (paso 0.5). Recomendacion: aceptarlo y mover el cargador a HITO-001 o HITO-002, que tambien lo necesitan.
17. supuesto — verificar: en NebulaNumberInput la notacion exponencial (`1e9`) se rechaza como texto no valido. Recomendacion: aceptarlo.

## Prueba simultanea

Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.
