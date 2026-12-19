# Tareas — HITO-017 Componentes complejos I

> Derivadas de plan.md. Una linea por paso.

## Increment 1: Gantt, agenda de recursos y organigrama (US-061)

- [x] 1.1 Verificar precondiciones de HITO-001, 002, 003, 013 y 016 y detener si falta alguna (AC-061.5) — hecho: precondiciones verificadas para el Gantt
- [x] 1.2 Spike descartable de la puerta del Gantt con los criterios G1 a G5 sobre frappe-gantt 1.2.2 (AC-061.4) — hecho: spike en el directorio temporal de la sesión, G1 a G5 PASA (ADR 0023)
- [x] 1.3 Redactar docs/adr/0023-biblioteca-del-gantt.md con la plantilla, status proposed, y esperar aprobacion (AC-061.4) — hecho: ADR 0023 escrito `accepted` (aprobado por el responsable el 2026-12-18); también 0024 y 0025 `accepted` con el índice
- [x] 1.4 Agregar las entradas de este increment en lib-entries.ts y src/entries (contrato HITO-016), con exports y dependencies (AC-061.4) — Gantt hecho (entrada `gantt-chart`, `frappe-gantt` 1.2.2 exacta); agenda (`resource-scheduler`) y organigrama (`org-chart`) hechos, sin dependencias nuevas
- [x] 1.5 Crear NebulaGanttChart.vue con carga diferida de frappe-gantt, tipos y export (AC-061.1, AC-061.4) — hecho; el CSS de la biblioteca no se importa (reglas propias con tokens, ADR 0023); sin `nebula-gantt.types.ts`: los tipos viven en `utils/ganttTypes.ts`
- [x] 1.6 Dependencias, arrastre, teclado, alternativa sin arrastre y validaciones del Gantt (AC-061.1, AC-055.3) — hecho, ampliado por decisión del responsable: crear y borrar dependencias (asa, selector y botones)
- [x] 1.7 Rama B: Gantt propio con carga diferida, solo si el spike fallo algun criterio (AC-061.4) — no aplica: el spike pasó la puerta
- [x] 1.8 Crear NebulaResourceScheduler.vue con vistas dia y semana, teclado y validaciones (AC-061.2) — hecho: agenda HTML/CSS con roles ARIA, vistas día y semana, sin arrastrar
- [x] 1.9 Crear NebulaOrgChart.vue con arbol accesible, huerfanos, ciclos y varias raices (AC-061.3) — hecho: árbol accesible, foto por el slot `node`, recursión en `components/internal/OrgBranch.vue`
- [x] 1.10 Densidad y objetivo tactil de 24 px en los tres componentes (AC-061.5, AC-051.1, AC-051.2) — Gantt hecho (`NebulaGanttChart.density.spec.ts`); agenda y organigrama hechos (`NebulaResourceScheduler.density.spec.ts`, `NebulaOrgChart.density.spec.ts`)
- [x] 1.11 Textos traducibles es y en de los tres componentes (AC-061.5, AC-052.1, AC-052.2) — Gantt hecho (`nebula.ganttchart.*` es y en); agenda y organigrama hechos (`nebula.resourcescheduler.*` y `nebula.orgchart.*` es y en)
- [x] 1.12 Cifras tabulares en Gantt y agenda; estados no aplican (AC-061.5, AC-053.1) — Gantt hecho; agenda hecha (`.n-num` en horas, periodo y eventos); el organigrama no aplica
- [x] 1.13 Iconos Lucide con NIcon y etiquetas accesibles (AC-061.5, AC-060.1, AC-060.3) — Gantt hecho; agenda (`left`, `right`, `calendar`) y organigrama (`down`, `right`) hechos
- [x] 1.14 Formato regional en Gantt y agenda (AC-061.5, AC-070.1, AC-070.2) — Gantt hecho; agenda hecha (primer día y hora por región)
- [x] 1.15 Accesibilidad automatica (axe, measureContrast, foco, movimiento reducido) y specs de navegadores (AC-061.5, AC-051.3, AC-055.2, AC-055.3) — Gantt hecho (axe, contraste, foco, movimiento reducido y `NebulaGanttChart.browsers.spec.ts` solo en Chromium); agenda y organigrama hechos (axe, contraste, foco, movimiento reducido y specs `browsers` solo en Chromium)
- [ ] 1.16 Revision manual con lector de pantalla, a cargo del usuario (AC-061.5, AC-055.1)
- [x] 1.17 Historias de Histoire y capturas de la matriz de 8 combinaciones (AC-061.5, AC-054.1 a AC-054.3) — Gantt hecho (historia y specs `@visual`; referencias pendientes de CI); agenda y organigrama hechos (historias y specs `@visual`; referencias pendientes de CI)
- [x] 1.18 Presupuesto de peso por punto de entrada y aislamiento de frappe-gantt (AC-061.4, AC-057.1 a AC-057.4) — Gantt hecho (`perf-entries.json`, `npm run perf`); agenda (28.71 kB JS y 2.18 kB CSS) y organigrama (26.69 kB y 2.06 kB) hechos (`perf-entries.json`, `npm run perf`)
- [x] 1.19 Checklist US-066 completo (CL-01 a CL-25) y registro de validacion de los tres componentes (AC-061.5, AC-066.3) — registro del Gantt hecho (`NebulaGanttChart.md`, CL-15 no cumple por la mutación de CI); registros de la agenda y del organigrama hechos (CL-15 no cumple por la mutación de CI)
- [x] 1.20 Escenarios Gherkin en tests/features/hito-017-us-061.feature con @cubre (AC-061.1 a AC-061.5) — Gantt hecho (`hito-017-us-061.feature` con AC-061.1, 061.4 y 061.5); escenarios de agenda (AC-061.2 y 061.5) y organigrama (AC-061.3 y 061.4) hechos en el mismo archivo
- [ ] 1.21 Pruebas unitarias de NebulaGanttChart con happy-dom, 80 % cobertura y 60 % mutacion (AC-061.1, AC-061.4) — cobertura hecha (100 % líneas, 89.85 % ramas); la mutación se mide solo en CI
- [ ] 1.22 Pruebas unitarias de NebulaResourceScheduler, 80 % cobertura y 60 % mutacion (AC-061.2) — cobertura hecha (100 % líneas, 94.73 % ramas); la mutación se mide solo en CI
- [ ] 1.23 Pruebas unitarias de NebulaOrgChart, 80 % cobertura y 60 % mutacion (AC-061.3) — cobertura hecha (100 % líneas, 95.34 % ramas); la mutación se mide solo en CI
- [x] 1.24 doc-check de docs/catalog/ui-components.md con las tres entradas (AC-061.5) — Gantt hecho (`ui-components.md`, README del paquete, `baseline-calidad.md` y changeset); agenda y organigrama hechos (`ui-components.md`, README del paquete, `baseline-calidad.md`, `ARCHITECTURE.md` y changeset)

## Increment 2: Editor de texto enriquecido y editor de flujos (US-062)

- [x] 2.1 Verificar precondiciones del increment 1 y del ADR 0023 y detener si falta alguna (AC-062.4) — hecho: increment 1 y ADR 0023 aceptados y presentes en el árbol
- [x] 2.2 Redactar docs/adr/0024-tiptap-editor-de-texto-enriquecido.md, status proposed, y esperar aprobacion (AC-062.3) — hecho: ADR 0024 `accepted` con el peso medido (entrada 31.6 kB de JS y 3.35 kB de CSS; diferido 152.6 kB de JS, con motivo)
- [x] 2.3 Redactar docs/adr/0025-vue-flow-editor-de-flujos.md, status proposed, y esperar aprobacion (AC-062.3) — hecho: ADR 0025 `accepted` con el peso medido (entrada 30.98 kB y 2.59 kB; diferido 56.59 kB de JS, sin CSS) y la nota del teclado
- [x] 2.4 Agregar las entradas rich-text-editor y flow-editor (contrato HITO-016) y las dependencias de Tiptap y Vue Flow (AC-062.3) — hecho: entradas `rich-text-editor` y `flow-editor` en `lib-entries.ts`, `src/entries`, `exports` y `perf-entries.json`; `@tiptap/vue-3`, `@tiptap/starter-kit`, `@tiptap/pm` 3.35.1 y `@vue-flow/core` 1.48.2 exactas en `dependencies`; `dist` sin importaciones estáticas de las bibliotecas
- [x] 2.5 Crear NebulaRichTextEditor.vue con v-model HTML y carga diferida de Tiptap (AC-062.1, AC-062.3) — hecho: `NebulaRichTextEditor.vue` con `Editor` de `@tiptap/vue-3` sobre `element` (sin `EditorContent`), `utils/lazy/richText.ts`, StarterKit sin bloques, código, tachado, regla ni cursor de arrastre, y `v-model` HTML sin bucle
- [x] 2.6 Barra de herramientas accesible, enlace en linea y saneamiento de HTML (AC-062.1) — hecho: barra `toolbar` con tabindex itinerante, fila de enlace en línea, `safeLink` (http, https, mailto) y lista blanca propia `utils/richTextHtml.ts` (`utils/markup` solo quita marcado de texto plano); también saneado al pegar
- [x] 2.7 Crear NebulaFlowEditor.vue con v-model de nodos y aristas y carga diferida de Vue Flow (AC-062.2, AC-062.3) — hecho: `NebulaFlowEditor.vue` con `utils/lazy/flow.ts`, sin la hoja de Vue Flow (reglas propias con tokens), teclado de la biblioteca desactivado, controles y panel sin arrastrar
- [x] 2.8 Validacion de aristas y nodos y teclado del editor de flujos (AC-062.2, AC-055.3) — hecho: `utils/flowModel.ts` (aristas inválidas, ids repetidos, borrado en cascada), teclado en el contenedor (flechas, Supr, Enter, `C`, Escape) y región `aria-live`; sin bifurcar Vue Flow
- [x] 2.9 Densidad y objetivo tactil de 24 px en ambos editores (AC-062.4, AC-051.1, AC-051.2) — hecho: `NebulaRichTextEditor.density.spec.ts` y `NebulaFlowEditor.density.spec.ts` (24 px en cómodo y compacto)
- [x] 2.10 Textos traducibles es y en de ambos editores (AC-062.4, AC-052.1, AC-052.2) — hecho: `nebula.richtexteditor.*` y `nebula.floweditor.*` en es y en
- [x] 2.11 Iconos Lucide nuevos en el registro y etiquetas accesibles (AC-062.4, AC-060.1, AC-060.3) — hecho: doce iconos Lucide nuevos en el registro (`bold`, `italic`, `underline`, `heading-2`, `heading-3`, `list`, `link`, `undo`, `redo`, `zoom-in`, `zoom-out`, `maximize`)
- [x] 2.12 Accesibilidad automatica de ambos editores (axe, measureContrast, foco, movimiento reducido) y specs de navegadores (AC-062.4, AC-051.3, AC-055.2, AC-055.3) — hecho: specs `a11y` (axe, contraste, foco, movimiento reducido) y `browsers` solo en Chromium de ambos editores
- [ ] 2.13 Revision manual con lector de pantalla, a cargo del usuario (AC-062.4, AC-055.1)
- [x] 2.14 Historias de Histoire y capturas de la matriz de 8 combinaciones (AC-062.4, AC-054.1 a AC-054.3) — hecho: historias de ambos editores y specs `@visual` (referencias pendientes de CI)
- [x] 2.15 Presupuesto de peso por punto de entrada y aislamiento de Tiptap y Vue Flow (AC-062.3, AC-057.1 a AC-057.4) — hecho: `perf-entries.json` y `npm run perf` en verde; `@tiptap/` y `@vue-flow/` ya estaban en `perf-heavy.json`
- [x] 2.16 Checklist US-066 y registro de validacion de NebulaRichTextEditor (AC-062.4, AC-066.3) — hecho: `NebulaRichTextEditor.md` (CL-15 no cumple por la mutación de CI)
- [x] 2.17 Checklist US-066 y registro de validacion de NebulaFlowEditor (AC-062.4, AC-066.3) — hecho: `NebulaFlowEditor.md` (CL-15 no cumple por la mutación de CI)
- [x] 2.18 Escenarios Gherkin en tests/features/hito-017-us-062.feature con @cubre (AC-062.1 a AC-062.4) — hecho: `hito-017-us-062.feature` con AC-062.1 a 062.4 y sus pasos
- [ ] 2.19 Pruebas unitarias de NebulaRichTextEditor, 80 % cobertura y 60 % mutacion (AC-062.1, AC-062.3) — cobertura hecha (100 % líneas, 93.82 % ramas); la mutación se mide solo en CI
- [ ] 2.20 Pruebas unitarias de NebulaFlowEditor, 80 % cobertura y 60 % mutacion (AC-062.2, AC-062.3) — cobertura hecha (100 % líneas, 96.77 % ramas); la mutación se mide solo en CI
- [x] 2.21 doc-check de docs/catalog/ui-components.md con ambos editores (AC-062.4) — hecho: `ui-components.md`, README del paquete, `baseline-calidad.md`, `ARCHITECTURE.md` y changeset

## Increment 3 (ultimo): QA Increment

- [ ] 3.1 Ejecutar bossdream-core:qa-increment con inventario, QA Manager, qa-run en modo costoso y Test Critic (AC-061.1 a AC-062.4)
- [ ] 3.2 Pruebas de flujo con bossdream-core:flow-test-gen para los cuatro flujos multi-componente (AC-061.2, AC-061.4, AC-062.1, AC-062.2)
- [ ] 3.3 Pruebas simultaneas dentro de cada ejecutor, serializando solo con motivo escrito (AC-061.1 a AC-062.4)
- [ ] 3.4 Reporte de Desarrollo con la tabla paralelo / serial / motivo y tiempos (AC-061.1 a AC-062.4)
- [ ] 3.5 Cierre: casillas, commit con plans/ y bossdream_projects/ sin push y .active-plan a hito-018-componentes-complejos-2 (AC-061.1 a AC-062.4)
