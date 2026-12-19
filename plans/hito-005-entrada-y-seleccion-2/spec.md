# Spec — HITO-005 Entrada y selección II

> QUE y POR QUE. Sin codigo ni el «como». Origen: biblia del proyecto `sistema-diseno-nebula`; propuesta del planner para el agrupamiento.

## Problema

Segunda mitad de FEAT-001: la librería no tiene campo con búsqueda asíncrona, selección múltiple, etiquetas libres, selección jerárquica, valoración, código de verificación ni carga de archivos. Hoy solo existen NSelect (lista cerrada, `packages/ui/src/components/NSelect.vue:7`) y NObjectPicker (selección en ventana, `NObjectPicker.vue:11`), que no cubren estos casos.

## Comportamiento esperado

- **US-007 — Campo con búsqueda asíncrona** (FEAT-001): NebulaCombobox, un campo con búsqueda asíncrona, para elegir registros de una lista que la aplicación llena según lo que la persona escribe.
- **US-008 — Selección múltiple y etiquetas libres** (FEAT-001): NebulaMultiSelect y NebulaTagInput como entradas de valores múltiples, para elegir varios valores o capturar etiquetas libres con un control reutilizable.
- **US-009 — Selección jerárquica por niveles** (FEAT-001): NebulaCascader, una selección jerárquica por niveles, para elegir un valor dentro de jerarquías como país, estado y ciudad.
- **US-010 — Valoración y código de verificación** (FEAT-001): NebulaRating y NebulaOtpInput, para capturar valoraciones y códigos de verificación con controles reutilizables.
- **US-011 — Carga de archivos** (FEAT-001): NebulaFileUpload, una zona de carga de archivos, para adjuntar archivos en las pantallas con progreso y límites visibles.

## Criterios de aceptacion

- [ ] AC-007.1 (US-007): NebulaCombobox permite buscar de forma asíncrona, cargar los resultados de forma diferida y ofrece «crear nuevo».
- [ ] AC-007.2 (US-007): La búsqueda asíncrona de NebulaCombobox viene activada por defecto y puede desactivarse.
- [ ] AC-007.3 (US-007): NebulaCombobox solo muestra estados y avisa con eventos; la aplicación obtiene los datos.
- [ ] AC-007.4 (US-007): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.
- [ ] AC-008.1 (US-008): NebulaMultiSelect permite elegir varios valores, los muestra como etiquetas y ofrece búsqueda interna.
- [ ] AC-008.2 (US-008): NebulaTagInput permite escribir etiquetas libres con Enter, acepta el pegado de varias etiquetas y las valida.
- [ ] AC-008.3 (US-008): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.
- [ ] AC-009.1 (US-009): NebulaCascader permite elegir un valor recorriendo niveles, por ejemplo país, estado y ciudad.
- [ ] AC-009.2 (US-009): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.
- [ ] AC-010.1 (US-010): NebulaRating permite dar una valoración por estrellas o por niveles, y se maneja con teclado.
- [ ] AC-010.2 (US-010): NebulaOtpInput permite capturar un código de verificación por casillas, con avance automático.
- [ ] AC-010.3 (US-010): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.
- [ ] AC-011.1 (US-011): NebulaFileUpload ofrece una zona de arrastre, la lista de archivos, el progreso, los tipos permitidos y el tamaño máximo.
- [ ] AC-011.2 (US-011): Las funciones por defecto de NebulaFileUpload vienen activadas y pueden desactivarse.
- [ ] AC-011.3 (US-011): NebulaFileUpload solo muestra estados y avisa con eventos; la aplicación envía, guarda y persiste los archivos.
- [ ] AC-011.4 (US-011): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

## Criterio de pruebas del hito

- [ ] Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.

## Fuera de alcance

Escritura de derecha a izquierda (RTL), motor del generador, backend, autenticacion y logica de negocio (epic EPIC-001). Cualquier US de otro hito. Dentro de este hito no se migran NSelect, NObjectPicker ni el z-index de las capas (HITO-013, ADR 0026) ni el renombrado de componentes existentes (HITO-019).

## Dependencias de hitos previos

Detener si alguna no se cumple.

- HITO-001 cerrado (US-066 checklist aprobado, AC-066.2; US-067 catálogo de sub-estados aprobado, AC-067.2): existen `docs/catalog/checklist-validacion-componentes.md` y `docs/catalog/catalogo-subestados.md`. Comprobable: ambos archivos existen y su estado es «aprobado».
- HITO-001 paso 1.0 aplicado: `tsx` instalado y `cucumber.js` carga steps `.ts`.
- HITO-002 cerrado (US-051, US-052, US-053, US-060, US-070): densidad por `data-density`, diccionario `useI18n`, clase `.n-num`, `resolveStatus`, registro de iconos con `@lucide/vue` y formatos regionales MX/US/CA. Comprobable: `grep -rn "data-density" packages/tokens/css` devuelve el bloque compacto, existen `packages/ui/src/utils/{i18n,region,status}.ts` y `packages/ui/package.json` depende de `@lucide/vue`.
- HITO-003 cerrado (US-054 a US-057): happy-dom y @vue/test-utils (hoy `packages/ui/vitest.config.ts:9` usa `jsdom`), Histoire 1.0.0-beta.2, `@playwright/test`, `@axe-core/playwright`, Stryker con `src/components/**`, umbrales 80/60 y concurrencia (Vitest `fileParallelism`, Playwright `workers`, Stryker `concurrency`), workflow de CI para capturas. Comprobable: `npm test -w @nebulafrw/ui` corre con happy-dom, `stryker-config.json` incluye `src/components/**`, existen `packages/ui/e2e/matrix.ts`, `packages/ui/e2e/a11y.ts` y `scripts/measure-entry-weight.mjs`, y `packages/ui/package.json` declara `check:changed`, `story:build`, `test:visual`, `test:a11y`, `test:browsers` y `perf`.
- HITO-004 recomendado (patrón de estructura de los primeros componentes `Nebula*`; no hay dependencia de código).

Dependencias internas entre increments: ninguna; cada US es independiente. Orden: US-007, US-008, US-009, US-010, US-011 (el orden de la biblia).
