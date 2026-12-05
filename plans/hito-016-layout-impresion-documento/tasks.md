# Tareas — HITO-016 Layout, impresión y documento

> Derivadas de plan.md. Una línea por paso.

## Increment 1 — US-047
- [ ] 1.1 Comprobar precondiciones de HITO-001, HITO-002 y HITO-003 — prerrequisito de AC-047.5
- [ ] 1.2 Crear NebulaDivider.vue con orientación y etiqueta opcional — AC-047.1
- [ ] 1.3 Crear NebulaStack.vue con dirección y gap indexado a --sp-N — AC-047.2
- [ ] 1.4 Crear NebulaGrid.vue con columnas, gap y minItemWidth — AC-047.2
- [ ] 1.5 Crear NebulaScrollArea.vue con sombras de desbordamiento y barra discreta — AC-047.3
- [ ] 1.6 Crear NebulaKbd.vue con teclas y nombres accesibles del diccionario — AC-047.4
- [ ] 1.7 Densidad cómoda/compacta y medición en navegador — AC-047.5 (US-051)
- [ ] 1.8 Exportar los cinco componentes desde packages/ui/src/index.ts — AC-047.1 a AC-047.4
- [ ] 1.9 Accesibilidad: specs @a11y y revisión con lector de pantalla — AC-047.5 (US-055)
- [ ] 1.10 Historias de Histoire de los cinco — AC-047.5 (US-054)
- [ ] 1.11 Specs @visual con la matriz de 8 combinaciones — AC-047.5 (US-054)
- [ ] 1.12 perf-entries.json y npm run perf de los cinco — AC-047.5 (US-057)
- [ ] 1.13 Validar contra el checklist y registrar — AC-047.5 (US-066)
- [ ] 1.14 Verificación funcional hito016-us047 sobre __sandbox.html — AC-047.1 a AC-047.4
- [ ] 1.15 Gherkin hito-016-us-047.feature (language es, un @happy) — AC-047.1 a AC-047.5
- [ ] 1.16 Pruebas unitarias, stryker y check:changed — AC-047.1 a AC-047.5
- [ ] 1.17 doc-check con docs-rewrite — AC-047.5

## Increment 2 — US-065
- [ ] 2.1 Mecanismo genérico de entradas múltiples (lib-entries.ts, externals derivados, entries.test) — AC-065.2
- [ ] 2.2 Redactar ADR 0022 de pdfjs-dist (puerta de aceptación) — AC-065.2
- [ ] 2.3 Instalar pdfjs-dist 6.5.438 exacto — AC-065.2
- [ ] 2.4 Crear NebulaPrintView.vue con print(), limpieza y botón Imprimir — AC-065.1
- [ ] 2.5 Hoja de estilo @media print sin recorte de ancestros — AC-065.1
- [ ] 2.6 Crear pdfViewerConfig.ts y NebulaDocumentViewer.vue — AC-065.2
- [ ] 2.7 Registrar la entrada document-viewer y exportar solo NebulaPrintView desde la raíz — AC-065.2
- [ ] 2.8 Densidad y objetivo táctil de 24 px — AC-065.3 (US-051)
- [ ] 2.9 Accesibilidad del visor (alternativa textual) y de la vista de impresión — AC-065.3 (US-055)
- [ ] 2.10 Historias, muestra.pdf y matriz de capturas — AC-065.3 (US-054)
- [ ] 2.11 Presupuesto de peso y pdfjs-dist solo diferido — AC-065.3 (US-057)
- [ ] 2.12 Validar contra el checklist y registrar — AC-065.3 (US-066)
- [ ] 2.13 Verificación funcional hito016-us065 sobre __sandbox.html — AC-065.1, AC-065.2
- [ ] 2.14 Gherkin hito-016-us-065.feature (language es, un @happy) — AC-065.1 a AC-065.3
- [ ] 2.15 Pruebas unitarias, stryker y check:changed — AC-065.1 a AC-065.3
- [ ] 2.16 doc-check: subruta, contrato de entradas, ADR 0022, TD-25 — AC-065.3

## Increment 3 — QA Increment con pruebas simultaneas
- [ ] 3.1 Ejecutar bossdream-core:qa-increment y bossdream-core:qa-run en modo costoso — AC-047.1 a AC-065.3
- [ ] 3.2 Pruebas simultaneas obligatorias dentro de cada ejecutor, con casos en serie justificados — AC-047.1 a AC-065.3
- [ ] 3.3 Tabla paralelo / serial / motivo con tiempos en el Reporte de Desarrollo — AC-047.1 a AC-065.3
- [ ] 3.4 Flujo multi-componente con bossdream-core:flow-test-gen — AC-065.1, AC-047.2
- [ ] 3.5 Cierre: casillas, commit con plans/ y bossdream_projects/ sin push y .active-plan a hito-017-componentes-complejos-1 — AC-047.1 a AC-065.3
