# Tareas — HITO-018 Componentes complejos II

> Derivadas de plan.md. Una linea por paso.

## Increment 1 — US-063
- [x] 1.1 Comprobar precondiciones de HITO-001, 002, 003, 004, 006, 007 y 016 (NebulaTable, checklist, contratos) y detener si faltan (AC-063.4) — precondiciones verificadas (NebulaTable, NebulaNumberInput, lib-entries, entries.test, perf, check:changed); base aa94c55
- [x] 1.2 Crear packages/ui/src/components/NebulaVirtualTable.vue con su API de props, eventos y slots (AC-063.1) — `NebulaVirtualTable.vue` con markup propio; `rowHeight?` opcional
- [x] 1.3 Calcular la ventana de filas virtualizada de NebulaVirtualTable para 10 000 filas (AC-063.1) — ventana en `utils/virtualWindow.ts`; 10 000 y 100 000 filas con DOM acotado; 59.6 fps en Chromium
- [x] 1.4 Agregar roles ARIA de rejilla y navegacion por teclado a NebulaVirtualTable (AC-063.1, AC-063.4) — `role="grid"`, `aria-rowcount`, `aria-rowindex`, teclado APG con una parada de tabulación (`utils/gridNav.ts`)
- [x] 1.5 Crear packages/ui/src/utils/pivot.ts con la funcion pura buildPivot y sus totales (AC-063.2) — `utils/pivot.ts` (`buildPivot`)
- [x] 1.6 Crear packages/ui/src/components/NebulaPivotTable.vue componiendo NebulaTable con recalculo por props (AC-063.2) — `NebulaPivotTable.vue` compone `NebulaTable`; los totales se pasan por la prop `totals` de `NebulaTable`
- [x] 1.7 Crear packages/ui/src/components/NebulaEditableLineGrid.vue con v-model, columnas, total y agregar renglon (AC-063.3) — `NebulaEditableLineGrid.vue` con `v-model`, columnas, total y agregar renglón; lógica en `utils/lineGrid.ts`
- [x] 1.8 Validacion por celda, errores visibles y navegacion por teclado en NebulaEditableLineGrid (AC-063.3) — validación por celda, mensajes visibles, `aria-invalid` y teclado en dos modos
- [x] 1.9 Densidad comoda y compacta y objetivo tactil de 24 px en las tres tablas (AC-063.4, US-051) — densidad y objetivos de 24 px medidos en `*.density.spec.ts`
- [x] 1.10 Textos del diccionario inyectable en es y en para las tres tablas (AC-063.4, US-052) — claves `nebula.virtualtable.*`, `nebula.pivottable.*` y `nebula.editablelinegrid.*` en es y en
- [x] 1.11 Cifras tabulares a la derecha, negativos con signo y totales en las tres tablas (AC-063.4, US-053) — `.n-num` en celdas y totales; negativos con signo
- [x] 1.12 Iconos Lucide con etiqueta accesible en las tres tablas (AC-063.4, US-060) — iconos del registro Lucide con etiqueta accesible
- [x] 1.13 Formato regional de fechas, importes y cantidades en las tres tablas (AC-063.4, US-070) — `formatNumber`, `formatMoney` y `region?`
- [ ] 1.14 Accesibilidad WCAG 2.2 AA: foco, contraste 4.5:1 y 3:1, axe y lector de pantalla en las tres tablas (AC-063.4, US-055) — axe, contraste, foco y movimiento reducido hechos (`*.a11y.spec.ts` y `*.browsers.spec.ts` solo en Chromium); la revisión con lector de pantalla queda a cargo del usuario
- [x] 1.15 Exportar las tres tablas desde index.ts y agregar sus entradas en lib-entries.ts, package.json y perf-entries.json (AC-063.4) — exports en `index.ts`, `src/entries/nebula-*.ts`, `lib-entries.ts`, `package.json` y `perf-entries.json`; `tests/entries.test.ts` en verde
- [x] 1.16 Medir el presupuesto de peso gzip por punto de entrada de las tres tablas (AC-063.4, US-057) — JS 28.69, 35.49 y 36.99 kB y CSS 0.8, 3.49 y 3.19 kB gzip (`npm run perf`)
- [x] 1.17 Historias Histoire y matriz de capturas claro/oscuro, comodo/compacto y movimiento reducido (AC-063.4, US-054) — historias y specs `@visual` de la matriz de 8; referencias pendientes de CI
- [x] 1.18 Registrar el checklist US-066 de las tres tablas en docs/catalog/registro-validacion (AC-063.4) — registros `NebulaVirtualTable.md`, `NebulaPivotTable.md` y `NebulaEditableLineGrid.md` (CL-15 no cumple por la mutación de CI)
- [x] 1.19 Escribir tests/features/hito-018-us-063.feature con escenarios adversariales primero y @cubre (AC-063.1, AC-063.2, AC-063.3) — `hito-018-us-063.feature` con 18 escenarios y un solo `@happy`
- [x] 1.20 Escribir las pruebas unitarias de las tres tablas y de pivot.ts en happy-dom (AC-063.1, AC-063.2, AC-063.3, AC-063.4) — cobertura de las tres tablas y de `pivot.ts`, `lineGrid.ts`, `gridNav.ts` y `virtualWindow.ts` sobre 95 % en líneas (`check:changed`)
- [ ] 1.21 Escribir los steps cucumber de US-063 y correr la mutacion con Stryker (AC-063.1, AC-063.2, AC-063.3) — steps `hito-018-us-063.steps.ts` hechos y en verde; la mutación con Stryker no se corrió (solo en CI)
- [x] 1.22 Actualizar docs/catalog/ui-components.md con las tres tablas (AC-063.4) — `docs/catalog/ui-components.md` con las tres tablas

## Increment 2 — US-064
- [x] 2.1 Comprobar precondiciones de capas, atajos, nodos de navegacion, entradas de HITO-016 y checklist (AC-064.3) — precondiciones verificadas (capas, atajos, `NavGroup`, entradas de HITO-016, ADR 0026); base aa94c55
- [x] 2.2 Crear packages/ui/src/components/NebulaWidgetBoard.vue con v-model, editing, rejilla y slots (AC-064.1) — `NebulaWidgetBoard.vue` con `v-model`, `v-model:editing`, `columns`, slots `widget-<id>`, `commit` y `cancel`
- [x] 2.3 Implementar el modo de edicion explicito y bloquear el arrastre fuera de el (AC-064.1) — botón «Editar disposición»; fuera de edición sin agarre ni controles y el puntero no cambia `modelValue`
- [x] 2.4 Crear utils/gridLayout.ts y arrastrar y redimensionar con ajuste a rejilla (AC-064.1) — `utils/gridLayout.ts` (`snapToGrid`, `moveWidget`, `resizeWidget`, `reorderWidget`) y arrastre con listeners en `window` solo durante el gesto
- [x] 2.5 Confirmar o cancelar la disposicion con un solo gesto y restaurar la copia al cancelar (AC-064.1) — copia al entrar en edición; cancelar restaura y emite `cancel`, guardar emite `commit`
- [x] 2.6 Alternativa al arrastre por teclado y por botones de un solo puntero, con anuncio aria-live (AC-064.1, AC-064.3) — flechas, Mayús + flechas, Intro, Escape, botones de un solo puntero y región `aria-live`
- [x] 2.7 Verificar que el tablero solo registra listeners de puntero en window durante el arrastre y no altera la carcasa (AC-064.1) — prueba con espías: ningún listener en `window` o `document` al montar ni al entrar en edición
- [x] 2.8 Crear packages/ui/src/components/NebulaCommandPalette.vue con modules, actions y hotkey (AC-064.2) — `NebulaCommandPalette.vue` con `v-model:open`, `modules`, `actions`, `hotkey`, `maxResults` y `select`
- [x] 2.9 Crear utils/commandSearch.ts que solo busca en modulos y acciones y nunca en registros (AC-064.2) — `utils/commandSearch.ts` solo sobre módulos y acciones; `utils/hotkeyMatch.ts` para el atajo
- [x] 2.10 Superficie de vidrio, atajo, escala desde lastPointer, cierre y retorno de foco en la paleta (AC-064.2) — `.glass`, capa con `useOverlay`, escala desde `lastPointer`, atajo registrado con `registerHotkey` y retirado al desmontar
- [x] 2.11 Teclado completo y anuncios en la paleta con combobox y listbox (AC-064.2, AC-064.3) — combobox y listbox con `aria-activedescendant`, foco atrapado y `aria-live` con el número de resultados
- [x] 2.12 Densidad comoda y compacta y objetivo tactil de 24 px en tablero y paleta (AC-064.3, US-051) — densidad y objetivos de 24 px medidos en `*.density.spec.ts`
- [x] 2.13 Textos del diccionario inyectable en es y en para tablero y paleta (AC-064.3, US-052) — claves `nebula.widgetboard.*` y `nebula.commandpalette.*` en es y en
- [x] 2.14 Iconos Lucide con etiqueta accesible en tablero y paleta (AC-064.3, US-060) — iconos del registro Lucide; los botones de solo icono llevan `aria-label`
- [ ] 2.15 Accesibilidad WCAG 2.2 AA: foco, movimiento reducido, contraste, axe y lector de pantalla (AC-064.3, US-055) — axe, contraste, foco y movimiento reducido hechos (solo Chromium); la revisión con lector de pantalla queda a cargo del usuario
- [x] 2.16 Exportar tablero y paleta desde index.ts y agregar sus entradas en lib-entries.ts, package.json y perf-entries.json (AC-064.3) — exports en `index.ts`, `src/entries/nebula-widget-board.ts` y `nebula-command-palette.ts`, `lib-entries.ts`, `package.json` y `perf-entries.json`; `tests/entries.test.ts` en verde
- [x] 2.17 Medir el presupuesto de peso gzip por punto de entrada de tablero y paleta (AC-064.3, US-057) — JS 30.36 y 32.73 kB y CSS 1.92 y 1.95 kB gzip (`npm run perf`)
- [x] 2.18 Historias Histoire y matriz de capturas de tablero y paleta (AC-064.3, US-054) — historias y specs `@visual` de la matriz de 8; referencias pendientes de CI
- [x] 2.19 Registrar el checklist US-066 de tablero y paleta en docs/catalog/registro-validacion (AC-064.3) — registros `NebulaWidgetBoard.md` y `NebulaCommandPalette.md` (CL-15 no cumple por la mutación de CI)
- [x] 2.20 Escribir tests/features/hito-018-us-064.feature con escenarios adversariales primero y @cubre (AC-064.1, AC-064.2) — `hito-018-us-064.feature` con 10 escenarios y un solo `@happy`
- [x] 2.21 Escribir las pruebas unitarias de tablero, paleta, gridLayout y commandSearch en happy-dom (AC-064.1, AC-064.2, AC-064.3) — tests de tablero, paleta, `gridLayout`, `commandSearch` y `hotkeyMatch`; cobertura sobre 94 % en ramas y 99 % en líneas (`check:changed`)
- [ ] 2.22 Escribir los steps cucumber de US-064 y correr la mutacion con Stryker (AC-064.1, AC-064.2) — steps `hito-018-us-064.steps.ts` hechos y en verde; la mutación con Stryker no se corrió (solo en CI)
- [x] 2.23 Actualizar docs/catalog/ui-components.md con tablero y paleta (AC-064.3) — `docs/catalog/ui-components.md` con tablero y paleta

## Increment 3 — QA Increment
- [ ] 3.1 Ejecutar bossdream-core:qa-increment y bossdream-core:qa-run en modo costoso (AC-063.1 a AC-064.3)
- [ ] 3.2 Generar las Pruebas de Flujo con bossdream-core:flow-test-gen para tablero, rejilla de renglones y paleta (AC-063.3, AC-064.1, AC-064.2)
- [ ] 3.3 Ejecutar en simultaneo dentro de cada ejecutor todas las pruebas paralelizables (AC-063.1 a AC-064.3)
- [ ] 3.4 Declarar los casos serializados con motivo escrito (lastPointer, atajos, referencias de captura, peso y fps) (AC-064.2)
- [ ] 3.5 Incluir la tabla paralelo / serial / motivo con tiempos en el Reporte de Desarrollo (AC-063.1 a AC-064.3)
- [ ] 3.6 Cierre: marcar casillas, commit con plans/ y bossdream_projects/ sin push y apuntar .claude/.active-plan a hito-019-actualizacion-26-existentes (AC-063.1 a AC-064.3)
