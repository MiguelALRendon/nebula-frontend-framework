# Design — HITO-007 Tablas y filtros

> Diseno del hito. Modulo: existente `packages/ui`. Cubre FEAT-003 (parte 1). Todo nombre de prop, evento o umbral que la biblia no fija esta marcado «supuesto — verificar» y listado en «Preguntas abiertas para el usuario».

## Contexto

La tabla de la demo (`apps/demo/src/views/ProjectsView.vue:136-161`) depende de datos de la demo (`projects`, `statusMeta`, `clientById`, `UserAvatarStack`). Convertirla en componente exige rediseñar como recibe datos, no moverla de carpeta (entendimiento.md:141). Solo la parte visual se toma como referencia: encabezado ordenable (`:141-143`), seleccion con casilla tri-estado (`:140`), tarjetas en movil con `@media (max-width: 720px)` (`:222-235`), pie de pagina con 5/8/12 por pagina (`:165-169`).

## Decisiones (opcion elegida vs descartadas)

| Decision | Elegida | Descartadas + por que | Fuente |
|---|---|---|---|
| Origen de NebulaTable | Rediseñar la API generica (columnas y filas por props, celdas por slots) tomando la tabla de la demo como referencia visual | Mover el archivo tal cual (acoplado a datos de la demo) | entendimiento.md:141 y :109; ADR 0002 solo respalda el criterio de pertenencia (agnostico, props/slots) |
| Nombres | Archivos `packages/ui/src/components/Nebula<Nombre>.vue`, export `Nebula<Nombre>` | Prefijo N (se renombra en HITO-019, sin alias; entendimiento.md:96 y notas.md:6) | biblia |
| Ordenar | NebulaTable ordena localmente (comparador estable numerico/texto) salvo `manual-sort`, y siempre emite `update:sort` | Solo emitir (obliga a toda app a ordenar) | supuesto — verificar |
| Movil | `useMedia(BP.mobile)` (`packages/ui/src/utils/useMedia.ts:3`, ≤ 720 px, calibrado en DEMO-NOTES.md) | Media query solo CSS (no cambia la estructura accesible) | useMedia.ts:2-3 |
| Visibilidad de NebulaPagination (AC-016.2) | Con `total` ≤ 5 (minimo de las opciones de tamaño): se oculta el selector de tamaño y los controles de pagina/salto y queda solo el contador textual «n de n». Con `total` = 0: contador «0 de 0». Con `total` > 5: todo visible | Ocultar todo el componente (descartado: el contador informa a lectores de pantalla y confirma que no faltan filas) | supuesto — verificar: propuesta del asistente que la biblia delega (requerimientos.md:452; entendimiento.md:95); Gestion de proyecto la revisa en el checklist (AC-066.5, requerimientos.md:1549) |
| Persistencia de ColumnChooser | Sin persistencia propia: emite `update:columns`; la aplicacion guarda | localStorage interno (contradice AC-017.2 y «funciones sin efecto real», entendimiento.md:147) | requerimientos.md:474 |
| Reordenar columnas | Botones «subir/bajar» por columna (teclado y lector) | Solo arrastrar (WCAG 2.2 exige alternativa a arrastre, criterio 2.5.7 AA) | supuesto — verificar |
| Modelo del QueryBuilder | Arbol `QueryGroup { id, combinator: 'and'\|'or', children: (QueryCondition\|QueryGroup)[] }`, `QueryCondition { id, field, operator, value }`, v-model, `maxDepth` por defecto 4 | Lista plana con un unico Y/O (lo que hoy hace la demo, `ProjectsView.vue:120-131`; no cumple AC-018.1) | supuesto — verificar (profundidad y nombres) |
| Panel del QueryBuilder en movil | Movil: panel a pantalla completa propio (`role="dialog"`, `aria-modal`); contenedor menor a 480 px: ventana emergente con `NModal` existente (`NModal.vue:8`, props `modelValue`, `title`, `width`) | Esperar al servicio de capas (HITO-013, ADR 0026) | supuesto — verificar (480 px). Coexiste con NModal; la migracion al servicio de capas es de HITO-013 |

## Solapes con componentes existentes

| Existente (nombre actual) | Decision | Motivo | Migracion |
|---|---|---|---|
| NCheckbox | Componer (casillas de seleccion de la tabla y del selector de columnas) | Ya tiene `indeterminate` (uso en `ProjectsView.vue:140`) | HITO-019 solo renombra |
| NSelect | Componer (tamaño de pagina, operador y campo del QueryBuilder) | Evita duplicar el desplegable | HITO-019 renombra |
| NSegmented | Componer (selector de densidad de la barra) | Misma semantica radiogroup | HITO-019 renombra |
| NButton, NIcon, NBadge, NSkeleton | Componer | Base visual comun | HITO-019 renombra |
| NModal | Componer en NebulaQueryBuilder contenedor pequeño | Dialogo ya probado | HITO-013 migra al servicio de capas |
| NField, NDatePicker | Componer para valores `text/number/date` del QueryBuilder | Evita duplicar entradas | HITO-019 / hitos de formulario |
| FloatingBar (acciones masivas de la demo) | Coexistir: la barra de herramientas muestra las acciones masivas en linea; FloatingBar sigue siendo de la demo | Roles distintos | HITO-011 decide el uso en la demo |

## Requisitos comunes por componente

| Componente | US-051 densidad | US-052 textos | US-053 cifras/estados | US-054 catalogo | US-055 a11y | US-057 presupuesto | US-060 iconos | US-070 formato regional |
|---|---|---|---|---|---|---|---|---|
| NebulaTable | aplica | aplica | aplica: cifras tabulares a la derecha; estados: no aplica, el estado de negocio llega por slot de celda | aplica | aplica | aplica | aplica | no aplica: no formatea valores; la columna trae `format` (supuesto — verificar) |
| NebulaPagination | aplica | aplica | aplica: «1–8 de 12» en cifras tabulares; estados: no aplica | aplica | aplica | aplica | aplica | aplica: separador de miles del total (supuesto — verificar nombre del formateador de HITO-002) |
| NebulaTableToolbar | aplica | aplica | aplica: contador «n seleccionados»; estados: no aplica | aplica | aplica | aplica | aplica | no aplica: sin fechas ni importes propios |
| NebulaColumnChooser | aplica | aplica | no aplica: sin cifras ni estados | aplica | aplica | aplica | aplica | no aplica: sin valores regionales |
| NebulaFilterChips | aplica | aplica | no aplica: el valor llega formateado por la aplicacion | aplica | aplica | aplica | aplica | no aplica: el valor llega formateado |
| NebulaQueryBuilder | aplica | aplica | no aplica: sin cifras propias ni estados | aplica | aplica | aplica | aplica | aplica: campos `number` y `date` aceptan formato regional via NField/NDatePicker (supuesto — verificar) |

Fuentes: requisitos US-051 (requerimientos.md:1198-1215), US-052 (:1222), US-053 (:1244-1262), US-054 (:1267), US-055 (:1288), US-057 (:1334), US-060 (:1402), US-070 (:1617).

## Lineamientos comunes

- Objetivo tactil minimo 24×24 px: fuente biblia US-051 AC-051.2 (requerimientos.md:1198-1215; AC-051.4 dice que 44 px no se exige) y `biblia/notas.md`. El ADR 0004 se cita SOLO para el mecanismo `--density`; superado en 44 px, lo reemplaza el ADR 0019 de HITO-001.
- Cuatro tonos para estados de negocio: fuente biblia (entendimiento.md:97) y `biblia/notas.md`; ADR 0006 superado por ADR 0019. En este hito ningun componente muestra estados propios.
- Estilos solo con variables CSS de `@nebula/tokens`; DESIGN.md no se modifica (CLAUDE.md); las ambiguedades van a DEMO-NOTES.md.
- Sin comentarios en el codigo (`.claude/rules/comentarios.md`).
- Idioma: ningun texto fijo en los componentes (diccionario inyectable de HITO-002).
- Gobierno: checklist en `docs/catalog/checklist-validacion-componentes.md`; resultado de cada componente en `docs/catalog/registro-validacion/<componente>.md`.

## Preguntas abiertas para el usuario

1. Regla de visibilidad de NebulaPagination con ≤ 5 filas (propuesta de la tabla de decisiones): ¿se aprueba en la revision del checklist (AC-066.5)?
2. NebulaTable: ¿ordena localmente por defecto o solo emite el orden?
3. NebulaTable: ¿los totales suman las filas recibidas (pagina actual) o un total aportado por la aplicacion?
4. NebulaColumnChooser: ¿botones subir/bajar mas arrastre opcional, o solo botones?
5. NebulaQueryBuilder: profundidad maxima de anidado (4) y umbral de «contenedor pequeño» (480 px).
6. Nombre del composable/token de HITO-002 para textos, densidad, cifras tabulares y formato regional (los pasos usan «el que exporte HITO-002»).
7. Lista de operadores por tipo de campo (texto, numero, enumeracion, fecha) del QueryBuilder.

## Prueba simultanea

Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.
