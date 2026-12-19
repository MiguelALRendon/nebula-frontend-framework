# Design — HITO-009 Carcasa de aplicación

> Diseno del hito. Modulo: existente `packages/ui`. Cubre FEAT-004 (carcasa). La biblia y `biblia/notas.md` mandan sobre los ADR contradictorios.

## Contexto

Las cuatro piezas nacen de código de la demo. El riesgo conocido (entendimiento.md:141, "Carcasa y tabla acopladas a la demo") exige rediseñar cómo reciben datos, no solo moverlas. Acoplamientos verificados (TD-07, TD-18, TD-21 en `docs/TECH_DEBT.md`):

| Pieza de la demo | Acoplamiento | Fuente |
|---|---|---|
| AppSidebar | importa `nav` de `navTree.ts`, `ws`/`openView` de `stores/workspace`, `projectFilter`, `ui`; textos fijos «Buscar módulo…», «Ningún módulo coincide…», «Navegación principal» | AppSidebar.vue:5-8,44,55,70 |
| NavNode | recursivo; `childActive` con `JSON.stringify(children).includes(...)` | NavNode.vue:6,16 |
| AppTopbar | importa `projects, clients, me, activity` de `data/mock`, `UserAvatar`, `viewMeta`, `openProject`, `newProject`; notificaciones y menú de usuario embebidos; acción por vista con `if (v === 'projects')` | AppTopbar.vue:4-8,12-58 |
| TabStrip | importa 8 funciones de `stores/workspace`; menús con textos fijos; indicador líquido | TabStrip.vue:4,14,17-28,47-51 |
| App.vue | une las tres, vista móvil con `ui.mobileNav`, atajos globales, `z-index: 1090` fijo | App.vue:42-65,29-33 |

## Decisiones (opcion elegida vs descartadas)

| Decision | Elegida | Descartadas + por que | Fuente |
|---|---|---|---|
| Dónde vive el estado | El estado (árbol, pestañas, activa, colapsos) vive en la aplicación y se pasa por `v-model` y props; la librería no importa `stores/workspace.ts` | Mover `workspace.ts` a la librería (descartado: es estado de la demo, entendimiento.md:141 y AC-050.2, requerimientos.md:1192) | ADR 0002 (criterio de pertenencia: solo props, slots y servicios) |
| Cómo se cumple "preconfigurado" (AC-027.3, requerimientos.md:686) | NebulaAppContainer recibe `v-model:tabs`, `v-model:active`, `v-model:collapsed-groups`, `v-model:sidebar-collapsed` y `nav`, los publica a sus hijos con `provide`/`inject` (clave tipada exportada), y cada pieza sin esas props las toma del contexto. Con las props explícitas, cada pieza funciona suelta | Que la aplicación cablee props y eventos a mano en cada pieza (descartado: contradice "sin configuración adicional"); un store global en la librería (descartado: estado compartido entre instancias, rompe AC-050.2) | supuesto — verificar con el usuario (pregunta 1) |
| Contenido de dominio | Slots y eventos: `#actions`, `#user`, `#search-results` en Topbar; `#brand` en Sidebar; la librería no conoce proyectos, clientes ni usuarios | Incluir notificaciones y menú de usuario (descartado: datos de la demo, AC-052.2 manda el dominio al generador) | AC-052.2, requerimientos.md:1236 |
| Menús emergentes (sidebar colapsado, menú de pestaña, lista de todas las pestañas) | Reutilizar `openMenu` de `packages/ui/src/stores/menu.ts` (coexistir con GlassMenu; mismo servicio que usa la demo hoy) | Crear otro menú (descartado: duplica); migrar a un servicio de capas (lo hace HITO-013, ADR 0026) | TabStrip.vue:3,14; AppSidebar.vue:3,29 |
| NavNode | Pasa a ser interno `NebulaSidebarNode.vue`, no exportado; la búsqueda y `childActive` usan funciones puras recursivas en `utils/shell/nav.ts` (sin `JSON.stringify`) | Exportarlo (descartado: la biblia solo exige NebulaSidebar) | TD-07, NavNode.vue:16; supuesto — verificar (pregunta 3) |
| Migas del Topbar | Prop `crumbs: string[]` renderizada por el propio Topbar | Componer NebulaBreadcrumb (descartado: es US-023 en HITO-010, posterior; dependencia inversa). HITO-010 evalúa sustituirlas | requerimientos.md:593-602 |
| Versión móvil (AC-027.4) | El contenedor oculta el Sidebar y muestra un botón de menú en el Topbar que abre el Sidebar flotante en un panel; el punto de corte sale de `BP.mobile` (`packages/ui/src/utils/useMedia.ts:3`); estado `mobileNavOpen` interno al contenedor | Estado `ui.mobileNav` de la demo (descartado: estado de la demo) | App.vue:43,58-63 |
| Capa (z-index) del panel móvil | Hasta HITO-013 se declaran `--z-drawer-scrim: 850` y `--z-drawer: 851` (paso 4.7): por encima de `FloatingBar`/`--z-form-actions` (800) y por debajo de listas y calendarios (900, `--z-popover` 950), `GlassMenu` (1000), `NModal` (1100) y tooltip (1200), para que un menu abierto desde el panel no quede detras | `1090` quemado como la demo (descartado: valor de identidad quemado); esperar a HITO-013 (descartado: bloquea US-027) | supuesto — verificar (pregunta 4); HITO-013 lo migra al servicio de capas |
| Nombres | Archivos `packages/ui/src/components/NebulaSidebar.vue`, `NebulaTopbar.vue`, `NebulaTabStrip.vue`, `NebulaAppContainer.vue`; internos `NebulaSidebarNode.vue`; tipos, contexto y funciones puras en `packages/ui/src/utils/shell/`; panel movil interno en `packages/ui/src/components/internal/` | Prefijo N (descartado: decisión común 6, nombres Nebula desde el inicio) | notas.md línea 2 |

## Contrato mínimo (supuesto — verificar nombres con el usuario, pregunta 2)

- Tipos exportados: `NavItem { id; label; icon?: IconName; children?: NavItem[]; disabled?; navigable? }` (sin `view` ni `filter`: eso es dominio; `navigable` ausente vale `true` en hojas y `false` en items con hijos, y con `true` un agrupador tambien emite `select`, DESIGN.md §9.2), `NavGroup { label; items }`, `ShellTab { id; title; icon?: IconName; parent?: string; closable?: boolean }`.
- NebulaSidebar: props `groups?`, `activeId?`, `floating?`; `v-model:collapsed` (boolean, barra contraida), `v-model:search`; evento `select(item)`; slot `#brand="{ collapsed }"`; `NAV_MAX_DEPTH = 3`.
- NebulaTopbar: props `crumbs?` (solo ancestros, no la pagina actual), `title?`, `mobile?`, `searchId?`, `shortcutHint?`, `searchPlaceholder?`; `v-model:search`; eventos `menu-click`, `search-submit`; slots `#title`, `#actions`, `#user`, `#search-results`.
- NebulaTabStrip: `v-model:tabs`, `v-model:active`, `v-model:collapsed-groups` (Record<string, boolean>); eventos `close(id)`, `close-others(id)`, `close-right(id)`; la pestaña no cerrable declara `closable: false`.
- NebulaAppContainer: props `nav`, `resolveTab?: (item: NavItem) => ShellTab | null` (por defecto `{ id, title: label, icon }`; `null` no abre pestaña), `activeNavId?` (sustituye el activo derivado); `v-model:tabs`, `v-model:active`, `v-model:collapsed-groups`, `v-model:sidebar-collapsed`; evento `navigate(item)`; slots por defecto `{ tabs, active }` (módulos), `#title`, `#sidebar`, `#topbar`, `#tabs` (para sustituir una pieza).
- Nombres distintos a proposito: `collapsed` (Sidebar, boolean) y `collapsedGroups` (TabStrip) no comparten clave en el contexto.
- Resolucion de cada valor en las piezas: prop explicita > contexto > estado local (helper `utils/shell/model.ts`, K8 de plan.md). El contexto incluye `floating?`, que solo provee el panel movil. Las props booleanas (`collapsed`, `floating`, `mobile`) se declaran con `withDefaults(..., { x: undefined })`, porque Vue convierte un booleano ausente en `false` y taparia el contexto.
- Las piezas actuan sobre el contexto por si mismas (Sidebar llama `select`, Topbar llama `openMobileNav`, TabStrip escribe pestañas) ademas de emitir, para que una pieza puesta en `#sidebar`/`#topbar`/`#tabs` quede igual de conectada (AC-027.3). `#title` del contenedor se reenvia al `#title` del Topbar por defecto (un solo `h1`); quien sustituye `#topbar` usa el `#title` del Topbar. `#actions`, `#user` y `#search-results` se llenan poniendo un `NebulaTopbar` propio en `#topbar`.

## Reutilizacion de hitos previos (nombres exactos)

- HITO-002 «API publica que exporta este hito»: `useI18n().t('nebula.<componente en minusculas>.<texto>', params)` con claves en `utils/i18n/{es,en}.ts`, sin motor de plurales (claves `...One`/`...Many`); densidad por `data-density` (`--density` es informativo), alturas y espaciados por `--h-control*`, `--h-row`, `--sp-2` a `--sp-6`, objetivo `var(--tap)`. `useRegion` no aplica (sin fechas ni importes).
- HITO-003 «Contratos que exporta este hito»: historia `components/<Nombre>.story.vue`, `e2e/<Nombre>.{visual,a11y,browsers,density}.spec.ts`, `/__sandbox.html?storyId=&variantId=`, matriz de 8, `perf-entries.json`, `npm run perf`, `npm run check:changed` (unica compuerta 80/60: `break` es 0).
- Logica pura en `packages/ui/src/utils/shell/` (entra en `mutate` de Stryker; `components/**/*.ts` no entra). `utils/useLiquidIndicator.ts` nace aqui con la firma que HITO-010 paso 1.2 espera reutilizar.

## Requisitos comunes por componente

| Componente | US-051 densidad y 24 px | US-052 textos | US-053 cifras/estados | US-054 catálogo y capturas | US-055 a11y | US-057 presupuesto | US-060 iconos | US-070 formato regional |
|---|---|---|---|---|---|---|---|---|
| NebulaSidebar | aplica (alturas de fila y búsqueda, objetivos ≥ 24×24) | aplica (buscar, sin resultados, etiqueta de navegación, contraer/expandir) | no aplica: sin cifras ni estados de negocio | aplica | aplica (`nav`, `aria-current`, `aria-expanded`, teclado, foco) | aplica | aplica (IconName de NIcon) | no aplica: sin fechas ni números |
| NebulaTopbar | aplica | aplica (etiquetas de búsqueda, abrir navegación, ruta de navegación) | no aplica: el contador de notificaciones es del slot de la aplicación | aplica | aplica (`header`, `search`, `ol` de migas) | aplica | aplica | no aplica |
| NebulaTabStrip | aplica | aplica (menú de pestaña, «N pestañas abiertas» con claves `...One`/`...Many`, mostrar/colapsar detalles) | aplica solo cifras: el contador del grupo colapsado usa `font-variant-numeric: tabular-nums` (centrado); sin estados de negocio | aplica | aplica (`tablist`, `tab`, flechas, menú) | aplica | aplica | no aplica |
| NebulaAppContainer | aplica (espaciados de la carcasa) | aplica (etiquetas de regiones y botón de menú móvil) | no aplica | aplica | aplica (regiones `main`, orden de foco, cierre del panel con Esc) | aplica | aplica (icono del botón de menú) | no aplica |

## Lineamientos comunes

- Estilos solo con variables CSS de `@nebulafrw/tokens`; DESIGN.md no se modifica (CLAUDE.md). Los valores de `AppSidebar.vue:76-94` ya usan tokens (`--card`, `--sp-*`, `--r-card`); el `44px` de `.search` (:83,87) se reemplaza por `--h-control` (cambia con `data-density`) con objetivo mínimo `var(--tap)`, por AC-051.2 (requerimientos.md:1212; AC-051.4 :1214 dice que 44 px no se exige). El ADR 0004 se cita solo por el mecanismo de densidad: superado en 44 px, lo reemplaza el ADR 0019 de HITO-001.
- `theme-check` no lee `.vue`: la verificación es la etapa `theme-check-vue` (`node scripts/check-vue-styles.mjs --base HEAD`) y el grep de px de K5 (plan.md). Los anchos de la demo (288, 88, 48, 340 px, líneas de 1 y 2 px) pasan a tokens `--shell-*` en `packages/tokens/css` (o a `calc()` sobre tokens existentes).
- Cuatro tonos: no aplica a este hito (la carcasa no maneja estados de negocio).
- Sin comentarios en el código (`.claude/rules/comentarios.md`).

## Prueba simultanea

Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.

## Preguntas abiertas para el usuario

1. ¿Aprueba el mecanismo de AC-027.3 (contexto `provide`/`inject` en el contenedor, piezas utilizables sueltas con props)? Es la única forma que veo de cumplir "sin configuración adicional" sin estado global.
2. ¿Aprueba los nombres de props, eventos y slots del "Contrato mínimo"? La biblia no los fija.
3. ¿NavNode queda interno (no exportado)?
4. supuesto — verificar: tokens `--z-drawer*` (850/851) en este hito; HITO-013 los absorbe. Recomendado: aceptar.
5. ¿Las migas del Topbar son texto plano de `crumbs: string[]` o enlaces navegables?
6. ¿La pestaña no cerrable (`home` hoy) se modela con `pinned` o con `closable` por pestaña?
7. ¿Qué atajo global (Ctrl K) hace la librería? TD-18 pide un servicio de atajos; este hito solo expone el id del campo de búsqueda y deja el atajo a la aplicación hasta HITO-013 (HotkeysHelp).
8. ¿Qué hace el Sidebar con un cuarto nivel: no lo renderiza (supuesto del plan) o lanza un aviso de desarrollo?
9. ¿El contenedor abre/activa por sí mismo la pestaña al elegir un item del Sidebar (supuesto del plan para AC-027.3) o solo emite `navigate` y la aplicación abre la pestaña? Recomendado: abre, con `resolveTab` como escape.
10. supuesto — verificar: el contenedor contrae la barra lateral al entrar en `BP.tablet`, como `App.vue:35-36`. Recomendado: aceptar.
11. supuesto — verificar: en el `tablist` los botones de cerrar y de colapsar grupo quedan fuera del árbol accesible (`aria-hidden`, `tabindex="-1"`) y sus acciones se ofrecen por teclado (Supr y menú de pestaña). Recomendado: aceptar y validarlo con lector de pantalla.
12. supuesto — verificar (TD-26): este hito no quita `body { overflow: hidden }` de `base.css` (rompería la demo antes de HITO-011); el contenedor ya trae su propio desplazamiento. Recomendado: retirarlo en HITO-011.
13. supuesto — verificar: sin remoto de GitHub (HITO-003 pregunta 7) las capturas de referencia quedan pendientes de CI y la revisión con lector de pantalla pendiente de firma humana. Recomendado: cerrar el hito declarando ambas pendientes.
