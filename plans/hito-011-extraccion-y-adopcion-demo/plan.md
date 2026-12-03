# Plan — HITO-011 Extracción y adopción por la demo

> Producto de `/bossdream-plan`, reescrito tras revision adversarial 2026-12-02. Referencia: `spec.md` (QUE), `design.md` (diseno). Agrupamiento: propuesta del planner confirmada por el usuario.

## Rama
- Rama de origen: main · rama actual y de trabajo: feature/sistema-diseno-nebula
- Decision: main es intocable y no existe `dev`; el usuario eligio una sola rama de trabajo compartida por los 20 hitos

## Commitear al finalizar
- Commitear al finalizar: si (sin push; decision del usuario: dejar rastro por hito, `biblia/notas.md`)

## Modulo
- tipo: existente
- nombre: apps/demo (mas pruebas de aislamiento en `packages/ui/tests/`)

## Razon de ser

Verifica que la carcasa y la tabla ya viven en la librería sin depender de la demo (US-050) y hace que la demo use los componentes reales, sin alias y sin copias locales (US-069). La demo conserva sus datos, vistas y estado propio.

## Decisiones del usuario aplicables a este plan

- Pruebas: ningun componente sin probar; sin exencion de presentacion/UI; cobertura 80 % y mutacion 60 % sobre `packages/ui` (ver pregunta 1 de design.md para `apps/demo`); `qa.mode = costoso`; happy-dom con @vue/test-utils (`biblia/notas.md`).
- Capturas con Playwright en navegador real; referencias solo desde CI.
- Los componentes existentes (NButton, NField, NSelect, NBadge, etc.) conservan su nombre hasta HITO-019; la demo los sigue importando asi.

## Precondiciones (detener si no se cumplen)

HITO-001, HITO-002, HITO-003 cerrados (supuesto — verificar: checklist `docs/catalog/checklist-validacion-componentes.md` aprobado, AC-066.2; si no, detener) y HITO-006, HITO-007, HITO-009 cerrados. Resultado de validacion de cada componente: `docs/catalog/registro-validacion/<componente>.md`.

## Pruebas simultaneas (directiva del usuario)

Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.

## Flujo (que / por que)

Un increment por US (US-050 verificar, US-069 sustituir en la demo) y un QA Increment final. US-069 depende de US-050: no se toca la demo hasta que la extraccion este verificada en verde.

## Clasificacion

tipo: add-to-flow   ·   complejidad: medium

## Investigacion (research-log)
| Pregunta | Tool/agente | Hallazgo | Como informo el plan |
|---|---|---|---|
| Que existe hoy como copia local en la demo | Grep/Read `apps/demo/src` | Cuatro `.vue` en `components/layout/` (`AppSidebar.vue`, `AppTopbar.vue`, `NavNode.vue`, `TabStrip.vue`) mas `navTree.ts`; carcasa inline en `App.vue:42-65` | Inventario en design.md; pasos 2.2 a 2.7 |
| Donde esta la «tabla» y el «formulario» locales | Grep `<table\|<form` | `<table class="tbl">` en `ProjectsView.vue:137`; `<form class="page">` en `ProjectFormView.vue:66`; no hay componente local de tabla ni de formulario | Pasos 2.8 y 2.9; supuesto sobre AC-069.1 (pregunta 2) |
| Estan ya exportados los componentes nuevos | Grep `Nebula` en `packages/ui/src/index.ts` | Solo `NebulaProvider`; los demas los crean HITO-006/007/009 | Paso 1.2 verifica; precondicion de detencion |
| Acoplamiento de la carcasa a la demo | Read imports | `AppSidebar.vue:6-8`, `AppTopbar.vue:5-8`, `TabStrip.vue:4` importan `@/stores/*` y `@/data/mock` (TD-07) | Pasos 1.3 a 1.8 prueban aislamiento; 2.4 a 2.6 mueven el estado a props/eventos |
| Como se prueba `apps/demo` | Read `apps/demo/package.json`, `pipeline.json` | Solo `typecheck`; sin tests; `unit` = `npm test -w @nebula/ui`; e2e deshabilitado | Pasos 2.3, 2.12 a 2.15 |
| Soporta la demo compilar contra el paquete construido | Read `apps/demo/vite.config.ts:8-19` | `NEBULA_DIST=1` quita los alias a `src` y usa `dist`; `npm run build:lib` (`package.json:11`) lo genera | Paso 2.15 |

## Impacto cross-flow
| Flujo afectado | Verificado con | ¿Choca? | Mitigacion |
|---|---|---|---|
| apps/demo (App.vue, ProjectsView, ProjectFormView, layout/) | `npm run typecheck` y `NEBULA_DIST=1 npm run build -w @nebula/demo` | Si: es el objeto del hito | Un componente a la vez, typecheck tras cada paso |
| packages/ui (index.ts, tests/) | `npm test -w @nebula/ui` | No: solo se añaden pruebas | Pasos 1.3 a 1.8 |
| tests/features, tests/steps | `npx cucumber-js` (`cucumber.js:1`) | No | Archivos nuevos con prefijo `hito-011-` |

## Deuda tecnica (informativa, NO bloqueante) — filas de docs/TECH_DEBT.md con HITO-011
| ID | Ubicacion (leida en el ledger) | ¿Se paga en este plan? |
|---|---|---|
| TD-03 | `stryker-config.json:3-6`, `pipeline.json` | No se paga: la paga HITO-003 (mutate en components, break, arch, bdd sin features); aqui solo se añaden features reales |
| TD-04 | `packages/ui/src/index.ts`, convenciones de nombre | No se paga: la paga HITO-019 (renombrado sin alias) |
| TD-06 | `ProjectsView.vue:3-8,13,23-77,138-167,202-239` | Parcial: se paga el desacople visual de la tabla en el paso 2.8; los composables genericos (`useSort`, etc.) son de HITO-007; el estado de la vista se queda (AC-069.3) |
| TD-07 | `AppTopbar.vue`, `AppSidebar.vue`, `TabStrip.vue`, `NavNode.vue`, `navTree.ts` | Si: pasos 1.4 a 1.7 (aislamiento) y 2.4 a 2.6 (eliminacion de las copias acopladas) |
| TD-08 | `stores/workspace.ts` | No se paga: la paga HITO-010; el store se conserva como estado propio (AC-069.3) |
| TD-17 | `utils/format.ts`, `mock.ts:171`, `ProjectFormView.vue:83-84` | No se paga: la paga HITO-002; no se toca el formato en este hito |
| TD-18 | `App.vue:11-61`, `utils/appMenu.ts` | No se paga: el servicio de atajos es de HITO-009/010; `keys()` de `App.vue:29-33` se queda (pregunta 6) |
| TD-21 | textos en español de la carcasa | Si: el texto fijo desaparece con las copias locales (2.4 a 2.6); los textos de dominio pasan por props/slots |
| TD-24 | tarjetas/chips/menus repetidos en vistas | No se paga: la paga HITO-015 |
| TD-28 | `TabStrip.vue:16,41,43,50,66-80` | Si en lo local: la plantilla duplicada se elimina con `TabStrip.vue` (2.6); `TabItem` en la libreria es de HITO-010/009 |

## Decisiones (opcion elegida vs descartadas)
Ver tabla en `design.md`.

## Increments

### Increment 1: Verificar la extraccion de la carcasa y la tabla (US-050) — cubre spec AC-050.1, AC-050.2
- Justificacion / fuentes: US-050 en `bossdream_projects/sistema-diseno-nebula/biblia/requerimientos.md:1178` (ACs `:1191-1192`). Este increment no crea componentes: los crean HITO-006/007/009. Si una comprobacion falla, se detiene y se reabre el hito dueño (no se implementa aqui).
- Pasos:
  - [ ] 1.1 Comprobar precondiciones: `test -f docs/catalog/checklist-validacion-componentes.md && grep -n "happy-dom" packages/ui/vitest.config.ts && grep -n "components" stryker-config.json`; las tres deben dar salida. Si falta alguna, detener — fuente: spec.md «Dependencias de hitos previos»; hito-007 `spec.md:43-48`; porque: sin la infraestructura de HITO-001/003 las pruebas de este hito no corren
  - [ ] 1.2 Verificar AC-050.1: `grep -cE "export \{ default as Nebula(Sidebar|Topbar|TabStrip|AppContainer|Table) \}" packages/ui/src/index.ts` debe devolver 5, y existir `packages/ui/src/components/Nebula{Sidebar,Topbar,TabStrip,AppContainer,Table}.vue` (`ls`) — fuente: requerimientos.md:1191; `packages/ui/src/index.ts` (patron `export { default as X }`); porque: AC-050.1 pide que los cinco esten en @nebula/ui (hoy solo `NebulaProvider`, grep `Nebula`)
  - [ ] 1.3 Crear `packages/ui/tests/aislamiento-demo.test.ts` (Vitest, `node:fs`): recorre `packages/ui/src/**/*.{vue,ts}` y falla si algun archivo contiene `from '@/`, `apps/demo`, `@nebula/demo`, `data/mock` o `stores/workspace`; escenarios adversariales primero (archivo temporal con import prohibido detectado) y un caso feliz. Comando: `npm test -w @nebula/ui -- aislamiento-demo` — fuente: requerimientos.md:1192 (AC-050.2); TD-07 en `docs/TECH_DEBT.md`; porque: la libreria no puede depender de la demo
  - [ ] 1.4 Añadir en `packages/ui/tests/NebulaSidebar.test.ts` el caso «se controla solo por props, slots y eventos»: monta (happy-dom, @vue/test-utils) con el arbol por prop, cambia el elemento activo por prop, comprueba que emite el evento de navegacion al pulsar y que no lee ningun store global (no hay import de `@/stores`). Nombres de prop/evento: supuesto — verificar con `design.md` de HITO-009. Comando: `npm test -w @nebula/ui -- NebulaSidebar` — fuente: requerimientos.md:1192; `apps/demo/src/components/layout/AppSidebar.vue:6-8` (acoplamiento a corregir); porque: AC-050.2 por componente
  - [ ] 1.5 Añadir en `packages/ui/tests/NebulaTopbar.test.ts` el mismo caso: migas, resultados de busqueda y acciones llegan por props/slots; la busqueda emite el termino, no consulta datos (`AppTopbar.vue:7` importa `mock`). Comando: `npm test -w @nebula/ui -- NebulaTopbar` — fuente: requerimientos.md:1192; porque: AC-050.2
  - [ ] 1.6 Añadir en `packages/ui/tests/NebulaTabStrip.test.ts`: las pestañas, la activa y el grupo ligado a la lista madre llegan por props; activar/cerrar emite eventos (`TabStrip.vue:4` importa el store de la demo). Comando: `npm test -w @nebula/ui -- NebulaTabStrip` — fuente: requerimientos.md:1192; porque: AC-050.2
  - [ ] 1.7 Añadir en `packages/ui/tests/NebulaAppContainer.test.ts`: con NebulaSidebar, NebulaTopbar y NebulaTabStrip dentro de sus slots, el contenedor no requiere configuracion ni estado externo; el slot de modulos renderiza contenido arbitrario. Comando: `npm test -w @nebula/ui -- NebulaAppContainer` — fuente: requerimientos.md:1192; hito-009 `spec.md` AC-027.3; porque: AC-050.2
  - [ ] 1.8 Añadir en `packages/ui/tests/NebulaTable.test.ts`: columnas y filas por props y celdas por slots; nada importa `mock`/`statusMeta`/`clientById` (referencia: `ProjectsView.vue:137-161` los usa). Comando: `npm test -w @nebula/ui -- NebulaTable` — fuente: requerimientos.md:1192; hito-007 `design.md` (origen de NebulaTable); porque: AC-050.2
  - [ ] 1.9 Escribir `tests/features/hito-011-us-050.feature` y `tests/steps/hito-011-us-050.steps.ts` (gherkin-gen, adversarial primero): @error un import de `apps/demo` en `packages/ui/src` es detectado; @borde falta uno de los cinco exports; @happy los cinco exports existen. Cada escenario con `@cubre:AC-050.1` o `@cubre:AC-050.2`. Comando: `npx cucumber-js tests/features/hito-011-us-050.feature` — fuente: `cucumber.js:1`; `plans/_TEMPLATE/example.feature`; porque: etapa gherkin y bdd del pipeline
  - [ ] 1.10 Verificar el empaquetado: `npm run build:lib` y `grep -rlE "Nebula(Sidebar|Topbar|TabStrip|AppContainer|Table)" packages/ui/dist` debe listar al menos el JS y los `.d.ts` (ruta de `dist`: supuesto — verificar con `packages/ui/package.json`) — fuente: `package.json:11`; porque: AC-050.1 «en @nebula/ui» incluye el paquete construido
  - [ ] 1.11 doc-check: revisar `docs/ARCHITECTURE.md` (mapa de `packages/ui` y `apps/demo`) y registrar con docs-rewrite que la carcasa y la tabla estan en la libreria — fuente: `CLAUDE.md` (mapa del sistema en `docs/ARCHITECTURE.md`); porque: la documentacion no debe describir copias que ya no existen
- Conexiones: gherkin-gen (1.9), test-gen (1.3 a 1.8), docs-rewrite (1.11)
- Pipeline del increment: `npm run typecheck`; theme-check; gherkin; `npm test -w @nebula/ui`; `npx cucumber-js`; `npx stryker run stryker-config.json` (mutacion 60 % sobre `aislamiento-demo`: no aplica, es prueba; el codigo de los componentes lo cubre su hito)
- Criterio de aceptacion: AC-050.1 y AC-050.2 verificados y verdes; los cinco `grep` dan el resultado esperado
- Verificacion funcional (Playwright sobre Histoire, HITO-003; URL base por defecto `http://localhost:6006`: supuesto — verificar): (a) abrir la historia de NebulaSidebar y comprobar que el arbol se muestra con datos de la propia historia, sin la demo; (b) pulsar un elemento y ver el estado «activo» cambiar solo por prop; (c) abrir la historia de NebulaTable y ver filas y celdas por slot; (d) abrir la historia de NebulaAppContainer y comprobar los tres componentes unidos
- Revision de planeacion: PENDIENTE (reescrito tras revision adversarial 2026-12-02; falta segunda pasada independiente)

### Increment 2: Adopción de los componentes por la demo (US-069) — cubre spec AC-069.1, AC-069.2, AC-069.3
- Justificacion / fuentes: US-069 en `bossdream_projects/sistema-diseno-nebula/biblia/requerimientos.md:1596` (ACs `:1609-1611`). Depende de US-050 (Increment 1 en verde). Inventario archivo por archivo en `design.md`. Se avanza un componente a la vez y `npm run typecheck` debe quedar verde tras cada paso (decision de design.md).
- Pasos:
  - [ ] 2.1 Linea base: ejecutar `npm run typecheck`, `npm run build:lib` y `NEBULA_DIST=1 npm run build -w @nebula/demo`; arrancar `npm run dev -w @nebula/demo` y anotar el resultado de los 4 escenarios del paso 2.14 antes de tocar nada — fuente: `apps/demo/vite.config.ts:8-19`; `package.json:11`; porque: sin linea base no se distingue una regresion de la sustitucion
  - [ ] 2.2 Mover `apps/demo/src/components/layout/navTree.ts` a `apps/demo/src/data/navTree.ts` (`git mv`) y actualizar sus imports en `AppSidebar.vue:5` y `NavNode.vue:4`; `npm run typecheck` verde — fuente: `navTree.ts:1-36` (es dato de ejemplo con `Gestión`, `Proyectos`...); requerimientos.md:1611; porque: AC-069.3 deja los datos de ejemplo en la demo y la carpeta `layout/` debe desaparecer (destino: supuesto — verificar, pregunta 3)
  - [ ] 2.3 Escribir `tests/features/hito-011-us-069.feature` y `tests/steps/hito-011-us-069.steps.ts` (gherkin-gen) con los escenarios de los pasos 2.10 y 2.11 (adversarial primero, un @happy al final), cada uno con `@cubre:AC-069.x`; deben fallar antes de las sustituciones y pasar al final. Comando: `npx cucumber-js tests/features/hito-011-us-069.feature` — fuente: `cucumber.js:1`; `plans/_TEMPLATE/example.feature`; porque: etapa gherkin/bdd y prueba de que la adopcion ocurrio
  - [ ] 2.4 Barra lateral: en `apps/demo/src/App.vue` reemplazar `import AppSidebar` (`:3`) y los usos `<AppSidebar v-if="!mobile" />` (`:43`) y `<AppSidebar floating />` (`:61`) por `<NebulaSidebar>` importado de `@nebula/ui`, pasando el arbol `nav` (de `data/navTree.ts`), el elemento activo derivado de `ws.active` y manejando el evento de navegacion con `openView` y `projectFilter` (lo que hoy hacen `AppSidebar.vue:6-8`); borrar `AppSidebar.vue` y `NavNode.vue`. Nombres de prop/evento: supuesto — verificar con HITO-009. Verificar: `npm run typecheck` y `test ! -e apps/demo/src/components/layout/AppSidebar.vue` — fuente: requerimientos.md:1609; `App.vue:3,43,61`; TD-07/TD-21; porque: AC-069.1 y AC-069.2
  - [ ] 2.5 Barra superior: reemplazar `import AppTopbar` (`App.vue:4`) y `<AppTopbar :mobile="mobile" />` (`:45`) por `<NebulaTopbar>`; migas desde `activeTab`/`viewMeta` de `stores/workspace.ts`, resultados de busqueda calculados en un adaptador de la demo (nuevo `apps/demo/src/data/topbarSearch.ts`, supuesto — verificar nombre) sobre `projects`/`clients` de `data/mock.ts` y pasados por prop; acciones de usuario/tema/notificaciones por slot con `UserAvatar`; borrar `AppTopbar.vue`. Verificar: `npm run typecheck`; `test ! -e apps/demo/src/components/layout/AppTopbar.vue` — fuente: `AppTopbar.vue:5-8` (imports que pasan a la demo); requerimientos.md:1609, :1611; porque: la busqueda es dato de ejemplo y se queda en la demo (AC-069.3)
  - [ ] 2.6 Pestañas: reemplazar `import TabStrip` (`App.vue:5`) y `<TabStrip />` (`:46`) por `<NebulaTabStrip>` con las pestañas de `ws.tabs`, la activa `ws.active` y los eventos conectados a `activate`, `closeTab`, `toggleGroup`, `closeOthers`, `closeRight` de `stores/workspace.ts`; borrar `TabStrip.vue`. Verificar: `npm run typecheck`; `test ! -e apps/demo/src/components/layout/TabStrip.vue` — fuente: `TabStrip.vue:4`; `workspace.ts:20-67`; requerimientos.md:1609; porque: el estado de pestañas se queda en la demo (AC-069.3; hito-009 `design.md:17`)
  - [ ] 2.7 Contenedor: en `App.vue:42-65` sustituir `<div class="app">` + `<main class="main">` y la hoja movil con `Teleport` por `<NebulaAppContainer>` con el slot de modulos conteniendo el `v-for` de `ws.tabs` (`:48-52`); eliminar el CSS `.app/.main/.mscrim/.msheet/.mclose` (`App.vue:70,71,74-77`) y conservar `.views/.pane` (`:72,73`); `useMedia`/`ui.mobileNav` se quitan si el contenedor resuelve lo movil (supuesto — verificar, pregunta 5). Borrar la carpeta `components/layout/` ya vacia. Verificar: `npm run typecheck`; `test ! -d apps/demo/src/components/layout` — fuente: requerimientos.md:1609; hito-009 spec AC-027.4; porque: AC-069.1 (la carcasa inline es la copia local del contenedor)
  - [ ] 2.8 Tabla: en `apps/demo/src/views/ProjectsView.vue` reemplazar `<div class="tablewrap"><table class="tbl">…</table></div>` (`:136-163`) y el `<footer class="pager">` (`:164-170`) por `<NebulaTable>` y `<NebulaPagination>` (HITO-007) con columnas definidas por configuracion en la vista (Proyecto, Cliente, Estado, Responsables, Progreso, Vence), celdas por slot (`NBadge` de `statusMeta`, `UserAvatarStack`, `NProgress`, menu de fila con `rowMenu`), orden/seleccion/pagina enlazados a las variables existentes de la vista (`sortKey`, `sel`, `page`); eliminar `.tablewrap`, `.tbl`, `.pager` del CSS (`:203-204`, `:218` y las reglas moviles `:225-237`). Los datos, filtros, consultas y `mock` se quedan en la vista. Verificar: `npm run typecheck`; `grep -nE 'class="tbl"|<table' apps/demo/src/views/ProjectsView.vue` sin salida — fuente: `ProjectsView.vue:136-170`; requerimientos.md:1609, :1611; TD-06; porque: AC-069.1 y AC-069.3
  - [ ] 2.9 Formulario: en `apps/demo/src/views/ProjectFormView.vue` reemplazar `<form class="page" …>` (`:66`) y las cinco `NCard` (`:74,82,89,95,100`) por `<NebulaForm>` con una `<NebulaFormSection>` por tarjeta (Datos generales, Planeación, Descripción, Personas y relaciones, Notificaciones) y cada control envuelto en `<NebulaFormField>`; se conservan `v-ctx`, `submit`, `err/ok/blur` y los datos de la vista; los controles siguen siendo `NField`/`NSelect`/`NDatePicker` (nombre actual hasta HITO-019). Verificar: `npm run typecheck`; `grep -n '<form' apps/demo/src/views/ProjectFormView.vue` sin salida — fuente: `ProjectFormView.vue:66-105`; hito-006 `design.md` (coexistencia NebulaFormField/NField); requerimientos.md:1609; porque: AC-069.1 (supuesto sobre el alcance de «formulario», pregunta 2)
  - [ ] 2.10 Verificar AC-069.1 y AC-069.2 (escenarios del paso 2.3): `grep -rnE "components/layout|AppSidebar|AppTopbar|TabStrip|NavNode" apps/demo/src` sin salida; `grep -rnE "Nebula(Sidebar|Topbar|TabStrip|AppContainer|Table|Form)\s+as\s|as\s+Nebula|export \{[^}]*\bas\b" apps/demo/src` sin salida (sin alias); `grep -rlE "Nebula(Sidebar|Topbar|TabStrip|AppContainer)" apps/demo/src/App.vue` y `grep -l NebulaTable apps/demo/src/views/ProjectsView.vue` y `grep -l NebulaForm apps/demo/src/views/ProjectFormView.vue` listan el archivo — fuente: requerimientos.md:1609-1610; porque: son las condiciones observables de los dos criterios
  - [ ] 2.11 Verificar AC-069.3: existen `apps/demo/src/data/mock.ts`, `data/navTree.ts`, `stores/{workspace,ui,filters}.ts`, `components/UserAvatar.vue`, `UserAvatarStack.vue` y las 12 vistas de `views/` (`ls`), y `ls packages/ui/src/components | grep -iE "project|client|userAvatar"` no devuelve nada (ningun adaptador se convirtio en componente) — fuente: requerimientos.md:1611; porque: los adaptadores y el estado deben quedarse en la demo
  - [ ] 2.12 Requisito comun US-051 y US-053 en la demo (Playwright, `http://localhost:5173`, vistas Proyectos y Nuevo proyecto): capturar 2 temas (claro/oscuro) x 2 densidades (comodo/compacto) x 2 movimientos (normal/`prefers-reduced-motion: reduce`) = 8 capturas por vista con `page.emulateMedia` y `--density`; revisar a ojo (las referencias automaticas solo se generan en CI) y comprobar que las columnas numericas usan cifras tabulares — fuente: design.md «Requisitos comunes»; `biblia/notas.md` (capturas de CI); porque: AC-069 pide que la demo valide visualmente los componentes reales
  - [ ] 2.13 Requisito comun US-055 en la demo: `@axe-core/playwright` sobre Inicio, Proyectos y Nuevo proyecto con cero violaciones criticas o serias; contraste 4.5:1 en texto y 3:1 en componentes de interfaz; recorrido con teclado (Tab/Shift+Tab/Enter/Escape) por barra lateral, pestañas y tabla y comprobacion del arbol de accesibilidad con `browser_snapshot` (lector de pantalla: roles `navigation`, `tablist`, `table`, `form` con nombre accesible) — fuente: ADR 0010 (WCAG 2.2 AA; solo su mecanismo: el 44 px esta superado, ver design.md); porque: la sustitucion no debe perder semantica ni foco
  - [ ] 2.14 Verificacion funcional (Playwright, `npm run dev -w @nebula/demo`, `http://localhost:5173`): (1) cargar la demo: la barra lateral muestra grupos General/Gestión/Análisis/Configuración (`navTree.ts:6-30`); (2) pulsar «Proyectos» abre la pestaña y muestra la tabla con filas y `aria-sort` cambia al pulsar la cabecera «Proyecto»; (3) abrir «Nuevo proyecto», enviar vacio y ver el error del campo «Nombre del proyecto» y la insignia de pendientes; (4) viewport 390x800: la navegacion aparece como hoja flotante y se cierra con «Cerrar navegación». Resultado igual al de la linea base (2.1) — fuente: `App.vue:42-65`, `ProjectFormView.vue:66-80`; porque: la etapa e2e esta deshabilitada en `pipeline.json` y la adopcion no debe cambiar el comportamiento
  - [ ] 2.15 Empaquetado: `npm run typecheck && npm run build:lib && NEBULA_DIST=1 npm run build -w @nebula/demo` en verde; `grep -c "Nebula" apps/demo/dist/assets/*.js` mayor que 0 — fuente: `apps/demo/vite.config.ts:8-19`; `package.json:11-12`; porque: la demo debe compilar contra el paquete construido, no solo contra `src` (criterio del hito)
  - [ ] 2.16 Pruebas unitarias: no se crean para `apps/demo` (sin infraestructura, pregunta 1); la adopcion queda cubierta por 2.3, 2.14 y las de aislamiento del Increment 1 (`npm test -w @nebula/ui`) — supuesto — verificar con el usuario — fuente: `apps/demo/package.json`; `pipeline.json` etapa `unit`; porque: el `vitest.config.ts` solo incluye `packages/ui/tests/**`
  - [ ] 2.17 doc-check: actualizar con docs-rewrite `docs/ARCHITECTURE.md` (la demo ya no contiene `components/layout/`; consume los componentes de `@nebula/ui`) — fuente: `CLAUDE.md`; porque: el mapa del sistema debe reflejar la estructura
- Conexiones: gherkin-gen (2.3), test-gen (descartado en 2.16, motivo escrito), docs-rewrite (2.17)
- Pipeline del increment: `npm run typecheck`; theme-check (CSS restante de `App.vue`, `ProjectsView.vue`, `ProjectFormView.vue` solo con variables de `@nebula/tokens`); gherkin; `npm test -w @nebula/ui`; `npx cucumber-js`; mutation: no aplica a `apps/` (`stryker-config.json` solo `packages/ui/src/**`; pregunta 1)
- Criterio de aceptacion: AC-069.1, AC-069.2 y AC-069.3 verificados con los comandos de 2.10, 2.11 y 2.15; los 4 escenarios de 2.14 iguales a la linea base
- Verificacion funcional: la de 2.14 (escenarios con URL, accion y resultado)
- Revision de planeacion: PENDIENTE (reescrito tras revision adversarial 2026-12-02; falta segunda pasada independiente)

### Increment 3 (ultimo): QA Increment - cubre spec AC-050.1, AC-050.2, AC-069.1, AC-069.2, AC-069.3
- Justificacion / fuentes: ultimo increment obligatorio; QA profundo con `bossdream.json > qa.mode` = costoso (`bossdream.json:68-70`).
- Pasos:
  - [ ] 3.1 Ejecutar la skill `bossdream-core:qa-increment` (inventario de pruebas, QA Manager, `bossdream-core:qa-run` en modo costoso, Test Critic, re-verificacion); casos obligatorios reales: los 6 componentes (aislamiento y contrato, Increment 1), el aislamiento global, los dos `.feature` de este hito, los 4 escenarios Playwright de 2.14, axe de 2.13 y la compilacion `NEBULA_DIST=1` — fuente: skill `bossdream-core:qa-increment`; porque: cierre de calidad del hito
  - [ ] 3.2 Flujo multi-componente con `bossdream-core:flow-test-gen`: «abrir proyecto desde la tabla → se crea pestaña → editar en el formulario → guardar → cerrar pestaña → volver a la lista», con all-transitions (abrir, activar, cerrar, cerrar otras, cerrar a la derecha); los casos aprobados se escriben como Playwright/Gherkin — fuente: `stores/workspace.ts:30-67` (transiciones); `ProjectsView.vue` (`openProject`); porque: la adopcion une tabla, pestañas, formulario y carcasa
  - [ ] 3.3 PRUEBAS SIMULTANEAS OBLIGATORIAS: el Test Inventory marca por caso si es paralelizable. Se ejecutan en simultaneo, dentro de cada ejecutor, todas las pruebas paralelizables: Vitest (`fileParallelism`) con los archivos `packages/ui/tests/*.test.ts`, Cucumber, Playwright con varios workers (axe, capturas y escenarios en contextos de navegador separados) y Stryker con `concurrency`; `qa-run` en modo costoso recorre los casos obligatorios uno por uno y ninguno se omite. Se esperan SERIALIZADOS, con motivo: (a) los escenarios de 2.14 y del flujo 3.2 que comparten el singleton `ws` de `stores/workspace.ts` en una misma pagina, (b) cualquier prueba que use `openMenu` por su estado global en `packages/ui/src/stores/menu.ts` (existe), (c) la compilacion `NEBULA_DIST=1` porque reescribe `packages/ui/dist` y `apps/demo/dist` — fuente: instruccion del usuario en `/bossdream-plan`; porque: se esta probando la capacidad de multitesting simultaneo
  - [ ] 3.4 El Reporte de Desarrollo incluye la tabla «paralelo / serial / motivo» con tiempos de cada tanda — fuente: misma instruccion; porque: es la evidencia de que el multitesting funciono
- Conexiones: `bossdream-core:qa-increment`, `bossdream-core:qa-run`, `bossdream-core:flow-test-gen`, `bossdream-qa-planner`, `bossdream-qa-auditor`
- Pipeline del increment: `test-checks` en verde con veredicto `QA VERDICT: ACCEPTED`
- Criterio de aceptacion: veredicto ACCEPTED sin razones abiertas y reporte con la tabla paralelo/serial; ninguna prueba paralelizable corrida en serie sin justificacion
- Verificacion funcional: la ejecuta `qa-run` (Playwright sobre la demo; no hay datos persistentes que consultar con dbhub)
- Revision de planeacion: PENDIENTE (reescrito tras revision adversarial 2026-12-02; falta segunda pasada independiente)
