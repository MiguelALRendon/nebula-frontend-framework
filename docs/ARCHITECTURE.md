# Arquitectura

> Overview de alto nivel + puntos de entrada al código. Se mantiene contra el código real; lo que ya vive en el código se enlaza, no se duplica.

## Vista general

Nébula es un sistema de diseño para interfaces SaaS empresariales, publicado como librería Vue 3. Su identidad visual (neumorfismo, vidrio, geometría orgánica, movimiento SVG) está definida en `DESIGN.md` y se implementa con **variables CSS como fuente de verdad**. El repositorio es un monorepo con npm workspaces (ADR 0003) y **no** contiene el framework generador de interfaces por metadatos, que lo consumirá desde otro repositorio (ADR 0002).

Tres piezas:

- **`@miguelalrendon/tokens`** — tokens (color, tipografía, geometría, profundidad, vidrio, movimiento, espaciado), tema claro y oscuro, reglas base, animaciones compartidas y clases de composición. Es CSS puro.
- **`@miguelalrendon/ui`** — componentes Vue, gráficas SVG, servicios (`notify`, `openMenu`, `theme`) y directivas (`v-tooltip`, `v-ctx`). Se construye con Vite en modo librería (ESM; `vue` y `@lucide/vue` externos) y emite CSS y tipos.
- **`apps/demo`** — «Nébula», aplicación ficticia que valida el sistema. Se compone con `NebulaAppContainer`, `NebulaSidebar`, `NebulaTopbar`, `NebulaTabStrip`, `NebulaTable`, `NebulaPagination` y `NebulaForm` de la librería, sin copias locales; conserva sus vistas, datos, adaptadores y estado. Consume la librería desde el código fuente o desde el paquete construido (`NEBULA_DIST=1`).

Principios de diseño de la arquitectura:

- Los componentes no conocen modelos de negocio: todo llega por props, slots o servicios.
- Los servicios flotantes (menús de vidrio, notificaciones, tooltips) son **singletons con estado reactivo** que se montan una sola vez con `NebulaProvider`.
- El orden de apilado y el Escape de toda superposición los asigna el servicio de capas; los avisos, los tooltips y las barras usan tokens fijos.
- El tema (`theme.mode`, `theme.hue`, `theme.motion`) es estado global reactivo que se refleja en `data-theme`, `data-motion` y `--hue` del documento.
- Los estilos de cada componente usan únicamente tokens; el pipeline lo verifica (`theme-check`).

## Diagramas C4

- Contexto y contenedores: @docs/architecture/context.mmd

## Puntos de entrada

| Para entender… | Empezar en |
|---|---|
| El lenguaje visual completo | `DESIGN.md` y `packages/tokens/css/tokens.css` |
| Estilos globales y clases compartidas | `packages/tokens/css/base.css`, `layout.css`, `motion.css` |
| API pública de la librería | `packages/ui/src/index.ts` |
| Un componente (por ejemplo, el botón) | `packages/ui/src/components/NebulaButton.vue` |
| Servicios flotantes | `packages/ui/src/stores/` (`toasts.ts`, `menu.ts`, `theme.ts`) y `components/NebulaProvider.vue` |
| Carcasa de la librería | `packages/ui/src/components/NebulaAppContainer.vue` (compone `NebulaSidebar`, `NebulaTopbar` y `NebulaTabStrip`), el contexto `utils/shell/context.ts` y la lógica pura `utils/shell/` |
| Navegación y menús | `packages/ui/src/components/NebulaTabs.vue` (segundo consumidor de `utils/useLiquidIndicator.ts`), `NebulaBreadcrumb.vue` (también pinta las migas de `NebulaTopbar`), `NebulaSteps.vue`, `NebulaAccordion.vue`, `NebulaDropdown.vue`, `NebulaSplitButton.vue`, `NebulaLink.vue`, `NebulaPageHeader.vue` (compone `NebulaBreadcrumb` y `NebulaBadge`; el estado sale de `utils/status.ts`) y `NebulaAnchorNav.vue` (`IntersectionObserver` sobre los ids de las secciones). Migas, desplegable y botón dividido componen `stores/menu.ts` y `NebulaGlassMenu` mediante `utils/useAnchoredMenu.ts` |
| Directivas | `packages/ui/src/utils/tooltip.ts`, `utils/ctx.ts` |
| Panel lateral, superficie anclada y menú contextual | `packages/ui/src/components/NebulaDrawer.vue` (`useLayer` y `useFocusTrap`), `NebulaPopover.vue` (`useFloating`, `useDismiss` y `useLayer`) y `NebulaContextMenu.vue` (usa `createCtxDirective` sobre el menú inyectado; lo dibuja `NebulaGlassMenu`) |
| Hoja inferior, vista ampliada y ayuda de atajos | `packages/ui/src/components/NebulaBottomSheet.vue` (arrastre con `useDrag`), `NebulaLightbox.vue` (solo imágenes) y `NebulaHotkeysHelp.vue` (compone `NebulaDialog` y lista `utils/hotkeys.ts`) |
| Administrador de ventanas y recorrido guiado | `packages/ui/src/components/NebulaWindowManager.vue` (varias ventanas no modales sobre una sola capa, `useDrag` para mover y redimensionar; coexiste con `NebulaFloatingWindow`, que es una sola ventana modal) y `NebulaTour.vue` (recorte sobre el elemento y globo con `NebulaPopover`) |
| Disposición, impresión y documento | `packages/ui/src/components/NebulaStack.vue`, `NebulaGrid.vue` (el `gap` indexa `--sp-N` con `utils/spacing.ts`), `NebulaDivider.vue`, `NebulaScrollArea.vue`, `NebulaKbd.vue` (nombres de teclas en `utils/kbd.ts` y el diccionario; `NebulaHotkeysHelp` lo reutiliza), `NebulaPrintView.vue` (hoja `@media print` y `window.print()`; fuerza el tema claro) y `NebulaDocumentViewer.vue` con `utils/pdfViewerConfig.ts` (solo en la subruta `@miguelalrendon/ui/document-viewer`, ADR 0022) |
| Entradas de la librería | `packages/ui/lib-entries.ts` (único sitio donde se declaran), `vite.config.ts` (externos derivados de `package.json`), `src/entries/<clave>.ts`, `exports` de `packages/ui/package.json` y `tests/entries.test.ts`. Para añadir una: crear `src/entries/<clave>.ts`, añadirla a `libEntries`, declarar `exports["./<clave>"]` (`types` en `dist/entries/<clave>.d.ts`, `import` en `dist/<clave>.js`) y su `perf-entries.json`; las bibliotecas pesadas se cargan con `import()` y se listan en `perf-heavy.json`. Lo que solo exporta una subruta no se reexporta desde la raíz, y la demo que la use añade su alias antes del de `@miguelalrendon/ui` |
| Capas, foco y Escape | `packages/ui/src/utils/layers.ts` (`useLayer`, único `keydown` de Escape; ADR 0026), los composables `useFocusTrap`, `useDismiss`, `useFloating` y `useDrag`, `useModalFocus` y `popoverLayer.ts` (ambos sobre `useLayer`) y el registro de atajos `utils/hotkeys.ts` |
| Indicadores y proceso | `packages/ui/src/components/NebulaStat.vue`, `NebulaTimeline.vue`, `NebulaStatusPipeline.vue`, `NebulaApprovalTrail.vue`, `NebulaDiffViewer.vue`, `NebulaActivityFeed.vue` y `NebulaCommentThread.vue` (solo reciben datos por props y avisan con eventos; la aplicación persiste). Comparten `utils/stamp.ts` y `utils/stateLook.ts`; el hilo usa `utils/mentions.ts` y `components/internal/CommentComposer.vue` y `CommentItem.vue` |
| Planeación (Gantt, agenda de recursos y organigrama) | `packages/ui/src/components/NebulaGanttChart.vue` (envuelve `frappe-gantt` con `utils/lazy/gantt.ts`; ADR 0023), la lógica pura `utils/ganttModel.ts`, `ganttView.ts`, `ganttDom.ts` y `ganttLink.ts`, y la subruta `src/entries/gantt-chart.ts` declarada en `lib-entries.ts`. `NebulaResourceScheduler.vue` (rejilla `grid`; lógica pura `utils/schedulerModel.ts`) y `NebulaOrgChart.vue` (árbol `tree`; recursión en `components/internal/OrgBranch.vue`, lógica pura `utils/orgModel.ts` y contexto `utils/orgContext.ts`) son HTML y CSS propios, con las subrutas `src/entries/resource-scheduler.ts` y `src/entries/org-chart.ts` |
| Editor de texto enriquecido y editor de flujos | `packages/ui/src/components/NebulaRichTextEditor.vue` (envuelve Tiptap con `utils/lazy/richText.ts`; ADR 0024; saneamiento en `utils/richTextHtml.ts`, herramientas en `utils/richTextTools.ts`) y `NebulaFlowEditor.vue` (envuelve Vue Flow con `utils/lazy/flow.ts`; ADR 0025; modelo y validación de aristas en `utils/flowModel.ts`), con las subrutas `src/entries/rich-text-editor.ts` y `src/entries/flow-editor.ts` declaradas en `lib-entries.ts` |
| Densidad de los componentes existentes | `packages/tokens/css/tokens.css` (bloques `data-density` con `--h-badge`, `--h-bar`, `--h-option`, `--h-seg`, `--sw-*`, `--check-size`, `--day-size`, `--spark-*`, `--chart-*`, `--donut-size` y `--pad-window`), `packages/ui/src/utils/useTokenSize.ts` (lee un token en píxeles y sigue `data-density`; lo usa `NebulaAreaChart`) y `tests/density.test.ts` |
| Registro de iconos | `packages/ui/src/icons/index.ts` |
| Pruebas (happy-dom, cobertura v8) | `packages/ui/tests/` y `packages/ui/vitest.config.ts` |
| Compuertas de umbral y estilos en `.vue` | `scripts/check-changed-thresholds.mjs`, `scripts/check-vue-styles.mjs` y la lógica pura en `packages/ui/src/utils/quality/` |
| Presupuesto de rendimiento | `scripts/measure-entry-weight.mjs`, `packages/ui/perf-entries.json`, `perf-budget.json`, `perf-heavy.json`, `vite.perf.config.ts`, `e2e/NebulaButton.perf.spec.ts` y la lógica pura `utils/quality/budget.ts` |
| Catálogo y regresión visual | `packages/ui/histoire.config.ts`, `histoire.setup.ts`, `src/**/*.story.vue`, `packages/ui/e2e/` y `playwright.config.ts`; guía en [catálogo visual](catalog/catalogo-visual.md) |
| Cómo se usa la librería en una aplicación | `apps/demo/src/main.ts` y `apps/demo/src/App.vue` |
| Lo propio de la demo en la carcasa | `apps/demo/src/data/navTree.ts`, `data/topbarSearch.ts`, `components/DemoTopbarActions.vue`, `components/DemoSearchResults.vue` y `stores/workspace.ts` |
| Guías públicas de la librería | [Primeros pasos](human-explanations/primeros-pasos-con-nebula.md), [usar Nébula en una aplicación](to-skills/use-nebula-in-an-app.md), [armar un componente](to-skills/armar-un-componente.md), [tema, densidad y movimiento](to-skills/customize-theme-and-motion.md), [registrar iconos](to-skills/register-icons.md) y [publicar con Changesets](to-skills/publicar-con-changesets.md) |
| Publicación y versionado | `.changeset/config.json`, `commitlint.config.mjs`, `.github/workflows/release.yml` y `quality-gate.yml`, metadatos de `packages/*/package.json` y la guía [publicar con Changesets](to-skills/publicar-con-changesets.md) (ADR 0015 y 0027) |
| Pipeline de calidad | `pipeline.json`, `bossdream.json`, `stryker-config.json`, `cucumber.js` |

## Flujo de construcción

- `npm run dev` levanta la demo con la librería desde su código fuente.
- `npm run build:lib` genera `packages/ui/dist` (`nebula-ui.js`, `document-viewer.js`, fragmentos compartidos en `chunks/`, `style.css`, declaraciones `.d.ts`).
- `NEBULA_DIST=1 npm run build -w @miguelalrendon/demo` compila la demo contra el paquete construido para validar el empaquetado.
- `npm run typecheck` ejecuta `vue-tsc` en la librería y en la demo.
- `npm test -w @miguelalrendon/ui` corre Vitest en happy-dom; `test:coverage` añade la cobertura sobre `packages/ui/src`.
- `npm run story:dev -w @miguelalrendon/ui` sirve el catálogo de Histoire en `http://localhost:6006`; `story:build` lo compila.
- `npm run test:visual -w @miguelalrendon/ui` compara capturas de las historias (48 por componente) y `npm run test:browsers -w @miguelalrendon/ui` abre cada variante en chromium y webkit.
- `npm run check:changed -w @miguelalrendon/ui -- --base <ref>` evalúa 80 % de cobertura sobre los archivos cambiados respecto a `<ref>` (por defecto `main`); con `--mutation`, que usa CI, evalúa además 60 % de mutación. En local el e2e corre solo en Chromium; la mutación y WebKit van en CI.

## Decisiones

Las decisiones significativas viven como ADRs en @docs/adr/. Ver el índice en @docs/adr/README.md. La constitución del proyecto está en @docs/constitution.md.

Validación de componentes: [checklist](catalog/checklist-validacion-componentes.md) y [plantilla](catalog/registro-validacion/_plantilla.md).

Catálogo visual: [guía](catalog/catalogo-visual.md); registro de validación del piloto: [NebulaButton](catalog/registro-validacion/NebulaButton.md).

Estados de negocio: [catálogo de sub-estados](catalog/catalogo-subestados.md).

Gobierno de diseño: [concepto](concepts/gobierno-de-diseno-por-adr.md), [procedimiento](to-skills/proponer-cambio-de-diseno-con-adr.md) y [ADR 0019](adr/0019-cuatro-tonos-y-objetivo-tactil-24px.md).

## Estado y deuda conocida

- Cobertura de pruebas y mutación bajas (línea base en `docs/catalog/baseline-calidad.md`); el umbral de 80 % y 60 % se exige sobre el código nuevo o modificado con `npm run check:changed -w @miguelalrendon/ui` (cobertura en local; la mutación, con `--mutation`, en CI); ver ADR 0012.
- Sin auditoría formal de accesibilidad; ver ADR 0010.
