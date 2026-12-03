# Tareas — HITO-016 Layout, impresión y documento

> Derivadas de plan.md. Una línea por paso.

## Increment 1 — US-047
- [ ] 1.1 Comprobar precondiciones de HITO-001, HITO-002 y HITO-003 (checklist, catálogo de sub-estados, happy-dom) — prerrequisito de AC-047.5
- [ ] 1.2 Crear NebulaDivider.vue con orientación y etiqueta opcional — AC-047.1
- [ ] 1.3 Crear NebulaStack.vue con dirección y gap indexado a --sp-N — AC-047.2
- [ ] 1.4 Crear NebulaGrid.vue con columnas, gap y minItemWidth — AC-047.2
- [ ] 1.5 Crear NebulaScrollArea.vue con sombras de desbordamiento y barra discreta — AC-047.3
- [ ] 1.6 Crear NebulaKbd.vue con teclas y nombres accesibles del diccionario — AC-047.4
- [ ] 1.7 Aplicar densidad cómoda/compacta a los cinco componentes — AC-047.5 (US-051)
- [ ] 1.8 Exportar los cinco componentes desde packages/ui/src/index.ts — AC-047.1 a AC-047.4
- [ ] 1.9 Accesibilidad: foco, teclado, contraste 4.5:1 y 3:1, axe y lector de pantalla — AC-047.5 (US-055)
- [ ] 1.10 Historias de Histoire con cada estado en claro y oscuro — AC-047.5 (US-054)
- [ ] 1.11 Matriz de capturas claro/oscuro × cómodo/compacto × movimiento reducido — AC-047.5 (US-054)
- [ ] 1.12 Medir presupuesto de peso por punto de entrada de los cinco — AC-047.5 (US-057)
- [ ] 1.13 Validar contra el checklist y registrar en docs/catalog/registro-validacion — AC-047.5 (US-066)
- [ ] 1.14 Verificación funcional con Playwright sobre Histoire, escenarios (a) a (d) — AC-047.1 a AC-047.4
- [ ] 1.15 Escenarios Gherkin hito-016-us-047.feature con @cubre — AC-047.1 a AC-047.5
- [ ] 1.16 Pruebas unitarias de los cinco componentes en happy-dom, 80 % y 60 % — AC-047.1 a AC-047.5
- [ ] 1.17 doc-check con docs-rewrite — AC-047.5

## Increment 2 — US-065
- [ ] 2.1 Redactar docs/adr/0022-pdfjs-dist-visor-de-documentos.md (status proposed) — AC-065.2
- [ ] 2.2 Instalar pdfjs-dist 6.5.438 y entrada múltiple en vite.config.ts — AC-065.2
- [ ] 2.3 Subruta ./document-viewer en package.json exports y tipos — AC-065.2
- [ ] 2.4 Crear NebulaPrintView.vue con print(), eventos y botón Imprimir — AC-065.1
- [ ] 2.5 Hoja de estilo @media print de NebulaPrintView y mitigación del overflow global — AC-065.1
- [ ] 2.6 Crear NebulaDocumentViewer.vue con navegación de páginas y carga diferida — AC-065.2
- [ ] 2.7 Crear src/document-viewer.ts y exportar solo NebulaPrintView desde la raíz — AC-065.2
- [ ] 2.8 Densidad y objetivo táctil de 24 px en los botones — AC-065.3 (US-051)
- [ ] 2.9 Accesibilidad del visor y de la vista de impresión — AC-065.3 (US-055)
- [ ] 2.10 Historias y matriz de capturas de ambos componentes — AC-065.3 (US-054)
- [ ] 2.11 Presupuesto de peso y comprobación de que la raíz no contiene pdfjs-dist — AC-065.3 (US-057)
- [ ] 2.12 Validar contra el checklist y registrar en docs/catalog/registro-validacion — AC-065.3 (US-066)
- [ ] 2.13 Verificación funcional con Playwright sobre Histoire, escenarios (a) a (d) — AC-065.1, AC-065.2
- [ ] 2.14 Escenarios Gherkin hito-016-us-065.feature con @cubre — AC-065.1 a AC-065.3
- [ ] 2.15 Pruebas unitarias de NebulaPrintView y NebulaDocumentViewer, 80 % y 60 % — AC-065.1 a AC-065.3
- [ ] 2.16 doc-check con docs-rewrite del punto de entrada y el ADR 0022 — AC-065.3

## Increment 3 — QA Increment con pruebas simultaneas
- [ ] 3.1 Ejecutar bossdream-core:qa-increment y bossdream-core:qa-run en modo costoso — AC-047.1 a AC-065.3
- [ ] 3.2 Pruebas simultaneas obligatorias dentro de cada ejecutor, con casos en serie justificados — AC-047.1 a AC-065.3
- [ ] 3.3 Tabla paralelo / serial / motivo con tiempos en el Reporte de Desarrollo — AC-047.1 a AC-065.3
- [ ] 3.4 Flujo multi-componente con bossdream-core:flow-test-gen — AC-065.1, AC-047.2
