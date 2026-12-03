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
| Cómo se cumple "preconfigurado" (AC-027.3, requerimientos.md:686) | NebulaAppContainer recibe `v-model:tabs`, `v-model:active`, `v-model:collapsed` y `nav`, los publica a sus hijos con `provide`/`inject` (clave tipada exportada), y cada pieza sin esas props las toma del contexto. Con las props explícitas, cada pieza funciona suelta | Que la aplicación cablee props y eventos a mano en cada pieza (descartado: contradice "sin configuración adicional"); un store global en la librería (descartado: estado compartido entre instancias, rompe AC-050.2) | supuesto — verificar con el usuario (pregunta 1) |
| Contenido de dominio | Slots y eventos: `#actions`, `#user`, `#search-results` en Topbar; `#brand` en Sidebar; la librería no conoce proyectos, clientes ni usuarios | Incluir notificaciones y menú de usuario (descartado: datos de la demo, AC-052.2 manda el dominio al generador) | AC-052.2, requerimientos.md:1236 |
| Menús emergentes (sidebar colapsado, menú de pestaña, lista de todas las pestañas) | Reutilizar `openMenu` de `packages/ui/src/stores/menu.ts` (coexistir con GlassMenu; mismo servicio que usa la demo hoy) | Crear otro menú (descartado: duplica); migrar a un servicio de capas (lo hace HITO-013, ADR 0026) | TabStrip.vue:3,14; AppSidebar.vue:3,29 |
| NavNode | Pasa a ser interno `NebulaSidebarNode.vue`, no exportado; la búsqueda y `childActive` usan funciones puras recursivas en `shell/nav.ts` (sin `JSON.stringify`) | Exportarlo (descartado: la biblia solo exige NebulaSidebar) | TD-07, NavNode.vue:16; supuesto — verificar (pregunta 3) |
| Migas del Topbar | Prop `crumbs: string[]` renderizada por el propio Topbar | Componer NebulaBreadcrumb (descartado: es US-023 en HITO-010, posterior; dependencia inversa). HITO-010 evalúa sustituirlas | requerimientos.md:593-602 |
| Versión móvil (AC-027.4) | El contenedor oculta el Sidebar y muestra un botón de menú en el Topbar que abre el Sidebar flotante en un panel; el punto de corte sale de `BP.mobile` (`packages/ui/src/utils/useMedia.ts:3`); estado `mobileNavOpen` interno al contenedor | Estado `ui.mobileNav` de la demo (descartado: estado de la demo) | App.vue:43,58-63 |
| Capa (z-index) del panel móvil | Hasta HITO-013 el panel usa un token `--z-*` si existe en `packages/tokens/css` (hoy no hay ninguno: grep de `z-index` solo halla `base.css:50`); si no, se declara un token nuevo en el paso 4.7 | `1090` quemado como la demo (descartado: valor de identidad quemado); esperar a HITO-013 (descartado: bloquea US-027) | supuesto — verificar (pregunta 4); HITO-013 lo migra al servicio de capas |
| Nombres | Archivos `packages/ui/src/components/NebulaSidebar.vue`, `NebulaTopbar.vue`, `NebulaTabStrip.vue`, `NebulaAppContainer.vue`; internos `NebulaSidebarNode.vue`; tipos en `packages/ui/src/components/shell/` | Prefijo N (descartado: decisión común 6, nombres Nebula desde el inicio) | notas.md línea 2 |

## Contrato mínimo (supuesto — verificar nombres con el usuario, pregunta 2)

- Tipos exportados: `NavItem { id; label; icon?: IconName; children?: NavItem[]; disabled? }` (sin `view` ni `filter`: eso es dominio), `NavGroup { label; items }`, `ShellTab { id; title; icon?: IconName; parent?: string }`.
- NebulaSidebar: props `groups`, `activeId`, `floating`; `v-model:collapsed`, `v-model:search`; evento `select(item)`; slot `#brand`; `NAV_MAX_DEPTH = 3`.
- NebulaTopbar: props `crumbs`, `title`, `mobile`; `v-model:search`; eventos `menu-click`, `search-submit`; prop `searchId`, `shortcutHint`; slots `#actions`, `#user`, `#search-results`.
- NebulaTabStrip: `v-model:tabs`, `v-model:active`, `v-model:collapsed` (Record<string, boolean> de grupos); eventos `close(id)`, `close-others(id)`, `close-right(id)`; la pestaña inicial no cerrable la fija la prop `pinned: string[]` (supuesto).
- NebulaAppContainer: props `nav`; los tres `v-model` del TabStrip; slots por defecto (módulos), `#title`, `#sidebar`, `#topbar`, `#tabs` (para sustituir una pieza).

## Requisitos comunes por componente

| Componente | US-051 densidad y 24 px | US-052 textos | US-053 cifras/estados | US-054 catálogo y capturas | US-055 a11y | US-057 presupuesto | US-060 iconos | US-070 formato regional |
|---|---|---|---|---|---|---|---|---|
| NebulaSidebar | aplica (alturas de fila y búsqueda, objetivos ≥ 24×24) | aplica (buscar, sin resultados, etiqueta de navegación, contraer/expandir) | no aplica: sin cifras ni estados de negocio | aplica | aplica (`nav`, `aria-current`, `aria-expanded`, teclado, foco) | aplica | aplica (IconName de NIcon) | no aplica: sin fechas ni números |
| NebulaTopbar | aplica | aplica (etiquetas de búsqueda, abrir navegación, ruta de navegación) | no aplica: el contador de notificaciones es del slot de la aplicación | aplica | aplica (`header`, `search`, `ol` de migas) | aplica | aplica | no aplica |
| NebulaTabStrip | aplica | aplica (menú de pestaña, «N pestañas abiertas», mostrar/colapsar detalles) | no aplica: el conteo de pestañas va en texto del diccionario con `Intl.PluralRules`, no es cifra tabular | aplica | aplica (`tablist`, `tab`, flechas, menú) | aplica | aplica | no aplica |
| NebulaAppContainer | aplica (espaciados de la carcasa) | aplica (etiquetas de regiones y botón de menú móvil) | no aplica | aplica | aplica (regiones `main`, orden de foco, cierre del panel con Esc) | aplica | aplica (icono del botón de menú) | no aplica |

## Lineamientos comunes

- Estilos solo con variables CSS de `@nebula/tokens`; DESIGN.md no se modifica (CLAUDE.md). Los valores de `AppSidebar.vue:76-94` ya usan tokens (`--card`, `--sp-*`, `--r-card`); el `44px` de `.search` (:83,87) se reemplaza por la altura derivada de `--density` con mínimo 24 px, por AC-051.2 (requerimientos.md:1212; AC-051.4 :1214 dice que 44 px no se exige). El ADR 0004 se cita solo por el mecanismo `--density`: superado en 44 px, lo reemplaza el ADR 0019 de HITO-001.
- Cuatro tonos: no aplica a este hito (la carcasa no maneja estados de negocio).
- Sin comentarios en el código (`.claude/rules/comentarios.md`).

## Prueba simultanea

Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.

## Preguntas abiertas para el usuario

1. ¿Aprueba el mecanismo de AC-027.3 (contexto `provide`/`inject` en el contenedor, piezas utilizables sueltas con props)? Es la única forma que veo de cumplir "sin configuración adicional" sin estado global.
2. ¿Aprueba los nombres de props, eventos y slots del "Contrato mínimo"? La biblia no los fija.
3. ¿NavNode queda interno (no exportado)?
4. ¿Declaro un token `--z-*` para el panel móvil en este hito o espera a HITO-013?
5. ¿Las migas del Topbar son texto plano de `crumbs: string[]` o enlaces navegables?
6. ¿La pestaña no cerrable (`home` hoy) se modela con `pinned` o con `closable` por pestaña?
7. ¿Qué atajo global (Ctrl K) hace la librería? TD-18 pide un servicio de atajos; este hito solo expone el id del campo de búsqueda y deja el atajo a la aplicación hasta HITO-013 (HotkeysHelp).
8. ¿Qué hace el Sidebar con un cuarto nivel: no lo renderiza (supuesto del plan) o lanza un aviso de desarrollo?
9. ¿El contenedor abre/activa por sí mismo la pestaña al elegir un item del Sidebar (supuesto del plan para AC-027.3) o solo emite `navigate` y la aplicación abre la pestaña?
