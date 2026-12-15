# Tareas — HITO-013 Superposiciones y flotantes

> Derivadas de plan.md. Una linea por paso (x.y) con el criterio que cubre.

## Increment 1: Servicio de capas y composables (HAB-1, HAB-2)
- [x] 1.1 Redactar ADR 0026 en `docs/adr/0026-servicio-de-capas.md` (status proposed) — HAB-1 (accepted por el responsable)
- [x] 1.2 Escala de tokens `--z-sticky`, `--z-bar`, `--z-layer-base`, `--z-pinned` — HAB-1 (nombres previos conservados)
- [x] 1.3 `utils/layers.ts`: `useLayer` y `closeTop` — HAB-1
- [x] 1.4 `utils/layers.ts`: Escape global y retorno de foco — HAB-2
- [x] 1.5 `utils/useFocusTrap.ts` — HAB-2
- [x] 1.6 `utils/useDismiss.ts` — HAB-2
- [x] 1.7 `utils/useFloating.ts` — AC-035.2
- [x] 1.8 `utils/useDrag.ts` — AC-037.1
- [x] 1.9 Migrar WindowFrame (NebulaDialog y NebulaFloatingWindow) al servicio de capas — HAB-1
- [x] 1.10 Migrar GlassMenu al servicio de capas — HAB-1
- [x] 1.11 Migrar ToastHost al servicio de capas — HAB-1
- [x] 1.12 Migrar TooltipHost al servicio de capas — HAB-1
- [x] 1.13 Migrar NSelect y NDatePicker a capas; FloatingBar a `--z-bar` — HAB-1, HAB-2
- [x] 1.14 Inventario de capas y consumidores de Escape — HAB-1
- [x] 1.15 `utils/hotkeys.ts`: registro de atajos — AC-036.4
- [x] 1.16 Gherkin `tests/features/hito-013-capas.feature` — HAB-1, HAB-2
- [x] 1.17 Pruebas de `layers.ts` — HAB-1, HAB-2
- [x] 1.18 Pruebas de composables y `hotkeys.ts` — HAB-2, AC-036.4
- [x] 1.19 Pruebas de integracion de capas en los siete existentes (ampliar GlassMenu.test.ts) — HAB-1
- [x] 1.20 Suite completa existente en verde — HAB-1
- [x] 1.21 doc-check: `docs/ARCHITECTURE.md` y `docs/adr/README.md` — HAB-1
- [x] 1.22 Absorber `--z-popover` y `pickerLayer.ts` (HITO-004) — HAB-1, HAB-2 (token retirado: decision del responsable)
- [x] 1.23 Migrar paneles de Combobox, MultiSelect y Cascader (HITO-005) — HAB-1, HAB-2
- [x] 1.24 Absorber `--z-form-actions`, `--z-query-panel`, `--z-drawer*` (HITO-006/007/009) — HAB-1 (--z-drawer retirado: decision del responsable; --z-form-actions se conserva)
- [x] 1.25 Migrar TreeSelect y SortableList y su Escape (HITO-008) — HAB-1, HAB-2
- [x] 1.26 Migrar Banner, NotificationCenter, Confirm y Prompt (HITO-012) — HAB-1, HAB-2
- [x] 1.27 Stores `notifications` y `dialogs` como fabrica con inject (TD-13) — HAB-1
- [x] 1.28 Historia y spec de flujo `NebulaLayers` — HAB-1, HAB-2
- Orden de ejecucion: 1.1 a 1.15, 1.22 a 1.28, 1.16 a 1.21

## Increment 2: US-035 NebulaDrawer, NebulaPopover, NebulaContextMenu
- [x] 2.1 Crear `NebulaDrawer.vue` (API y marcado) — AC-035.1
- [x] 2.2 NebulaDrawer: lado izquierdo/derecho, cierre y capa — AC-035.1
- [x] 2.3 Crear `NebulaPopover.vue` — AC-035.2
- [x] 2.4 Crear `NebulaContextMenu.vue` (envuelve `openMenu`) — AC-035.3
- [x] 2.5 Densidad y 24 px de los tres (US-051) — AC-035.4
- [x] 2.6 Textos traducibles (US-052) — AC-035.4
- [x] 2.7 Iconos Lucide (US-060) — AC-035.4
- [ ] 2.8 Accesibilidad y contraste (US-055) — AC-035.4 — auditoria automatica hecha; revision con lector de pantalla pendiente
- [x] 2.9 Exportar los tres desde `index.ts` — AC-035.4
- [x] 2.10 Presupuesto de peso por punto de entrada (US-057) — AC-035.4
- [x] 2.11 Historias Histoire y matriz de capturas (US-054) — AC-035.4
- [x] 2.12 Checklist US-066 y registro de validacion — AC-035.4
- [x] 2.13 Gherkin `hito-013-us-035.feature` — AC-035.1, AC-035.2, AC-035.3, AC-035.4
- [ ] 2.14 Pruebas unitarias de los tres componentes — AC-035.1, AC-035.2, AC-035.3 — unitarias hechas; mutacion pendiente de CI
- [ ] 2.15 doc-check — AC-035.4 — docs actualizados; docs-rewrite --check no ejecutado

## Increment 3: US-036 NebulaBottomSheet, NebulaLightbox, NebulaHotkeysHelp
- [x] 3.1 Crear `NebulaBottomSheet.vue` — AC-036.1
- [x] 3.2 NebulaBottomSheet: cierre por arrastre y alternativa de teclado — AC-036.1
- [x] 3.3 Crear `NebulaLightbox.vue` con navegacion — AC-036.2
- [x] 3.4 NebulaLightbox: solo imagenes, `invalid-source` — AC-036.3
- [x] 3.5 Crear `NebulaHotkeysHelp.vue` — AC-036.4
- [x] 3.6 Densidad y 24 px (US-051) — AC-036.5
- [x] 3.7 Textos traducibles (US-052) — AC-036.5
- [x] 3.8 Cifras tabulares del contador de Lightbox (US-053) — AC-036.5
- [x] 3.9 Iconos Lucide (US-060) — AC-036.5
- [ ] 3.10 Accesibilidad y contraste (US-055) — AC-036.5 — auditoria automatica hecha; revision con lector de pantalla pendiente
- [x] 3.11 Exportar los tres desde `index.ts` — AC-036.5
- [x] 3.12 Presupuesto de peso por punto de entrada (US-057) — AC-036.5
- [x] 3.13 Historias Histoire y matriz de capturas (US-054) — AC-036.5
- [x] 3.14 Checklist US-066 y registro de validacion — AC-036.5
- [x] 3.15 Gherkin `hito-013-us-036.feature` — AC-036.1, AC-036.2, AC-036.3, AC-036.4, AC-036.5
- [ ] 3.16 Pruebas unitarias de los tres componentes — AC-036.1, AC-036.2, AC-036.3, AC-036.4 — unitarias hechas; mutacion pendiente de CI
- [ ] 3.17 doc-check — AC-036.5 — docs actualizados; docs-rewrite --check no ejecutado

## Increment 4: US-037 NebulaWindowManager
- [x] 4.1 Crear `NebulaWindowManager.vue` — AC-037.1
- [x] 4.2 Foco y orden entre ventanas — AC-037.1
- [x] 4.3 Arrastre con limites (`useDrag`) y teclado — AC-037.1
- [x] 4.4 Redimensionado con minimos y teclado — AC-037.1
- [x] 4.5 Pantalla completa en movil y emergente en contenedor pequeno — AC-037.2
- [x] 4.6 Densidad y 24 px (US-051) — AC-037.3
- [x] 4.7 Textos traducibles (US-052) — AC-037.3
- [x] 4.8 Iconos Lucide (US-060) — AC-037.3
- [ ] 4.9 Accesibilidad y contraste (US-055) — AC-037.3 — auditoria automatica hecha; revision con lector de pantalla pendiente
- [x] 4.10 Exportar desde `index.ts` y presupuesto de peso (US-057) — AC-037.3
- [x] 4.11 Historia Histoire y matriz de capturas (US-054) — AC-037.3
- [x] 4.12 Checklist US-066 y registro de validacion — AC-037.3
- [x] 4.13 Gherkin `hito-013-us-037.feature` — AC-037.1, AC-037.2, AC-037.3
- [ ] 4.14 Pruebas unitarias de NebulaWindowManager — AC-037.1, AC-037.2 — unitarias hechas; mutacion pendiente de CI
- [ ] 4.15 doc-check — AC-037.3 — docs actualizados; docs-rewrite --check no ejecutado

## Increment 5: US-038 NebulaTour
- [x] 5.1 Crear `NebulaTour.vue` — AC-038.1
- [x] 5.2 Resaltado del elemento y globo con NebulaPopover — AC-038.1
- [x] 5.3 Navegacion Anterior, Siguiente, Omitir, teclado y contador — AC-038.1
- [x] 5.4 Pantalla completa en movil y emergente en contenedor pequeno — AC-038.2
- [x] 5.5 Densidad y 24 px (US-051) — AC-038.3
- [x] 5.6 Textos traducibles (US-052) — AC-038.3
- [x] 5.7 Cifras tabulares del contador (US-053) — AC-038.3
- [x] 5.8 Iconos Lucide (US-060) — AC-038.3
- [ ] 5.9 Accesibilidad y contraste (US-055) — AC-038.3 — auditoria automatica hecha; revision con lector de pantalla pendiente
- [x] 5.10 Exportar desde `index.ts` y presupuesto de peso (US-057) — AC-038.3
- [x] 5.11 Historia Histoire y matriz de capturas (US-054) — AC-038.3
- [x] 5.12 Checklist US-066 y registro de validacion — AC-038.3
- [x] 5.13 Gherkin `hito-013-us-038.feature` — AC-038.1, AC-038.2, AC-038.3
- [ ] 5.14 Pruebas unitarias de NebulaTour — AC-038.1, AC-038.2 — unitarias hechas; mutacion pendiente de CI
- [ ] 5.15 doc-check — AC-038.3 — docs actualizados; docs-rewrite --check no ejecutado

## Increment 6 (ultimo): QA Increment con pruebas simultaneas
- [ ] 6.1 Ejecutar `bossdream-core:qa-increment` y `bossdream-core:qa-run` — todos los AC y HAB
- [ ] 6.2 Pruebas simultaneas dentro de cada ejecutor, con serializados justificados — todos los AC y HAB
- [ ] 6.3 Flujos multi-componente con `bossdream-core:flow-test-gen` — HAB-2, AC-035.3, AC-037.1, AC-038.1, AC-036.2
- [ ] 6.4 Reporte de Desarrollo con tabla paralelo / serial / motivo y estado del ADR 0026 — todos los AC y HAB
- [ ] 6.5 Cierre: casillas, commit sin push con `plans/` y `bossdream_projects/`, y `.active-plan` a hito-014-graficas — todos los AC y HAB
