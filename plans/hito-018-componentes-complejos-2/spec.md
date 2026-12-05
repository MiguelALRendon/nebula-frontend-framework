# Spec — HITO-018 Componentes complejos II

> QUE y POR QUE. Sin codigo ni el «como». Origen: biblia del proyecto `sistema-diseno-nebula` (requerimientos.md, US-063 en :1468-1488 y US-064 en :1490-1509); agrupamiento propuesto por el planner y confirmado por el usuario.

## Problema

El generador de interfaces del ERP necesita cinco componentes que no estan entre los 100 de la lista base (FEAT-017, requerimientos.md:103-104): tres de datos tabulares (tabla virtualizada, tabla dinamica y rejilla de renglones editable) y dos de interaccion global (tablero de widgets reorganizable y paleta de comandos). Sin ellos las pantallas con miles de filas, resumenes cruzados, captura de lineas de factura u orden y paneles de control personalizables se armarian a mano en cada pantalla.

## Comportamiento esperado

- **US-063 — Tablas virtualizada, dinamica y de renglones editables** (FEAT-017): NebulaVirtualTable, NebulaPivotTable y NebulaEditableLineGrid.
- **US-064 — Tablero de widgets y paleta de comandos** (FEAT-017): NebulaWidgetBoard y NebulaCommandPalette. Las reglas de negocio de US-064 (requerimientos.md:1498) remiten a los ADR 0017 y 0018: el tablero solo se reorganiza en modo de edicion explicito, con ajuste a rejilla, un gesto de confirmar o cancelar y alternativa por teclado; la paleta cubre modulos y acciones, nunca registros de negocio.

## Criterios de aceptacion

- [ ] AC-063.1 (US-063): NebulaVirtualTable muestra una tabla virtualizada para miles de filas.
- [ ] AC-063.2 (US-063): NebulaPivotTable muestra una tabla dinamica.
- [ ] AC-063.3 (US-063): NebulaEditableLineGrid muestra una rejilla de renglones editable para lineas de factura u orden, que se editan en la rejilla.
- [ ] AC-063.4 (US-063): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.
- [ ] AC-064.1 (US-064): NebulaWidgetBoard permite reorganizar los widgets solo en modo de edicion explicito.
- [ ] AC-064.2 (US-064): NebulaCommandPalette busca vistas y acciones de navegacion y no busca registros.
- [ ] AC-064.3 (US-064): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

## Criterio de pruebas del hito

- [ ] Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.

## Dependencias de hitos previos

Detener el hito si alguna precondicion no se cumple (cada una se comprueba en el paso 1.1 o 2.1 con el comando indicado):

| Hito | Precondicion comprobable |
|---|---|
| HITO-001 | Existen `docs/catalog/checklist-validacion-componentes.md` y `docs/catalog/catalogo-subestados.md`, el checklist esta aprobado por Gestion de proyecto (AC-066.2) y `tsx` carga los steps `.ts` (`grep -n tsx package.json cucumber.js`). |
| HITO-002 | Existen `useI18n`, `useRegion`/`formatNumber`/`formatMoney`/`formatDate`, `data-density`, `--tap`, `.n-num`, `@lucide/vue` (`grep -n "@lucide/vue" packages/ui/package.json`) y el cargador `.vue` `tests/support/vue-sfc.cjs`. |
| HITO-003 | happy-dom y `@vue/test-utils`; Histoire con `__sandbox.html`; `packages/ui/e2e/{matrix,a11y}.ts`; scripts `perf`, `check:changed`, `test:visual`, `test:a11y`, `test:browsers`, `test:fps`; `scripts/check-vue-styles.mjs`; Stryker con `src/components/**`. |
| HITO-004 | `NebulaNumberInput` exportado desde `packages/ui/src/index.ts` (lo compone NebulaEditableLineGrid). |
| HITO-006 | `NSelect` acepta `id`, `describedBy` e `invalid` (paso 3.2; etiqueta externa en NebulaEditableLineGrid). |
| HITO-007 | `NebulaTable.vue` exportado con `TableColumn` y `TableSort`, y `packages/ui/src/utils/table.ts`. |
| HITO-009 | Tipos `NavItem` y `NavGroup` en `packages/ui/src/utils/shell/` (US-024), de los que la paleta toma los modulos. |
| HITO-013 | `packages/ui/src/utils/{layers,useFocusTrap,hotkeys}.ts` (`useLayer`, `useFocusTrap`, `registerHotkey`) y ADR 0026 aprobado. |
| HITO-016 | Entradas multiples publicadas: `packages/ui/lib-entries.ts` y `packages/ui/tests/entries.test.ts` (TD-25); este hito solo agrega las suyas (pasos 1.15 y 2.16). |

Dependencias internas: el increment 1 (US-063) no depende del 2; el 2 (US-064) no depende del 1. El QA Increment (3) depende de ambos.

## Fuera de alcance

Escritura de derecha a izquierda (RTL), motor del generador, backend, autenticacion y logica de negocio (epic EPIC-001). Cualquier US de otro hito. Busqueda de registros en la paleta (ADR 0018). Arrastre libre fuera de un panel de control (ADR 0017). Migracion de componentes existentes al prefijo Nebula (HITO-019).
