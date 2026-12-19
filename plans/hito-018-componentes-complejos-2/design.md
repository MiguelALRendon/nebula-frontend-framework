# Design — HITO-018 Componentes complejos II

> Diseno del hito. Modulo: existente `packages/ui`. Cubre FEAT-017 (parte 2).

## Contexto

Cinco componentes nuevos, nombrados Nebula* desde el inicio (archivo `packages/ui/src/components/Nebula<Nombre>.vue`): NebulaVirtualTable, NebulaPivotTable, NebulaEditableLineGrid, NebulaWidgetBoard y NebulaCommandPalette. Los componentes existentes conservan su nombre actual (NModal, NIcon, etc.) hasta HITO-019; este hito los usa con ese nombre y lo declara.

## Decisiones (opcion elegida vs descartadas)

| Decision | Elegida | Descartadas + por que | Fuente |
|---|---|---|---|
| Base de NebulaVirtualTable | Markup propio (`role="grid"`) que reutiliza de HITO-007 los tipos `TableColumn`/`TableSort`, el comparador de `utils/table.ts`, `.n-num` y los mismos tokens | Componer NebulaTable: su design.md y su plan (1.1 a 1.9) no dan slot de cuerpo, filas externas ni cabecera separable; pasarle solo la ventana rompe `aria-rowindex`, totales y alto de desplazamiento. Ampliar su API: toca un hito cerrado | plans/hito-007-tablas-y-filtros/plan.md pasos 1.1 a 1.9 |
| Base de NebulaPivotTable | Componer NebulaTable con su API publica: `columns` dinamicas (`numeric`, `total` como funcion, `format`) y `rows` generadas por `buildPivot`, sin `sortable` | Tabla propia: duplica semantica, tarjetas en movil y pie de totales | plans/hito-007-tablas-y-filtros/plan.md pasos 1.1, 1.6, 1.9 |
| Base de NebulaEditableLineGrid | Coexiste con NebulaTable: markup propio con `role="grid"` | Componer sobre NebulaTable: la edicion por celda con navegacion de foco tipo rejilla no encaja con una tabla de solo lectura | Patron grid de WAI-ARIA APG, https://www.w3.org/WAI/ARIA/apg/patterns/grid/ |
| Virtualizacion | Propia: ventana de filas calculada con altura de fila fija y relleno superior e inferior | Biblioteca de terceros: exigiria un ADR con alternativa, peso y licencia (ADR 0014:29) y peso extra por punto de entrada (AC-057.2) | ADR 0014:29; requerimientos.md AC-057.2 |
| Tablero de widgets | Rejilla propia con eventos de puntero, solo dentro de un panel de control y bajo modo de edicion | Arrastre libre en toda la aplicacion (descartado por ADR 0017) | docs/adr/0017-tablero-de-widgets-arrastrables.md:19-23; DESIGN.md:315-319 |
| Paleta de comandos | Superficie propia con clase `.glass` (packages/tokens/css/base.css:42) que escala desde `lastPointer` (packages/ui/src/utils/pointer.ts:2); coexiste con NModal (no se compone: NModal es nivel 4 y la paleta nivel 3) | Componer sobre NModal: nivel de vidrio distinto (NModal.vue:6 dice nivel 4; ADR 0018:21 pide nivel 3) | docs/adr/0018-paleta-de-comandos.md:19-21 |
| Capas | La paleta usa `useLayer` (z-index, `onEscape`, retorno de foco) y `useFocusTrap` de HITO-013; no instala Escape global. El tablero NO es una superposicion y no se registra como capa | z-index quemados; registrar el tablero como capa (instalaria el `keydown` en `window` que el paso 2.7 prohibe) | plans/hito-013-superposiciones-y-flotantes/plan.md 1.3 a 1.5 y C7 |
| Atajo de la paleta | El componente escucha su `hotkey` en `window` mientras esta montado (se retira al desmontar; prop vacia lo desactiva) y lo declara con `registerHotkey`, que solo lista y no enlaza | Esperar a que la aplicacion lo enlace: ADR 0018 exige que la paleta se abra con atajo. Supuesto — verificar (recomendado: aceptar; HITO-013 pregunta 11) | docs/adr/0018-paleta-de-comandos.md:19-21; HITO-013 plan 1.15 |
| Arrastre sin arrastrar | En edicion, cada widget tiene botones de mover y redimensionar (un solo puntero) ademas del teclado | Solo teclado: no cumple WCAG 2.2 criterio 2.5.7 | https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html |
| Migracion de solapes | Ninguna en este hito: la paleta no reemplaza stores/menu.ts ni GlassMenu | Migrarlos aqui: fuera del alcance | HITO-013 / HITO-019 |

## Tabla de requisitos comunes por componente

| Componente | US-051 densidad | US-052 textos | US-053 cifras/estados | US-054 catalogo | US-055 a11y | US-057 presupuesto | US-060 iconos | US-070 formato regional |
|---|---|---|---|---|---|---|---|---|
| NebulaVirtualTable | aplica | aplica | aplica (cifras tabulares a la derecha; sin estados propios) | aplica | aplica | aplica | aplica (orden, indicadores) | aplica (fechas, importes, cantidades) |
| NebulaPivotTable | aplica | aplica | aplica (totales tabulares a la derecha) | aplica | aplica | aplica | aplica (estado vacio, heredado de NebulaTable) | aplica (importes, cantidades) |
| NebulaEditableLineGrid | aplica | aplica | aplica (cantidad, precio, subtotal, total) | aplica | aplica | aplica | aplica (anadir/quitar renglon, error) | aplica (importes, cantidades) |
| NebulaWidgetBoard | aplica | aplica | no aplica: el tablero no muestra cifras ni estados; el contenido es de cada widget | aplica | aplica | aplica | aplica (agarre, editar, confirmar, cancelar) | no aplica: no formatea valores |
| NebulaCommandPalette | aplica | aplica | no aplica: no muestra cifras ni estados de negocio | aplica | aplica | aplica | aplica (icono de modulo/accion, buscar) | no aplica: no formatea valores |

Fuentes: requerimientos.md:1198-1215 (US-051), 1222 (US-052), 1244-1265 (US-053), 1267-1286 (US-054), 1288-1310 (US-055), 1334-1360 (US-057), 1402 (US-060), 1617 (US-070). Regla de cifras de US-063: requerimientos.md:1473; DESIGN.md:52.

## Lineamientos comunes

- Estilos solo con variables CSS de `@nebulafrw/tokens`; DESIGN.md es la fuente de verdad visual y no se modifica (CLAUDE.md).
- Objetivo tactil de 24x24 px CSS: fuente biblia US-051 AC-051.2 (requerimientos.md:1198-1215; AC-051.4 dice que 44 px no se exige) y biblia/notas.md:6. El ADR 0004 se cita solo para el mecanismo `--density`; su cifra de 44 px esta superada y la reemplaza el ADR 0019 de HITO-001.
- Estados de negocio sobre cuatro tonos (biblia y notas.md; ADR 0006 superado por ADR 0019). Este hito no define estados de negocio propios; si un widget o columna los muestra, usa el catalogo `docs/catalog/catalogo-subestados.md` (HITO-001).
- Sin comentarios en el codigo (.claude/rules/comentarios.md).
- Reglas de implementacion y pruebas: plan.md «Convenciones comunes» (C1 a C4). El arrastre del tablero usa listeners de puntero en `window` solo mientras dura (patron de HITO-008 4.3).
- Checklist US-066: `docs/catalog/checklist-validacion-componentes.md`; resultado en `docs/catalog/registro-validacion/<componente>.md`. Supuesto — verificar: HITO-001 cerrado y checklist aprobado (AC-066.2); si no, detener.

## Contratos consumidos (nombres exactos)

- HITO-002: `useI18n().t('nebula.<componente en minusculas>.<texto>', params)` con claves en `utils/i18n/{es,en}.ts` (sin motor de plurales: `...One`/`...Many`); densidad por `data-density` (`--density` es informativo), `--h-row`, `--h-control*`, `--sp-2` a `--sp-6`, `--tap`; `.n-num`; prop `region?` con `useRegion`, `formatNumber`, `formatMoney`, `formatDate`; iconos por `IconName` del registro (`icons/index.ts`).
- HITO-003: `components/<Nombre>.story.vue`, `e2e/<Nombre>.{visual,a11y,browsers,density}.spec.ts` (y `.perf.spec.ts` con `@fps`), `/__sandbox.html?storyId=&variantId=`, matriz de 8 (`e2e/matrix.ts`), `perf-entries.json` + `npm run perf`, `npm run check:changed` (unica compuerta 80/60), `scripts/check-vue-styles.mjs` (`theme-check-vue`).
- Gherkin: `# language: es`, exactamente un `@happy` al final de cada `.feature`, todos con `@cubre`; steps `.ts` con `tsx` y `tests/support/vue-sfc.cjs`.
- HITO-009: `NavGroup`/`NavItem { id; label; icon?; children?; disabled?; navigable? }`.
- HITO-013: `useLayer`, `useFocusTrap`, `registerHotkey`.
- HITO-016 (design.md «Entradas múltiples»): `src/entries/<clave>.ts`, `libEntries` en `packages/ui/lib-entries.ts`, `exports["./<clave>"]` con tipos en `dist/entries/`, `perf-entries.json`; no se editan `vite.config.ts` ni `external`. Los cinco componentes siguen exportados tambien desde la raiz (supuesto — verificar).

## Prueba simultanea

Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.

## Preguntas abiertas para el usuario

1. Umbral de "miles de filas": se supone 10 000 filas con a lo sumo (altura/alturaFila + 2*overscan) filas en el DOM y 60 fps (ADR 0014:27). Supuesto — verificar.
2. Altura de fila de NebulaVirtualTable: fija por densidad (`--h-row`, medida en el DOM) sin filas de altura variable; prop `rowHeight?` para fijarla. En movil sigue siendo tabla con desplazamiento horizontal (sin tarjetas), sin seleccion, totales ni filas expandibles (AC-063.1 no los pide). Supuesto — verificar (recomendado: aceptar).
3. Operaciones de NebulaPivotTable: suma, conteo, promedio, minimo y maximo, con totales por fila, por columna y general; sin arrastrar campos entre ejes en runtime (los ejes se cambian por props); varios `colFields` se aplanan en una sola cabecera («2026 / Enero»), sin cabeceras agrupadas ni expandir/contraer ni orden. Supuesto — verificar (recomendado: aceptar).
4. Reglas de NebulaEditableLineGrid: columnas con `type` texto, numero o seleccion; obligatorio y numero >= 0 como validaciones por columna; columnas calculadas con `compute(row)` (subtotal); total como suma de las columnas con `total`; agregar y quitar renglones (la aplicacion aporta `newRow()`); teclado en dos modos (navegacion y edicion, APG grid). Supuesto — verificar.
5. Rejilla de NebulaWidgetBoard: 12 columnas, colisiones resueltas empujando el widget desplazado hacia abajo; en movil (`BP.mobile`) los widgets se apilan en una columna por orden `y`, `x`, y en edicion solo se reordenan con los botones subir/bajar. Supuesto — verificar (recomendado: aceptar).
6. Atajo de NebulaCommandPalette: `Ctrl+K` / `Cmd+K`, registrado en el registro de atajos de HITO-013. Supuesto — verificar.
7. Nivel 3 «Flotante» de la paleta (ADR 0018:21; DESIGN.md §5.3): se usa `.glass` con `--float-shadow` (tokens.css). Supuesto — verificar (recomendado: aceptar).
8. Modulos de la paleta: prop `modules: NavGroup[]`, el mismo valor que recibe la barra lateral; se listan los items navegables y no deshabilitados. Supuesto — verificar.
9. NebulaVirtualTable no compone NebulaTable (no tiene slot de cuerpo). Supuesto — verificar (recomendado: aceptar markup propio).
