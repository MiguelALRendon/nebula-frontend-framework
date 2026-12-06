# Tareas — HITO-004 Entrada y selección I

> **HITO INCOMPLETO: falta el QA final (ultimo increment).** Decision del usuario del 2026-12-05: el subagente `bossdream-qa-planner` fue cortado por las salvaguardas de la API. SOLID y smoker pasan una vez por hito.

> Derivadas de plan.md: una linea por paso (x.y) con su AC. Los pasos 1.6 a 1.17 (y sus equivalentes en cada increment) cubren el AC de requisitos comunes de la US (AC-001.3, AC-002.3, AC-003.4, AC-004.4, AC-005.3, AC-006.5).

## Increment 0: Prerrequisitos (sin AC; bloquea el resto)

- [x] 0.1 Comprobar HITO-001 y HITO-002 cerrados y checklist aprobado — AC-066.2, dependencia
- [x] 0.2 Comprobar HITO-003 cerrado (happy-dom, Playwright, axe, Stryker en components, presupuesto) — dependencia
- [x] 0.3 Presentar las preguntas abiertas de design.md (sin respuesta se aplica la recomendacion) — supuestos
- [x] 0.4 Confirmar rama feature/sistema-diseno-nebula — decision de rama
- [x] 0.5 Comprobar el cargador de .vue para cucumber que crea HITO-002 (tests/support/vue-sfc.cjs) — dependencia de los AC con Gherkin

## Increment 1: US-001 Elección única y grupos de casillas

- [x] 1.1 Crear NebulaRadio.vue — AC-001.1
- [x] 1.2 Crear NebulaRadioGroup.vue con teclado de grupo — AC-001.1
- [x] 1.3 Estilo elegida = hundida de NebulaRadio — AC-001.1
- [x] 1.4 Crear NebulaCheckboxGroup.vue componiendo NCheckbox — AC-001.2
- [x] 1.5 Seleccionar todos e indeterminado — AC-001.2
- [x] 1.6 Densidad y 24 px (C1) — AC-001.3 (US-051)
- [x] 1.7 Textos del diccionario (C2) — AC-001.3 (US-052)
- [x] 1.8 Cifras tabulares del contador (C3) — AC-001.3 (US-053)
- [x] 1.9 Iconos (C7) — AC-001.3 (US-060)
- [x] 1.10 Accesibilidad (C5) — AC-001.3 (US-055)
- [x] 1.11 Exportar y presupuesto de peso (C6) — AC-001.3 (US-057)
- [x] 1.12 Catalogo, capturas y navegadores (C4) — AC-001.3 (US-054, AC-051.3)
- [x] 1.13 Pruebas unitarias — AC-001.1, AC-001.2, AC-001.3
- [x] 1.14 Gherkin — AC-001.1, AC-001.2, AC-001.3
- [x] 1.15 Checklist US-066 y registro — AC-001.3
- [x] 1.16 Mutacion >= 60 % — AC-001.3
- [x] 1.17 doc-check — AC-001.3

## Increment 2: US-002 Controles deslizantes

- [x] 2.1 Crear NebulaSlider.vue — AC-002.1
- [x] 2.2 Riel hundido y perilla elevada — AC-002.1
- [x] 2.3 Teclado y marcas — AC-002.1
- [x] 2.4 Crear NebulaRangeSlider.vue — AC-002.2
- [x] 2.5 Densidad y 24 px (C1) — AC-002.3 (US-051)
- [x] 2.6 Textos (C2) — AC-002.3 (US-052)
- [x] 2.7 Cifras tabulares y formato regional (C3, C8) — AC-002.3 (US-053, US-070)
- [x] 2.8 Accesibilidad (C5) — AC-002.3 (US-055)
- [x] 2.9 Exportar y presupuesto (C6) — AC-002.3 (US-057)
- [x] 2.10 Catalogo, capturas y navegadores (C4) — AC-002.3 (US-054, AC-051.3)
- [x] 2.11 Pruebas unitarias — AC-002.1, AC-002.2, AC-002.3
- [x] 2.12 Gherkin — AC-002.1, AC-002.2, AC-002.3
- [x] 2.13 Checklist US-066 y registro — AC-002.3
- [x] 2.14 Mutacion >= 60 % — AC-002.3
- [x] 2.15 doc-check — AC-002.3

## Increment 3: US-003 Entradas numéricas, de importe y de porcentaje

- [x] 3.1 Composable useNumericField.ts — AC-003.1, AC-003.2, AC-003.3
- [x] 3.2 Crear NebulaNumberInput.vue con botones + y − — AC-003.1
- [x] 3.3 Validaciones y pegado de NebulaNumberInput — AC-003.1
- [x] 3.4 Crear NebulaCurrencyInput.vue — AC-003.2
- [x] 3.5 Crear NebulaPercentInput.vue — AC-003.3
- [x] 3.6 Densidad y 24 px (C1) — AC-003.4 (US-051)
- [x] 3.7 Textos (C2) — AC-003.4 (US-052)
- [x] 3.8 Cifras tabulares y formato regional (C3, C8) — AC-003.4 (US-053, US-070)
- [x] 3.9 Iconos plus y minus (C7) — AC-003.4 (US-060)
- [x] 3.10 Accesibilidad (C5) — AC-003.4 (US-055)
- [x] 3.11 Exportar y presupuesto (C6) — AC-003.4 (US-057)
- [x] 3.12 Catalogo, capturas y navegadores (C4) — AC-003.4 (US-054, AC-051.3)
- [x] 3.13 Pruebas unitarias — AC-003.1, AC-003.2, AC-003.3, AC-003.4
- [x] 3.14 Gherkin — AC-003.1, AC-003.2, AC-003.3, AC-003.4
- [x] 3.15 Checklist US-066 y registros — AC-003.4
- [x] 3.16 Mutacion >= 60 % — AC-003.4
- [x] 3.17 doc-check — AC-003.4

## Increment 4: US-004 Entradas con máscara y de contraseña

- [x] 4.1 Motor de mascara mask.ts — AC-004.1
- [x] 4.2 Crear NebulaMaskedInput.vue — AC-004.1
- [x] 4.3 Preajustes phone, rfc, clabe y folio con validacion — AC-004.1
- [x] 4.4 Formato regional de la mascara (Mexico, EE. UU., Canada, configuracion) — AC-004.2
- [x] 4.5 passwordStrength.ts — AC-004.3
- [x] 4.6 Crear NebulaPasswordInput.vue con mostrar/ocultar e indicador — AC-004.3
- [x] 4.7 Densidad y 24 px (C1) — AC-004.4 (US-051)
- [x] 4.8 Textos (C2) — AC-004.4 (US-052)
- [x] 4.9 Iconos, incluido ojo tachado (C7) — AC-004.4 (US-060)
- [x] 4.10 Cuatro tonos del indicador con icono y texto — AC-004.4 (US-053)
- [x] 4.11 Accesibilidad (C5) — AC-004.4 (US-055)
- [x] 4.12 Exportar y presupuesto (C6) — AC-004.4 (US-057)
- [x] 4.13 Catalogo, capturas y navegadores (C4) — AC-004.4 (US-054, AC-051.3)
- [x] 4.14 Pruebas unitarias — AC-004.1, AC-004.2, AC-004.3, AC-004.4
- [x] 4.15 Gherkin — AC-004.1, AC-004.2, AC-004.3, AC-004.4
- [x] 4.16 Checklist US-066 y registros — AC-004.4
- [x] 4.17 Mutacion >= 60 % — AC-004.4
- [x] 4.18 doc-check — AC-004.4

## Increment 5: US-005 Búsqueda y área de texto

- [x] 5.1 Crear NebulaSearchInput.vue con retardo — AC-005.1
- [x] 5.2 Boton para limpiar — AC-005.1
- [x] 5.3 Atajo de teclado — AC-005.1
- [x] 5.4 Crear NebulaTextarea.vue con contador y limite — AC-005.2
- [x] 5.5 Autoajuste de altura — AC-005.2
- [x] 5.6 Densidad y 24 px (C1) — AC-005.3 (US-051)
- [x] 5.7 Textos (C2) — AC-005.3 (US-052)
- [x] 5.8 Cifras tabulares del contador (C3) — AC-005.3 (US-053)
- [x] 5.9 Iconos (C7) — AC-005.3 (US-060)
- [x] 5.10 Accesibilidad (C5) — AC-005.3 (US-055)
- [x] 5.11 Exportar y presupuesto (C6) — AC-005.3 (US-057)
- [x] 5.12 Catalogo, capturas y navegadores (C4) — AC-005.3 (US-054, AC-051.3)
- [x] 5.13 Pruebas unitarias — AC-005.1, AC-005.2, AC-005.3
- [x] 5.14 Gherkin — AC-005.1, AC-005.2, AC-005.3
- [x] 5.15 Checklist US-066 y registros — AC-005.3
- [x] 5.16 Mutacion >= 60 % — AC-005.3
- [x] 5.17 doc-check — AC-005.3

## Increment 6: US-006 Selectores de fecha, hora y periodo

- [x] 6.1 Utilidades calendar.ts — AC-006.2, AC-006.3
- [x] 6.2 CalendarGrid.vue interno — AC-006.2, AC-006.3
- [x] 6.3 Crear NebulaTimePicker.vue — AC-006.1
- [x] 6.4 Crear NebulaDateTimePicker.vue y TimeColumns.vue — AC-006.2
- [x] 6.5 Crear NebulaDateRangePicker.vue con atajos — AC-006.3
- [x] 6.6 Crear NebulaMonthPicker.vue — AC-006.4
- [x] 6.7 Densidad y 24 px (C1) — AC-006.5 (US-051)
- [x] 6.8 Textos y formato regional (C2, C8) — AC-006.5 (US-052, US-070)
- [x] 6.9 Cifras tabulares (C3) — AC-006.5 (US-053)
- [x] 6.10 Iconos (C7) — AC-006.5 (US-060)
- [x] 6.11 Capa provisional compartida pickerLayer.ts y token --z-popover (antes de 6.3) — AC-006.5 (US-055)
- [x] 6.12 Accesibilidad (C5) — AC-006.5 (US-055)
- [x] 6.13 Exportar y presupuesto (C6) — AC-006.5 (US-057)
- [x] 6.14 Catalogo, capturas, navegadores y movil (C4) — AC-006.5 (US-054, AC-051.3)
- [x] 6.15 Pruebas unitarias — AC-006.1, AC-006.2, AC-006.3, AC-006.4, AC-006.5
- [x] 6.16 Gherkin — AC-006.1, AC-006.2, AC-006.3, AC-006.4, AC-006.5
- [x] 6.17 Checklist US-066 y registros — AC-006.5
- [x] 6.18 Mutacion >= 60 % — AC-006.5
- [x] 6.19 doc-check — AC-006.5

## Increment 7 (ultimo): QA Increment con pruebas simultaneas

- [ ] 7.1 Ejecutar bossdream-core:qa-increment (inventario, QA Manager, qa-run costoso, Test Critic) — todos los AC
- [ ] 7.2 Flujos multi-componente con bossdream-core:flow-test-gen — AC-004.2, AC-003.2, AC-003.3, AC-006.3, AC-005.1
- [ ] 7.3 Pruebas simultaneas obligatorias y serializados con motivo — todos los AC
- [ ] 7.4 Tabla paralelo / serial / motivo con tiempos en el Reporte de Desarrollo — directiva del usuario
- [ ] 7.5 Verificar los 16 registros, marcar casillas, commit sin push (con plans/ y bossdream_projects/) y .active-plan a hito-005-entrada-y-seleccion-2 — AC-001.3, AC-002.3, AC-003.4, AC-004.4, AC-005.3, AC-006.5
