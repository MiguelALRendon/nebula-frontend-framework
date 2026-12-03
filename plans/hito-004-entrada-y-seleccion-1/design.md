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
| Cucumber | `cucumber.js:1`: features `tests/features/**/*.feature`, steps `tests/steps/**/*.ts`; ambos directorios estan vacios |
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
| Capa de los selectores | Los selectores usan el patron de `NDatePicker.vue:96` (`position: fixed`, vidrio nivel 3) hasta que HITO-013 cree el servicio de capas (ADR 0026) | Crear aqui un servicio de capas: descartado, es de HITO-013. HITO-013 integra los pickers de este hito | ADR 0026 (HITO-013) |
| Formatos y textos | Todo texto y formato sale de las APIs de HITO-002 (diccionario inyectable y formato regional) | Textos o `Intl` con locale fijo `es-MX`: descartado (`NDatePicker.vue:21-22` es justo el problema que AC-052.1 y AC-070.1 corrigen) | sin ADR |

## Contratos publicos propuestos (supuesto — verificar: los nombres de props no los fija la biblia)

| Componente | Archivo | v-model | Props | Eventos |
|---|---|---|---|---|
| NebulaRadio | `NebulaRadio.vue` | `string \| number` (valor del grupo) | `value`, `label`, `disabled?`, `name?` | `update:modelValue` |
| NebulaRadioGroup | `NebulaRadioGroup.vue` | `string \| number \| undefined` | `options?: NebulaRadioOption[]` (`{value,label,disabled?}`), `legend`, `name?`, `orientation?: 'vertical'\|'horizontal'`, `disabled?`; slot por defecto con `NebulaRadio` | `update:modelValue` |
| NebulaCheckboxGroup | `NebulaCheckboxGroup.vue` | `(string \| number)[]` | `options: NebulaCheckboxOption[]`, `legend`, `selectAll?: boolean` (por defecto `true`), `disabled?` | `update:modelValue` |
| NebulaSlider | `NebulaSlider.vue` | `number` | `label`, `min=0`, `max=100`, `step=1`, `marks?: boolean \| {value,label?}[]`, `showValue?`, `disabled?` | `update:modelValue`, `change` |
| NebulaRangeSlider | `NebulaRangeSlider.vue` | `[number, number]` | las del slider y `minGap=0` | `update:modelValue`, `change` |
| NebulaNumberInput | `NebulaNumberInput.vue` | `number \| null` | `label`, `min?`, `max?`, `step=1`, `precision?`, `disabled?`, `readonly?`, `error?`, `hint?` | `update:modelValue` |
| NebulaCurrencyInput | `NebulaCurrencyInput.vue` | `number \| null` | `label`, `currency='MXN'` (ISO 4217), `min?`, `max?`, `allowNegative=true`, `disabled?`, `error?`, `hint?` | `update:modelValue` |
| NebulaPercentInput | `NebulaPercentInput.vue` | `number \| null` en unidades de porcentaje (12.5 = 12.5 %) | `label`, `min=0`, `max=100`, `step=1`, `precision?`, `disabled?`, `error?`, `hint?` | `update:modelValue` |
| NebulaMaskedInput | `NebulaMaskedInput.vue` | `string` (valor con mascara aplicada) | `label`, `mask: 'phone' \| 'rfc' \| 'clabe' \| string` (patron propio, `#` digito, `A` letra, `*` alfanumerico), `region?: string` (id de formato regional), `disabled?`, `hint?` | `update:modelValue`, `validate({valid, reason})` |
| NebulaPasswordInput | `NebulaPasswordInput.vue` | `string` | `label`, `showStrength=true`, `disabled?`, `hint?` | `update:modelValue` |
| NebulaSearchInput | `NebulaSearchInput.vue` | `string` | `label` (nombre accesible), `placeholder?`, `debounce=300` (ms), `shortcut='/'`, `disabled?` | `update:modelValue` (inmediato), `search(value)` (tras el retardo), `clear` |
| NebulaTextarea | `NebulaTextarea.vue` | `string` | `label`, `maxlength?`, `showCounter=true`, `autosize=true`, `minRows=3`, `maxRows?`, `disabled?`, `error?`, `hint?` | `update:modelValue` |
| NebulaTimePicker | `NebulaTimePicker.vue` | `string` `HH:mm` (24 h) | `label`, `minuteStep=1`, `min?`, `max?`, `disabled?` | `update:modelValue` |
| NebulaDateTimePicker | `NebulaDateTimePicker.vue` | `string` `YYYY-MM-DDTHH:mm` | `label`, `min?`, `max?`, `minuteStep=1`, `disabled?` | `update:modelValue` |
| NebulaDateRangePicker | `NebulaDateRangePicker.vue` | `{start: string, end: string} \| null` (ISO `YYYY-MM-DD`) | `label`, `min?`, `max?`, `shortcuts?: {id,label,range}[]` (por defecto «este mes» y «ultimos 30 dias»), `disabled?` | `update:modelValue` |
| NebulaMonthPicker | `NebulaMonthPicker.vue` | `string` `YYYY-MM` | `label`, `min?`, `max?`, `disabled?` | `update:modelValue` |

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

- **C1 Densidad y 24 px (US-051).** Altura y espaciado salen de `--density` (mecanismo del ADR 0004, definido por HITO-002); objetivo tactil `min-width`/`min-height` con el token de HITO-002 (supuesto — verificar: nombre `--target-min`; `24px` no esta exento por `bossdream.json > style.exemptions`, asi que no se escribe literal). Verificacion: prueba Playwright sobre la historia de Histoire mide `getBoundingClientRect()` >= 24x24 en comodo y compacto de cada elemento interactivo.
- **C2 Textos (US-052).** Toda cadena visible o de `aria-*` se lee del diccionario con clave `nebula.<componente>.<clave>`; el consumidor aporta etiquetas y leyendas. Verificacion: la prueba monta el componente dentro de `NebulaProvider` con diccionario `en` y comprueba el texto.
- **C3 Cifras (US-053).** Cifras con la clase o token tabular de HITO-002, alineadas a la derecha en campos numericos (`requerimientos.md:165`). Verificacion: la prueba comprueba la clase y la historia se captura.
- **C4 Catalogo y capturas (US-054).** Una historia Histoire por componente con cada estado (reposo, foco, hundido/activo, deshabilitado, error, vacio, lleno) y una prueba de capturas Playwright con la matriz 2 temas (claro/oscuro) x 2 densidades (comodo/compacto) x movimiento (normal/reducido) = 8 combinaciones por estado. Las referencias solo las genera CI (Linux de GitHub, decision del usuario); no se suben desde el equipo local. Rutas segun HITO-003 (supuesto — verificar): `packages/ui/src/components/<Componente>.story.vue` y `packages/ui/tests/visual/<Componente>.spec.ts`.
- **C5 Accesibilidad (US-055).** Patron ARIA propio del componente (en cada paso), foco visible, teclado completo, contraste 4.5:1 en texto y 3:1 en controles e iconos (comprobado con `mcp__plugin_bossdream-core_colors__check_contrast` y `@axe-core/playwright`), `prefers-reduced-motion` respetado (`packages/tokens/css/base.css:67`, `tokens.css:237`) y revision manual con lector de pantalla registrada en `docs/catalog/registro-validacion/<componente>.md`.
- **C6 Presupuesto (US-057).** Cada componente suelto se importa desde su punto de entrada y se mide en gzip: JS <= 60 kB y CSS <= 10 kB (ampliable a 100/15 kB, AC-057.3). Ninguna libreria pesada entra en este hito. Comando de HITO-003 (supuesto — verificar: nombre del script).
- **C7 Iconos (US-060).** Se usan por nombre con `NIcon` (registro en `icons/index.ts:32`); un nombre nuevo se agrega a `baseIcons` y se prueba. Sin AnimateIcons registrado el componente funciona igual (AC-060.3).
- **C8 Formato regional (US-070).** Se consume la API de HITO-002 (supuesto — verificar: composable `useRegion()` o equivalente; el nombre real lo fija el cierre de HITO-002). Sin proveedor, el formato por defecto es Mexico (AC-070.2).
- **C9 Checklist (US-066).** El resultado de cada componente se registra en `docs/catalog/registro-validacion/<Componente>.md` contra `docs/catalog/checklist-validacion-componentes.md`. Supuesto — verificar: HITO-001 cerrado y checklist aprobado (AC-066.2); si no, detener.
- **C10 Pruebas.** `packages/ui/tests/<Componente>.test.ts` con happy-dom y `@vue/test-utils`, adversarial primero y camino feliz al final; cobertura 80 % y mutacion 60 % sobre todo el archivo, presentacion incluida. Gherkin en `tests/features/hito-004-us-00N.feature` y steps en `tests/steps/hito-004-us-00N.steps.ts` (`cucumber.js:1`).
- **C11 Sin comentarios** en el codigo (`.claude/rules/comentarios.md`).

## Preguntas abiertas para el usuario

1. Nombres de props y de eventos de la tabla de contratos: los fija este diseno como propuesta (supuesto — verificar). Confirmar o corregir antes de implementar.
2. Motor de mascara propio o libreria con ADR (sin dependencia por defecto).
3. Algoritmo de fortaleza de contrasena: 5 niveles por longitud y clases; confirmar umbrales (por ejemplo `< 8` = nivel 0-1, `>= 12` con tres clases = nivel 4).
4. Retardo de busqueda por defecto 300 ms y atajo por defecto `/` (propuestos; la biblia solo exige que exista, `requerimientos.md:214`).
5. «Pocas opciones» de AC-001.1: se propone documentar >5 opciones como caso para `NSelect` sin imponer un limite en codigo.
6. Valor de `NebulaPercentInput`: se propone unidades de porcentaje (0-100), no fraccion (0-1).
7. Formato de valores de los selectores (`HH:mm`, `YYYY-MM-DDTHH:mm`, `{start,end}`, `YYYY-MM`) y hora de 24 h.
8. Atajos de `NebulaDateRangePicker`: la biblia da dos ejemplos («este mes», «ultimos 30 dias»); se implementan esos dos y una prop `shortcuts` para ampliar.
9. Validacion de RFC (patron de 12 o 13 caracteres, sin verificar homoclave) y de CLABE (18 digitos con digito verificador de pesos 3-7-1): confirmar contra la fuente oficial de Banxico antes de implementar.
10. Que `NDatePicker` adopte el calendario compartido (HITO-019) y que HITO-013 integre los selectores en el servicio de capas.
11. Que HITO-002 publique los nombres reales de la API de diccionario, formato regional, `--target-min` y clase tabular; este plan los llama por funcion hasta entonces.

## Prueba simultanea

Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.
