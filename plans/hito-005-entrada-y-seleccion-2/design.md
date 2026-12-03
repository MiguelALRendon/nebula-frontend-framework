# Design — HITO-005 Entrada y selección II

> Diseno del hito. Modulo: existente `packages/ui`. Cubre FEAT-001 (parte 2). Siete componentes nuevos, todos `Nebula*` desde el inicio (archivo `packages/ui/src/components/Nebula<Nombre>.vue`): NebulaCombobox, NebulaMultiSelect, NebulaTagInput, NebulaCascader, NebulaRating, NebulaOtpInput, NebulaFileUpload.

## Contexto

Segunda mitad de FEAT-001. Hoy solo hay NSelect (lista cerrada con `modelValue: string`, `packages/ui/src/components/NSelect.vue:7-8`) y NObjectPicker (selección múltiple en ventana, `NObjectPicker.vue:12-13`). La biblia fija que NebulaCombobox y NebulaFileUpload solo muestran estados y avisan con eventos (entendimiento.md:110) y que sin una aplicación que envíe o guarde sus funciones por defecto no tienen efecto real (entendimiento.md:147).

## Riesgos y supuestos

- Funciones por defecto sin efecto real (entendimiento.md:147): se documenta en el catálogo y en el paso 1.6/5.4, y se cubre con pruebas de comportamiento por defecto (búsqueda activada, «crear nuevo» activado, zona de arrastre, lista y progreso activados).
- Los hitos 001, 002 y 003 aún no están ejecutados: nombres de la API del diccionario, de la densidad, del composable de formato regional, de la ruta de historias de Histoire y del script de peso son «supuesto — verificar» (ver Preguntas abiertas).
- Las superposiciones (listbox del combobox, del multiselect y panel del cascader) se posicionan con el patrón de NSelect (`Teleport to="body"`, `position: fixed`, `NSelect.vue:18-23` y `:83`) porque el servicio de capas llega en HITO-013 (ADR 0026); HITO-013 debe migrarlas (ver pregunta 12).

## Decisiones (opcion elegida vs descartadas)

| Decision | Elegida | Descartadas + por que | ADR |
|---|---|---|---|
| Búsqueda asíncrona | NebulaCombobox no conoce la fuente: recibe `options`, `loading`, `error`, `hasMore` por props y avisa con eventos `search`, `load-more`, `create`. La aplicación hace la consulta | Función de carga por prop (descartada: el componente ejecutaría la consulta y AC-007.3 exige «solo muestra estados y avisa con eventos»; la versión previa de este diseño la proponía); cliente HTTP incluido (descartado: la librería no conoce el backend, `docs/adr/0002-alcance-del-repositorio.md:23`) | ADR 0002 |
| Relación con NSelect y NObjectPicker | Coexisten: NebulaCombobox es un campo con texto buscable; NSelect es lista cerrada sin texto; NObjectPicker elige en ventana con filas ricas. Ninguno compone al otro | Hacer que NebulaCombobox envuelva NSelect (descartado: NSelect no tiene entrada de texto ni estados de carga); sustituir NSelect (descartado: el renombrado/actualización es de HITO-019, sin alias). Migración: HITO-019 renombra NSelect y NObjectPicker; la guía de cuándo usar cada uno va en `docs/catalog/ui-components.md` (paso 1.18) | sin ADR |
| Lógica de lista compartida | Cada componente lleva su propia navegación por teclado (sin módulo común) | `utils/useListbox.ts` compartido (descartado por ahora: tres componentes con diferencias de estado; si la duplicación supera dos usos idénticos en la revisión de HITO-005 se extrae como deuda en `docs/TECH_DEBT.md`) | sin ADR |
| Etiquetas | NebulaMultiSelect y NebulaTagInput dibujan cada uno sus etiquetas (sin componente NebulaTag interno) | Depender de NebulaTag/NebulaChip (descartado: los crea US-032 en HITO-012, posterior a este hito, `requerimientos.md:785`; adoptarlos en estos componentes queda como deuda a registrar en `docs/TECH_DEBT.md`) | sin ADR |
| Iconos que faltan | `upload` y `file` se añaden al registro `packages/ui/src/icons/index.ts` (hoy no existen; sí `search`, `down`, `right`, `plus`, `close`, `check`, `star`, `trash`, `warning`, `clip`, `download`: `icons/index.ts:12-26`) | Importar Lucide directo en el componente (descartado: AC-060.1 exige el registro base) | sin ADR |
| Estados de archivo | En cola/subiendo = tono información; hecho = éxito; error = error; cada uno con icono y texto (AC-053.3) | Color solo (descartado por AC-053.3) | sin ADR (catálogo US-067) |

## Contratos propuestos (todo nombre no fijado por la biblia es «supuesto — verificar»)

- **NebulaCombobox**: `modelValue: string | null`; `options: { value: string; label: string; hint?: string }[]`; `loading?: boolean`; `error?: string`; `hasMore?: boolean`; `search?: boolean` (por defecto `true`); `creatable?: boolean` (por defecto `true`); `debounceMs?: number` (250); `minChars?: number` (0); `label`, `placeholder`, `hint`, `required`, `disabled`. Eventos: `update:modelValue`, `search(query: string)`, `load-more`, `create(query: string)`.
- **NebulaMultiSelect**: `modelValue: string[]`; `options: { value: string; label: string; disabled?: boolean }[]`; `searchable?: boolean` (`true`); `max?: number`; `label`, `placeholder`, `hint`, `error`, `required`, `disabled`. Evento `update:modelValue`.
- **NebulaTagInput**: `modelValue: string[]`; `validate?: (tag: string) => string | null` (devuelve la clave de motivo o `null`); `max?: number`; `maxLength?: number`; `allowDuplicates?: boolean` (`false`); `separators?: string[]` (`[',', ';', '\n']`). Eventos `update:modelValue`, `invalid({ tag, reason })`.
- **NebulaCascader**: `modelValue: string[]` (ruta de valores, de raíz a hoja); `options: CascaderNode[]` con `{ value: string; label: string; children?: CascaderNode[]; disabled?: boolean }`; `label`, `placeholder`, `error`, `required`, `disabled`. Evento `update:modelValue`. Solo se elige una hoja.
- **NebulaRating**: `modelValue: number`; `max?: number` (5); `mode?: 'stars' | 'levels'` (`'stars'`); `levelLabels?: string[]` (obligatorio si `mode='levels'`); `readonly`, `disabled`, `clearable?: boolean` (`true`). Evento `update:modelValue`.
- **NebulaOtpInput**: `modelValue: string`; `length?: number` (6); `inputType?: 'numeric' | 'alphanumeric'` (`'numeric'`); `error?: string`; `disabled`. Eventos `update:modelValue`, `complete(code: string)`.
- **NebulaFileUpload**: `files: { id: string; name: string; size: number; status: 'queued' | 'uploading' | 'done' | 'error'; progress?: number; error?: string }[]` (la aplicación los actualiza); `accept?: string[]` (extensiones o MIME); `maxSize?: number` (bytes); `maxFiles?: number`; `multiple?: boolean` (`true`); `dragDrop?: boolean` (`true`); `showList?: boolean` (`true`); `showProgress?: boolean` (`true`); `disabled`. Eventos `select(files: File[])`, `reject({ file: File, reason: 'type' | 'size' | 'count' })`, `remove(id)`, `retry(id)`, `cancel(id)`. El componente nunca llama a `fetch`, `XMLHttpRequest` ni a almacenamiento.

## Requisitos comunes por componente (US-051 a US-057, US-060, US-070)

| Componente | US-051 densidad | US-052 textos | US-053 cifras/estados | US-054 catálogo | US-055 a11y | US-057 presupuesto | US-060 iconos | US-070 formato regional |
|---|---|---|---|---|---|---|---|---|
| NebulaCombobox | aplica | aplica (vacío, cargando, crear, limpiar) | cifras: no aplica (texto libre); estados: aplica (cargando, vacío, error con tono, icono y texto) | aplica | aplica | aplica | aplica (`search`, `down`, `plus`, `close`) | no aplica: no muestra fechas, importes ni números |
| NebulaMultiSelect | aplica | aplica (quitar etiqueta, sin resultados, máximo alcanzado) | cifras: aplica al contador «n de max» (tabulares); estados: error | aplica | aplica | aplica | aplica (`down`, `close`, `check`) | no aplica: el contador es entero sin separador de miles |
| NebulaTagInput | aplica | aplica (quitar etiqueta, motivos de rechazo) | cifras: aplica al contador «n/max» (tabulares); estados: error de validación con tono error | aplica | aplica | aplica | aplica (`close`) | no aplica: mismo motivo |
| NebulaCascader | aplica | aplica (separador de ruta, sin opciones, placeholder) | cifras: no aplica; estados: error | aplica | aplica | aplica | aplica (`down`, `right`, `check`) | no aplica: sin números |
| NebulaRating | aplica | aplica (etiqueta accesible «n de m», limpiar) | cifras: aplica al valor numérico visible (tabular); estados: no aplica (no hay estado de negocio) | aplica | aplica | aplica | aplica (`star`) | no aplica: el valor es un entero sin formato regional |
| NebulaOtpInput | aplica | aplica («Dígito n de m», error) | cifras: aplica a las casillas numéricas (tabulares); estados: error con tono error | aplica | aplica | aplica | no aplica: las casillas no llevan icono (el estado error usa icono `warning` ya registrado) | no aplica: un código no se formatea por país |
| NebulaFileUpload | aplica | aplica (zona, tipos, tamaño máximo, estados) | cifras: aplica a tamaño y porcentaje (tabulares, a la derecha); estados: aplica (4 estados de archivo → 4 tonos) | aplica | aplica | aplica | aplica (`upload`, `file`, `trash`, `warning`, `check`) | aplica: el tamaño («1,5 MB» / «1.5 MB») usa el formato regional por defecto México (AC-070.1, AC-070.2) |

## Preguntas abiertas para el usuario

1. Nombre y forma de la API del diccionario inyectable (HITO-002): se asume un composable `useNebulaText()` con claves `combobox.empty`, etc. — supuesto — verificar.
2. Nombre del token de densidad y de alturas (hoy `--h-control: 44px`, `packages/tokens/css/tokens.css:42`; ADR 0004 define `--density`) — supuesto — verificar con HITO-002.
3. «Cargar los resultados de forma diferida» (AC-007.1): se interpreta como carga incremental por `load-more` al llegar al final de la lista, además de resultados asíncronos por `search`. ¿Es correcto? supuesto — verificar.
4. Valores por defecto de NebulaCombobox: `debounceMs=250`, `minChars=0`, `creatable=true` — supuesto — verificar.
5. «Crear nuevo»: se ofrece cuando el texto no coincide exactamente con ninguna opción; ¿debe ofrecerse siempre? supuesto — verificar.
6. Reglas de validación de NebulaTagInput (AC-008.2 solo dice «las valida»): vacía tras `trim`, duplicada, mayor que `maxLength`, más que `max`, más `validate` de la aplicación — supuesto — verificar. Separadores de pegado `, ; salto de línea`.
7. NebulaRating: ¿medias estrellas? se asume que no. «Niveles» = pasos con etiquetas de texto (`levelLabels`) — supuesto — verificar.
8. NebulaCascader: ¿carga perezosa de hijos? se asume que el árbol completo viene en `options`; ¿se puede elegir un nodo intermedio? se asume que solo hojas — supuesto — verificar.
9. NebulaOtpInput: longitud 6 y numérico por defecto; ¿se admite alfanumérico? — supuesto — verificar.
10. NebulaFileUpload: ¿`accept` se evalúa por extensión, por MIME o ambos?; ¿lectura de «tamaño máximo» en bytes? ¿Cuál es el límite por defecto (se asume sin límite) — supuesto — verificar.
11. Ruta de historias de Histoire, script de medición de peso por punto de entrada y comando de capturas: los define HITO-003 — supuesto — verificar.
12. HITO-013 debe incluir en su migración al servicio de capas (ADR 0026) los listbox/paneles de NebulaCombobox, NebulaMultiSelect y NebulaCascader, que en este hito usan el z-index del patrón de NSelect. ¿Se acepta asignarlo a HITO-013?
13. Los pasos de cucumber requieren montar componentes Vue desde `tests/steps/*.steps.ts` (`cucumber.js:1`); se asume que HITO-003 deja el entorno happy-dom disponible para cucumber — supuesto — verificar.

## Lineamientos comunes

- Estilos solo con variables CSS de `@nebula/tokens`; DESIGN.md es la fuente de verdad visual y no se modifica (CLAUDE.md). Tonos: cuatro (éxito, información, advertencia, error) por biblia y `biblia/notas.md`; ADR 0006 superado por ADR 0019 (HITO-001).
- Objetivo táctil mínimo de 24×24 px CSS: fuente biblia US-051 AC-051.2 (`requerimientos.md:1212`; AC-051.4 en `:1214` dice que 44 px no se exige) y `biblia/notas.md`. ADR 0004 se cita solo para el mecanismo `--density`; su mínimo de 44 px (`docs/adr/0004-modo-de-densidad-compacto.md:24`) está superado en 44 px; lo reemplaza el ADR 0019 de HITO-001.
- Sin comentarios en el codigo (regla .claude/rules/comentarios.md).
- Nombres existentes usados con su nombre actual hasta HITO-019 (NIcon, NLoader, NButton).

## Prueba simultanea

Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.
