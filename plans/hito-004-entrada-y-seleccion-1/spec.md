# Spec — HITO-004 Entrada y selección I

> QUE y POR QUE. Sin codigo ni el «como». Origen: biblia del proyecto `sistema-diseno-nebula`; propuesta del planner para el agrupamiento.

## Problema

Primera mitad de FEAT-001: el generador de interfaces del ERP necesita controles de captura listos para usar con la apariencia de Nébula: elección única y grupos de casillas, deslizadores, entradas numéricas, de importe y de porcentaje, con máscara y de contraseña, búsqueda y área de texto, y selectores de hora, fecha-hora, rango de fechas y mes. Hoy la librería solo ofrece `NCheckbox`, `NField`, `NSelect` y `NDatePicker`, que no cubren estos casos.

## Dependencias de hitos previos

HITO-001, HITO-002, HITO-003 — detener si no están cerrados. Precondiciones comprobables antes de empezar:

- HITO-001 cerrado y checklist aprobado (AC-066.2): existen `docs/catalog/checklist-validacion-componentes.md` (aprobado y firmado; si no, detener), `docs/catalog/registro-validacion/_plantilla.md`, y los steps `.ts` cargan con `tsx` (paso 1.0 de HITO-001; `grep -n "tsx" package.json cucumber.js`).
- HITO-002 cerrado, según «API publica que exporta este hito» de su `design.md`: `useI18n`, `useRegion`, `setRegion`, `registerRegion`, `loadRegions`, `formatDate`, `formatNumber`, `formatMoney`, `getNumberSeparators` exportados en `packages/ui/src/index.ts` (US-052, US-070); atributo `data-density` y token `--tap` de 24 px (US-051; `--density` es solo informativo); clase `.n-num` (US-053); iconos con `@lucide/vue` (US-060).
- HITO-003 cerrado, según «Contratos que exporta este hito» de su `design.md`: `environment: 'happy-dom'` en `packages/ui/vitest.config.ts` (hoy línea 9 dice `jsdom`), `packages/ui/playwright.config.ts`, `packages/ui/e2e/matrix.ts`, `packages/ui/e2e/a11y.ts`, Histoire 1.0.0-beta.2, `mutate` de `stryker-config.json` con `components/**`, y los scripts `perf`, `check:changed`, `test:visual`, `test:a11y` y `test:browsers` de `packages/ui/package.json`.

Dependencias internas entre increments: ninguna entre US-001 a US-006 (cada una es independiente). US-006 reutiliza utilidades creadas dentro de este mismo hito para el calendario (increment 6) y US-003 comparte el composable numérico entre NebulaNumberInput, NebulaCurrencyInput y NebulaPercentInput (dentro del increment 3).

## Comportamiento esperado

- **US-001 — Elección única y grupos de casillas** (FEAT-001): NebulaRadio, NebulaRadioGroup y NebulaCheckboxGroup como controles de elección, para ofrecer elecciones con la apariencia de Nébula sin construir cada control a mano.
- **US-002 — Controles deslizantes** (FEAT-001): NebulaSlider y NebulaRangeSlider como controles de valor y de rango, para capturar valores numéricos y rangos con un control reutilizable.
- **US-003 — Entradas numéricas, de importe y de porcentaje** (FEAT-001): NebulaNumberInput, NebulaCurrencyInput y NebulaPercentInput como entradas de cifras, para capturar cantidades, importes y porcentajes con formato uniforme.
- **US-004 — Entradas con máscara y de contraseña** (FEAT-001): NebulaMaskedInput y NebulaPasswordInput como entradas de texto con formato y de contraseña, para capturar texto con formato validado y contraseñas con indicación de su fortaleza.
- **US-005 — Búsqueda y área de texto** (FEAT-001): NebulaSearchInput y NebulaTextarea como entradas de búsqueda y de texto largo, para buscar y capturar texto largo con controles reutilizables.
- **US-006 — Selectores de fecha, hora y periodo** (FEAT-001): NebulaTimePicker, NebulaDateTimePicker, NebulaDateRangePicker y NebulaMonthPicker, para capturar fechas, horas y periodos con el mismo estilo en toda la aplicación.

## Criterios de aceptacion

- [ ] AC-001.1 (US-001): NebulaRadio y NebulaRadioGroup permiten elegir una sola opción entre pocas opciones, y la opción elegida se muestra hundida.
- [ ] AC-001.2 (US-001): NebulaCheckboxGroup muestra un grupo de casillas con la acción «seleccionar todos» y con el estado indeterminado.
- [ ] AC-001.3 (US-001): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.
- [ ] AC-002.1 (US-002): NebulaSlider permite fijar un valor numérico con riel hundido y perilla elevada, y se maneja con teclado y con marcas.
- [ ] AC-002.2 (US-002): NebulaRangeSlider permite fijar un rango con dos perillas, por ejemplo un precio mínimo y uno máximo.
- [ ] AC-002.3 (US-002): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.
- [ ] AC-003.1 (US-003): NebulaNumberInput permite capturar un número con botones circulares + y −, límites, paso y formato tabular.
- [ ] AC-003.2 (US-003): NebulaCurrencyInput permite capturar un importe con moneda, separadores y negativos con signo.
- [ ] AC-003.3 (US-003): NebulaPercentInput permite capturar un porcentaje acotado, con sufijo y paso configurable.
- [ ] AC-003.4 (US-003): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.
- [ ] AC-004.1 (US-004): NebulaMaskedInput permite capturar texto con máscara, por ejemplo teléfono, RFC, CLABE o folios, y valida el formato.
- [ ] AC-004.2 (US-004): NebulaMaskedInput usa por defecto el formato regional de México, admite los de Estados Unidos y Canadá y acepta los de otros países desde el archivo de configuración de formatos regionales de US-070.
- [ ] AC-004.3 (US-004): NebulaPasswordInput permite mostrar y ocultar la contraseña e indica su fortaleza.
- [ ] AC-004.4 (US-004): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.
- [ ] AC-005.1 (US-005): NebulaSearchInput espera un retardo antes de buscar, ofrece un botón para limpiar y un atajo de teclado.
- [ ] AC-005.2 (US-005): NebulaTextarea muestra un contador, ajusta su altura automáticamente y aplica un límite de texto.
- [ ] AC-005.3 (US-005): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.
- [ ] AC-006.1 (US-006): NebulaTimePicker permite elegir hora y minutos con listas y con teclado.
- [ ] AC-006.2 (US-006): NebulaDateTimePicker permite elegir fecha y hora en una sola superficie de vidrio.
- [ ] AC-006.3 (US-006): NebulaDateRangePicker permite elegir un rango de fechas y ofrece atajos como «este mes» y «últimos 30 días».
- [ ] AC-006.4 (US-006): NebulaMonthPicker permite elegir mes y año, para periodos fiscales y contables.
- [ ] AC-006.5 (US-006): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

## Criterio de pruebas del hito

- [ ] Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.
- [ ] Cobertura 80 % y mutación 60 % sobre todo el código nuevo de este hito, presentación incluida, sin exención de presentación/UI (ADR 0012:15 y 21; decisión del usuario en `biblia/notas.md`).

## Fuera de alcance

Escritura de derecha a izquierda (RTL), motor del generador, backend, autenticacion y logica de negocio (epic EPIC-001). Cualquier US de otro hito. Renombrar o modificar los componentes existentes (`NCheckbox`, `NField`, `NSelect`, `NDatePicker`): se renombran en HITO-019 sin alias; este hito los usa con su nombre actual y no los edita.
