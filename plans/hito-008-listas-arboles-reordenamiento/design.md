# Design — HITO-008 Listas, árboles y reordenamiento

> Diseno del hito. Modulo: existente `packages/ui`. Cubre FEAT-003 (parte 2). Los nombres de props, eventos y slots que la biblia no fija estan marcados "supuesto — verificar" y listados en «Preguntas abiertas para el usuario».

## Contexto

Ocho componentes nuevos, todos `Nebula*` desde el inicio (archivo `packages/ui/src/components/Nebula<Nombre>.vue`), agnosticos del dominio (entendimiento.md seccion 9). Los componentes existentes conservan su nombre N* hasta HITO-019; este hito los usa con su nombre actual (NAvatar, NIcon, NButton, NModal, NSkeleton) y lo declara en cada paso.

## Decisiones (opcion elegida vs descartadas)

| Decision | Elegida | Descartadas + por que | Fuente |
|---|---|---|---|
| Reordenamiento | Implementacion propia con eventos de puntero (Pointer Events) y alternativa de teclado (boton «mover arriba/abajo» y modo «tomar/soltar» con Espacio y flechas) | Libreria externa de drag-and-drop (descartada: ADR 0014 exige un ADR corto con alternativa, peso y licencia para cada biblioteca nueva, `docs/adr/0014-rendimiento-y-dependencias-externas.md:29`, y un reordenamiento simple no lo justifica) | ADR 0010 (teclado completo, WCAG 2.2 2.5.7 arrastre con alternativa); ADR 0017:21-23 (mismo criterio de alternativa por teclado para arrastre) |
| Arbol | Un componente NebulaTree con patron ARIA `tree`/`treeitem`; carga diferida por la prop `loadChildren` | Tabla jerarquica (descartada: es HITO-007) | WAI-ARIA APG Tree View, https://www.w3.org/WAI/ARIA/apg/patterns/treeview/ |
| NebulaTreeSelect | Boton disparador dentro del slot de NebulaFormField (HITO-006) que abre un panel con NebulaTree; en movil abre NModal (existente). NField no sirve: no tiene slot (`NField.vue`) | NebulaPopover (descartado: es de HITO-013, posterior); reutilizar NObjectPicker (descartado: es un selector de lista plana con busqueda en NModal, `packages/ui/src/components/NObjectPicker.vue:12`, sin jerarquia) | solape declarado abajo |
| NebulaTransfer | Compone dos NebulaList con seleccion multiple y botones de mover | Un solo componente con listas internas duplicadas (descartado: duplica NebulaList) | Dependencia interna de spec.md |
| «Estados» de NebulaList (AC-019.1) | Estados de interaccion (hover, foco, seleccionado, deshabilitado, cargando) mas un `status` opcional (id de sub-estado) resuelto con `resolveStatus` de HITO-002 a tono, icono y texto | Colores nuevos por estado (descartado: US-053 prohibe anadir colores) | requerimientos.md:1244-1262; notas.md:6 |

### Solape con componentes existentes

| Existente | Nuevo | Decision | Motivo | Migracion |
|---|---|---|---|---|
| NObjectPicker (`index.ts`, grep `NObjectPicker`) | NebulaTreeSelect | Coexistir | Distinta interaccion: lista plana multiple vs un nodo de arbol | HITO-019 renombra NObjectPicker; sin fusion |
| NebulaFormField (HITO-006) | NebulaTreeSelect | Componer (etiqueta, ayuda, error); el disparador toma el neumorfismo de campo con tokens (DESIGN.md 10.2) | NField solo pinta su propio input | Ninguna |
| NebulaCascader (HITO-005) | NebulaTreeSelect | Coexistir | Cascader elige una hoja por columnas y devuelve la ruta, sin carga diferida; TreeSelect elige cualquier nodo de un arbol con carga diferida | Sin fusion; documentar (paso 3.17) |
| NModal | NebulaTreeSelect en movil; NebulaSortableList en contenedor pequeño | Componer sin editarlo; pantalla completa de la lista es un panel propio (NModal no tiene ese modo; mismo patron que HITO-007) | AC-022.3 | HITO-013 lo migra al servicio de capas; HITO-019 renombra y traduce su boton de cierre |
| NSkeleton | NebulaList estado cargando | Componer | Ya existe el esqueleto | HITO-019 renombra |

## Requisitos comunes por componente

Leyenda: A = aplica, N = no aplica con motivo. «US-051» = densidad comodo/compacto y 24 px; «US-052» = textos; «US-053» = cifras tabulares y estados sobre cuatro tonos; «US-054» = Histoire y capturas; «US-055» = accesibilidad; «US-057» = presupuesto de peso; «US-060» = iconos; «US-070» = formato regional.

| Componente | US-051 | US-052 | US-053 | US-054 | US-055 | US-057 | US-060 | US-070 |
|---|---|---|---|---|---|---|---|---|
| NebulaList | A | A (etiqueta de lista, «sin resultados», cargando) | A (estados con tono, icono y texto; meta numerica tabular) | A | A | A | A (icono de estado) | N: no formatea fechas ni numeros, los recibe formateados |
| NebulaListItem | A (fila 24 px minimo en objetivo de accion) | A (etiquetas de acciones) | A (meta numerica tabular a la derecha) | A | A | A | A (acciones con icono) | N: idem |
| NebulaDescriptionList | A (espaciado y columnas) | N: no tiene texto propio, etiquetas y valores los da el consumidor | A (valores numericos alineados a la derecha con la clase tabular) | A | A | A | N: sin iconos propios | N: valores llegan formateados |
| NebulaTree | A (fila y expansor >= 24 px) | A (cargando, error de carga, «sin nodos») | N: los nodos son texto, el consumidor pasa cifras por slot | A | A | A | A (chevron, carpeta, cargando) | N: sin fechas ni numeros |
| NebulaTreeSelect | A | A (placeholder, limpiar, «sin resultados») | N: no muestra estados de negocio ni cifras | A | A | A | A (chevron, limpiar) | N: sin fechas ni numeros |
| NebulaTransfer | A | A (titulos «disponibles»/«asignados», botones mover, «n de m») | A (contador «n de m» tabular) | A | A | A | A (flechas de mover) | A: contador con `formatNumber` de la region activa |
| NebulaEmptyState | A | A (mensaje y accion por defecto vienen por prop o diccionario) | N: no muestra cifras ni estados de negocio | A | A (ilustracion con `aria-hidden`, animacion respeta movimiento reducido) | A | A (ilustracion SVG propia; icono Lucide opcional en la accion) | N: sin fechas ni numeros |
| NebulaSortableList | A (asa de arrastre >= 24 px) | A (instrucciones de teclado, anuncios «movido a la posicion n de m») | A (posicion tabular en el anuncio visible) | A | A | A | A (asa, mover arriba/abajo) | A: posicion «n de m» con `formatNumber` |

## Requisitos de accesibilidad especificos (ADR 0010, patrones APG)

- NebulaList: `role="list"` sin seleccion; `listbox` con seleccion (`aria-multiselectable` en `multiple`), sin controles dentro de las `option`; flechas arriba/abajo, Inicio, Fin, Espacio selecciona, Enter activa.
- NebulaDescriptionList: elemento semantico `dl`/`dt`/`dd`.
- NebulaTree: `role="tree"`, `treeitem`, `aria-expanded`, `aria-level`, `aria-setsize`, `aria-posinset`; flechas derecha/izquierda expanden/contraen, Inicio/Fin, Enter selecciona, asterisco expande hermanos (APG Tree View).
- NebulaTreeSelect: `role="combobox"` con `aria-expanded`, `aria-haspopup="tree"`, `aria-controls` al arbol abierto; el foco real pasa al arbol (sin `aria-activedescendant`); Escape cierra y devuelve el foco.
- NebulaTransfer: dos `listbox` etiquetadas, botones con `aria-label`, anuncio con `aria-live="polite"` del resultado.
- NebulaEmptyState: `role="status"` solo cuando aparece tras una accion del usuario; la ilustracion `aria-hidden="true"`.
- NebulaSortableList: asa con `aria-describedby` de las instrucciones; modo «tomar» con Espacio, flechas mueven, Espacio suelta, Escape cancela; anuncio `aria-live="assertive"` de cada movimiento (WCAG 2.2 criterio 2.5.7).

## Preguntas abiertas para el usuario

1. Props, eventos y slots de cada componente (no fijados por la biblia; el detalle esta en plan.md): NebulaList `items` (con `status`), `v-model` de seleccion `string[]`, `selectable`, evento `activate`; NebulaListItem `title`, `subtitle`, `meta`, slots `avatar`/`actions`; NebulaDescriptionList `items`, `columns` 1 a 3; NebulaTree `nodes`, `v-model` seleccion, `loadChildren`, `v-model:expanded`; NebulaTreeSelect `v-model`, `nodes`, `loadChildren`; NebulaTransfer `v-model` (asignados), `items`; NebulaEmptyState `title?`, `description`, `variant`, `announce`, slot `action`; NebulaSortableList `v-model` (arreglo reordenado). Todo supuesto — verificar.
2. Umbral de «contenedor pequeno» de AC-022.3: supuesto — verificar: ancho < 480 px del contenedor usa ventana emergente (NModal), y en viewport movil (<= 720 px, `BP.mobile` de `packages/ui/src/utils/useMedia.ts:3`) pantalla completa. Que significa «lo que no cabe» en una lista reordenable (supuesto: las filas fuera del alto visible del contenedor con scroll, y las acciones de fila que no caben pasan a un menu).
3. ¿NebulaTransfer debe poder reordenar su lista de asignados? Resuelta (responsable, 2026-12-13): si, por teclado y arrastre, reutilizando `utils/useReorderDrag` (AC-021.4, paso 3.5b). Las demas preguntas quedan resueltas en `DEMO-NOTES.md`, «Decisiones de HITO-008».
4. ¿La ilustracion de NebulaEmptyState es una sola o varias por variante (lista vacia, sin resultados, error)? Supuesto: tres variantes SVG propias dibujadas con tokens.
5. Fuente de la animacion del estado vacio: supuesto — verificar: animacion CSS (keyframes de `packages/tokens/css/motion.css`) sin libreria.
6. Peso por punto de entrada: resuelto por HITO-003 (`perf-entries.json` y `npm run perf`); las entradas publicadas multiples son de HITO-016.
7. ¿«Estados» de NebulaList incluye estado de negocio? Supuesto — verificar: si, opcional, por id de `docs/catalog/catalogo-subestados.md`; un id desconocido no pinta estado.
8. supuesto — verificar: NModal compuesto muestra «Cerrar ventana» en espanol tambien en ingles (`NModal.vue:57`; lo traduce HITO-019 paso 3.5). Recomendacion: no editar NModal aqui (arrastraria 80/60 sobre todo el archivo) y anotarlo como observacion en el registro de NebulaTreeSelect y NebulaSortableList (CL-09 se juzga sobre los textos propios); no bloquea. Si Gestion de proyecto lo rechaza, adelantar ese paso.
9. supuesto — verificar: en NebulaList con seleccion no se pintan acciones por fila (controles dentro de `option` rompen ARIA). Recomendacion: aceptarlo; si se necesitan ambas, exigiria un patron `grid` en un cambio posterior.

## Lineamientos comunes

- Estilos solo con variables CSS de `@nebulafrw/tokens`; DESIGN.md es la fuente de verdad visual y no se modifica (CLAUDE.md). Densidad: el mecanismo es `data-density` (HITO-002; `--density` es informativo) y el objetivo tactil es `--tap` (24 px tras HITO-002, AC-051.2); ADR 0004 superado en 44 px por el ADR 0019 de HITO-001.
- Cuatro tonos: fuente biblia (US-053) y `bossdream_projects/sistema-diseno-nebula/biblia/notas.md:6`; el ADR 0006 esta superado por el ADR 0019.
- Cada componente pasa el checklist `docs/catalog/checklist-validacion-componentes.md`, registrado en `docs/catalog/registro-validacion/<componente>.md`.
- Sin comentarios en el codigo (`.claude/rules/comentarios.md`).

## Pipeline por increment (alineado con pipeline.json)

`npm run typecheck` (build), theme-check, gherkin (`tests/features/hito-008-us-0NN.feature`, steps en `tests/steps/hito-008-us-0NN.steps.ts`, `cucumber.js:1`), `npm test -w @nebulafrw/ui` (unit), `npx cucumber-js` (bdd) y `npx stryker run stryker-config.json` (mutation). La etapa e2e esta deshabilitada: aparte se corren `check:changed`, `test:visual`, `test:a11y`, `test:browsers`, specs `density`, `perf` y `scripts/check-vue-styles.mjs --base <commit de 1.0>` (`theme-check` no lee `.vue`); ver plan.md «Convenciones de los pasos».

## Prueba simultanea

Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.
