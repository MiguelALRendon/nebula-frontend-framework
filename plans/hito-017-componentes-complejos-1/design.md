# Design — HITO-017 Componentes complejos I

> Diseno del hito. Modulo: existente `packages/ui`. Cubre FEAT-017 (parte 1: cinco de los diez componentes de mayor complejidad, `entendimiento.md:46`).

## Contexto

Cinco componentes nuevos, todos con nombre `Nebula*` desde el inicio (archivo `packages/ui/src/components/Nebula<Nombre>.vue`). Los componentes existentes que se reutilizan se usan con su nombre actual (`NButton`, `NIcon`, `NSegmented`, `NSkeleton`, `NAvatar`; `grep -n "NButton\|NIcon\|NSegmented\|NSkeleton\|NAvatar\b" packages/ui/src/index.ts`) y se renombran en HITO-019. `packages/ui/src/index.ts` hoy exporta los componentes en las lineas 6-27 y las graficas en 30-33; los pasos citan el nombre exportado con grep, no rangos.

## Riesgos y supuestos

- Tres componentes con biblioteca pesada: peso por punto de entrada (AC-057.1 a 057.4; ADR 0014 punto 4) y carga diferida con `import()` (ADR 0014 punto 2).
- Las entradas multiples publicadas de `@nebulafrw/ui` las crea HITO-016 (contrato en su design.md, «Entradas múltiples»). Este hito solo agrega las suyas (pasos 1.4 y 2.4): `src/entries/<clave>.ts`, mapa `packages/ui/lib-entries.ts`, `exports` con tipos en `dist/entries/`; no edita `vite.config.ts` ni `external`. Si el mecanismo no existe, el hito se detiene. La raiz sigue exportando los cinco componentes: el aislamiento se prueba con `perf` y con la ausencia de import estatico en `dist/`, no con la ausencia del texto del `import()` diferido. El contrato no externaliza ids `.css` y usa `cssCodeSplit: false`: el CSS de frappe-gantt y Vue Flow queda incluido en el unico `dist/style.css` y solo el JS de la biblioteca es diferido (supuesto — verificar; recomendacion: aceptarlo, anotar los kB añadidos a `style.css` en los ADR 0023 y 0025).
- WCAG 2.2, criterio 2.5.7: todo arrastre (barras del Gantt, nodos y conexiones del flujo) tiene alternativa de un solo puntero con botones; el teclado solo no basta.
- Capas (HITO-013): sin popover propio, sin `z-index` literal ni escuchas globales de teclado; Escape usa `preventDefault()` solo cuando cancela algo.
- Las versiones `frappe-gantt` 1.2.2, `@tiptap/vue-3` 3.35.1 (con `@tiptap/starter-kit` 3.35.1 y `@tiptap/pm` 3.35.1) y `@vue-flow/core` 1.48.2 existen en npm con licencia MIT (consultado con `npm view`, 2026-12-02). `@tiptap/starter-kit` 3.35.1 incluye `extension-link` y `extension-underline` entre sus dependencias.
- La biblia no fija nombres de props, formas de datos ni umbrales; todo lo propuesto abajo es `supuesto — verificar` y se lista en «Preguntas abiertas».

## Ensayo en copia (2026-12-04, Vue 3.5.46, Vite 8.4.0, happy-dom 21)

Las tres bibliotecas instalan, construyen en modo lib con `import()` diferido (CSS dentro de `dist/style.css`) y montan en happy-dom. Peso gzip aproximado del codigo diferido, sin `vue`: frappe-gantt 13,1 kB JS / 1,8 kB CSS; Tiptap (vue-3 + starter-kit + pm) 135,8 kB JS (supera 100 kB); @vue-flow/core 48,2 kB JS / 0,8 kB CSS. Ajustes necesarios (detalle en pasos 1.5, 2.5 y 2.7): CSS de frappe-gantt no exportado y sin tipos; frappe-gantt muta las tareas, inserta nombres como HTML y anima con SMIL; Tiptap reemite en `setContent`; Vue Flow trae teclado propio y su cargador exige tipo de retorno.

## Decisiones (opcion elegida vs descartadas)

| Decision | Elegida | Descartadas + por que | ADR |
|---|---|---|---|
| Bibliotecas de terceros | Una decision por biblioteca bajo ADR 0014 (punto «Una biblioteca nueva requiere un ADR corto con alternativa, peso y licencia»), declarada en `dependencies` de `packages/ui`, externalizada en la build lib y cargada con `import()` dentro del componente | Todas en el bundle principal (descartado: rompe el presupuesto, ADR 0014 punto 2); paquetes opcionales separados (descartado por ADR 0014: «todo dentro de @nebulafrw/ui», entendimiento.md:108) | ADR 0014 |
| Gantt | `frappe-gantt` 1.2.2 (MIT) solo si pasa la puerta medible G1-G5; si no, implementacion propia | Gantt comercial (descartado: licencia) | 0023 (redactar `docs/adr/0023-biblioteca-del-gantt.md`, status proposed) |
| Editor de texto enriquecido | Tiptap: `@tiptap/vue-3` + `@tiptap/starter-kit` + `@tiptap/pm`, 3.35.1 (MIT) | Editor propio sobre contenteditable (descartado: costo y riesgo de accesibilidad) | 0024 (`docs/adr/0024-tiptap-editor-de-texto-enriquecido.md`) |
| Editor de flujos | `@vue-flow/core` 1.48.2 (MIT) | Editor propio (descartado: costo desproporcionado) | 0025 (`docs/adr/0025-vue-flow-editor-de-flujos.md`) |
| Agenda de recursos y organigrama | Implementacion propia **HTML/CSS con roles ARIA** (`role="grid"` y `role="tree"`), conectores con CSS y tokens, sin dependencia nueva. Corrige el borrador, que decia SVG: SVG no aporta nada a una rejilla de horas ni a un arbol y complica teclado y lector de pantalla (supuesto — verificar con la revision de accesibilidad del paso 1.15) | Bibliotecas externas (descartadas: peso y accesibilidad); SVG puro (descartado por lo anterior) | sin ADR (ADR 0014 solo lo exige para bibliotecas nuevas) |
| Solapes con componentes existentes | Componer: `NButton` (barra de herramientas), `NIcon`, `NSegmented` (selector dia/semana, vista del Gantt), `NSkeleton` (carga diferida), `NAvatar` (organigrama). No se crea popover propio ni se usa `NModal`/`GlassMenu`: el enlace del editor se edita en una fila en linea | Crear popover propio (descartado: añadiria una quinta implementacion de posicion/cierre, TD-09; la unificacion es de HITO-013) | — |

### Puerta del Gantt (criterio medible, spike descartable en `scratch/gantt-gate/`)

`frappe-gantt` se adopta solo si cumple los cinco criterios; un solo fallo implica la rama B (Gantt propio):

| ID | Criterio | Medida | Fuente |
|---|---|---|---|
| G1 | Sin violaciones de accesibilidad en la pagina de prueba, en claro y oscuro | `@axe-core/playwright` con tags `wcag2a`, `wcag2aa`, `wcag22aa`: 0 violaciones serias o criticas | AC-055.2/055.3, ADR 0010 |
| G2 | Teclado completo alcanzable envolviendo la biblioteca sin bifurcarla | El envoltorio puede dar a cada barra `tabindex`, `role` y nombre accesible y mover fechas con flechas sin tocar el codigo de la biblioteca: prueba Playwright de Tab y flecha derecha que cambia `start` en un dia | AC-055.3 |
| G3 | Peso | Chunk diferido (`frappe-gantt` + CSS) <= 100 kB JS y <= 15 kB CSS gzip medido sobre el build del spike (referencia: tope de AC-057.3; supuesto — verificar) | AC-057.2/057.3 |
| G4 | Se viste solo con tokens | Todo el CSS de la biblioteca queda sobreescrito por variables de `@nebulafrw/tokens`; `getComputedStyle` de barra, rejilla y texto coincide con los tokens en claro y oscuro | AC-061.4, CLAUDE.md (Stack) |
| G5 | Capacidad | Soporta dependencias entre tareas y arrastre de barras (opciones `dependencies` y `on_date_change` en https://github.com/frappe/gantt; supuesto — verificar leyendo la version 1.2.2 instalada) | AC-061.1 |

## Requisitos comunes por componente (US-051 a US-057, US-060, US-070)

| Componente | US-051 densidad y 24 px | US-052 textos | US-053 cifras tabulares / estados | US-054 catalogo y capturas | US-055 a11y | US-057 presupuesto | US-060 iconos | US-070 formato regional |
|---|---|---|---|---|---|---|---|---|
| NebulaGanttChart | aplica: altura de barra/fila por `--h-row`/`--h-control` bajo `data-density`, barras y manejadores >= `--tap` | aplica: nombres accesibles, vistas, mensajes de error/carga | cifras: aplica (fechas, duracion, % de avance con `.n-num`); estados: no aplica, ningun AC define estados | aplica | aplica | aplica (entrada propia, chunk diferido) | aplica (flechas de vista, zoom) | aplica: fechas de cabecera y nombres de mes/dia |
| NebulaResourceScheduler | aplica: alto de fila y celdas, bloques de evento >= 24 px | aplica | cifras: aplica (horas, `.n-num`); estados: no aplica | aplica | aplica | aplica | aplica (anterior/siguiente, hoy) | aplica: primer dia de semana, formato 12/24 h y fecha |
| NebulaOrgChart | aplica: alto de nodo y boton expandir >= 24 px | aplica | no aplica: nombres y cargos, sin cifras; sin estados | aplica | aplica | aplica | aplica (expandir/colapsar) | no aplica: no muestra fechas ni numeros |
| NebulaRichTextEditor | aplica: alto de barra y botones >= 24 px | aplica: etiquetas de la barra, marcador de posicion | no aplica: el contenido es libre del usuario; sin estados | aplica | aplica | aplica | aplica (barra de herramientas) | no aplica: contenido libre, no formatea fechas ni numeros |
| NebulaFlowEditor | aplica: tamaño de nodo, asas de conexion y controles >= 24 px | aplica | no aplica: sin cifras ni estados | aplica | aplica | aplica | aplica (zoom, ajustar, añadir nodo) | no aplica |

Cada columna «aplica» tiene un paso propio en el plan (1.10 a 1.19, 2.9 a 2.15). El texto «24 px» tiene como fuente la biblia (US-051, AC-051.2, `requerimientos.md:1198-1215`; AC-051.4 dice que 44 px no se exige) y `biblia/notas.md`. US-051 incluye ademas AC-051.3 (navegadores, specs `@browsers`). Tokens: `--h-control`, `--h-row` y `--tap` bajo `data-density`. El ADR 0004 solo se cita para el mecanismo `--density`; su valor de 44 px esta superado y lo reemplaza el ADR 0019 de HITO-001.

## Lineamientos comunes

- Estilos solo con variables CSS de `@nebulafrw/tokens`; DESIGN.md es la fuente de verdad visual y no se modifica (CLAUDE.md). El paso de theme-check lo comprueba.
- Cada componente pasa el checklist US-066 (`docs/catalog/checklist-validacion-componentes.md`, HITO-001) y deja su registro en `docs/catalog/registro-validacion/<componente>.md`.
- Sin comentarios en el codigo (regla `.claude/rules/comentarios.md`).
- Cadenas visibles y nombres accesibles salen del diccionario `nebula.<componente>.<clave>` (es y en), nunca literales.

## Pruebas, entorno y verificacion

- Pruebas de componentes en `packages/ui/tests/<Componente>.test.ts` con happy-dom y `@vue/test-utils`. Las bibliotecas pesadas se sustituyen con `vi.mock`; happy-dom no calcula layout, por eso las medidas en px (24 px) y el contraste se comprueban en Playwright sobre Histoire (`packages/ui/e2e/`).
- `.feature` en `tests/features/hito-017-us-061.feature` y `tests/features/hito-017-us-062.feature` (`# language: es`, un solo `@happy`); steps en `tests/steps/hito-017-us-061.steps.ts` y `tests/steps/hito-017-us-062.steps.ts`, con `tsx` (HITO-001) y el cargador `tests/support/vue-sfc.cjs` (HITO-002).
- Contratos de HITO-003: specs en `packages/ui/e2e/` sobre `/__sandbox.html`, matriz de 8, `measureContrast`, `npm run perf` y `check:changed`; estilos en `.vue` con `theme-check-vue`.
- Las bibliotecas se cargan desde `packages/ui/src/utils/lazy/` y la logica pura vive en `packages/ui/src/utils/`, para poder sustituirlas en pruebas y mutarlas.

## Prueba simultanea

Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.

## Preguntas abiertas para el usuario

1. AC-061.4 si el Gantt cae a la rama B (sin biblioteca externa): ¿se acepta que «envuelve su biblioteca externa» quede como no aplicable y se exija solo carga diferida de la implementacion propia por su entrada, estilos con tokens y todo dentro de `@nebulafrw/ui`? (spec.md, interpretacion)
2. ¿Son aceptables los criterios G1-G5 de la puerta del Gantt (incluido el tope de 100 kB JS / 15 kB CSS gzip para el chunk diferido) y 1 dia de spike como plazo?
3. Formas de datos supuestas: `tasks[]` `{ id, name, start, end, progress?, dependencies? }` con fechas ISO `YYYY-MM-DD`; `resources[]` `{ id, name }` y `events[]` `{ id, resourceId, start, end, title }` con fecha-hora ISO; `nodes[]` `{ id, parentId, name, title?, hue? }` (el organigrama muestra iniciales: `NAvatar` no admite imagen; recomendacion: aceptarlo y dejar las fotos al slot `node`). ¿Se confirman? (supuesto — verificar)
4. Gantt: ¿basta con mostrar dependencias y mover/redimensionar barras (con teclado por flechas, ±1 dia), o tambien se deben poder crear y borrar dependencias?
5. Agenda de recursos: ¿vista dia y semana con ranura de 30 min, horas visibles 08:00-18:00 por defecto y primer dia de semana segun formato regional? ¿Se excluye arrastrar/redimensionar eventos (la biblia no lo pide)?
6. Editor de texto: ¿formatos minimos negrita, cursiva, subrayado, encabezados 2 y 3, listas con vinetas y numeradas, enlace, deshacer y rehacer? ¿`v-model` como cadena HTML sanitizada o como JSON de Tiptap?
7. Editor de flujos: ¿alcanza con nodos genericos de una etiqueta, conexion entre nodos, zoom y ajustar vista, y `v-model` de `{ nodes, edges }`? ¿Que nivel de teclado se exige (mover nodo con flechas, crear conexion con teclado)?
8. Presupuesto: ¿el chunk diferido de cada biblioteca se mide aparte (tope 100/15 kB con `motivo`, AC-057.3) y la entrada estatica del componente debe cumplir 60/10 kB?
9. ¿Se acepta cambiar de SVG a HTML/CSS con roles ARIA para la agenda y el organigrama?
10. ¿Se aceptan las subrutas publicas `./gantt-chart`, `./resource-scheduler`, `./org-chart`, `./rich-text-editor` y `./flow-editor`, ademas de la exportacion desde la raiz? (supuesto — verificar; recomendacion: aceptar. HITO-016 en cambio no exporta su visor desde la raiz).
11. supuesto — verificar: referencias de capturas en CI sin remoto de GitHub (pregunta 7 de HITO-003). Recomendacion: crear el remoto sin publicar; mientras, referencias locales y pendiente declarado.
