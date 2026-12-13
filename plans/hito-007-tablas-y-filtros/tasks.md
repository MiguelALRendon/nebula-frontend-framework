# Tareas — HITO-007 Tablas y filtros

> Derivadas de plan.md: una linea por paso.

## Increment 0 — Comprobacion de prerrequisitos
- [x] 0.1 Comprobar HITO-001 y HITO-002 cerrados (bloquea todos los AC)
- [x] 0.2 Comprobar HITO-003 y HITO-004 cerrados y anotar el commit base de check:changed (base: ed0cc38) (bloquea todos los AC)
- [x] 0.3 Preguntas abiertas y nota en DEMO-NOTES.md

## Increment 1 — Tabla generica (US-015)
- [x] 1.1 Crear NebulaTable.vue con tipos TableColumn, props, slots y tabla semantica (AC-015.1)
- [x] 1.2 Orden con v-model:sort, aria-sort y orden local estable (AC-015.1)
- [x] 1.3 Seleccion multiple con casilla de cabecera tri-estado (AC-015.1)
- [x] 1.4 Acciones por fila por slot row-actions (AC-015.1)
- [x] 1.5 Encabezados y cabecera fija (AC-015.1)
- [x] 1.6 Totales en tfoot (AC-015.1)
- [x] 1.7 Filas expandibles con aria-expanded (AC-015.1)
- [x] 1.8 Cifras tabulares alineadas a la derecha (AC-015.3)
- [x] 1.9 Vista de tarjetas en movil con useMedia(BP.mobile) (AC-015.2)
- [x] 1.10 Densidad y objetivo tactil de 24 px, US-051 (AC-015.4)
- [x] 1.11 Textos del diccionario inyectable, US-052 (AC-015.4)
- [x] 1.12 Iconos del registro, US-060 (AC-015.4)
- [x] 1.13 Accesibilidad WCAG 2.2 AA y contraste, US-055 (AC-015.4)
- [x] 1.14 Historias de Histoire y matriz de capturas, US-054 (AC-015.4)
- [x] 1.15 Presupuesto de peso por punto de entrada, US-057 (AC-015.4)
- [x] 1.16 Exportar NebulaTable y tipos en index.ts (AC-015.4)
- [x] 1.17 Checklist US-066 y registro de validacion (AC-015.4)
- [x] 1.18 Gherkin y steps de US-015 (AC-015.1 a AC-015.3)
- [x] 1.19 Pruebas unitarias de NebulaTable con cobertura 80 % (AC-015.1 a AC-015.4)
- [ ] 1.20 Mutacion 60 % sobre NebulaTable.vue (AC-015.1 a AC-015.4) — pendiente de CI
- [x] 1.21 Verificacion funcional en navegador sobre la historia (AC-015.1, AC-015.2)
- [x] 1.22 doc-check con docs-rewrite

## Increment 2 — Paginacion y barra de herramientas (US-016)
- [x] 2.1 Crear NebulaPagination.vue con paginas y navegacion (AC-016.1)
- [x] 2.2 Tamaño de pagina 5, 8 o 12 (AC-016.1)
- [x] 2.3 Salto directo a una pagina (AC-016.1)
- [x] 2.4 Regla de visibilidad CL-19 (total menor que 5) y registro para revision (AC-016.2)
- [x] 2.5 Crear NebulaTableToolbar.vue con busqueda y filtros rapidos (AC-016.3)
- [x] 2.6 Acciones masivas segun seleccion (AC-016.3)
- [x] 2.7 Selector de densidad con NSegmented (AC-016.3)
- [x] 2.8 Densidad y objetivo tactil, US-051 (AC-016.4)
- [x] 2.9 Textos del diccionario, US-052 (AC-016.4)
- [x] 2.10 Cifras tabulares y formato regional, US-053 y US-070 (AC-016.4)
- [x] 2.11 Iconos y accesibilidad, US-060 y US-055 (AC-016.4)
- [x] 2.12 Historias y matriz de capturas, US-054 (AC-016.4)
- [x] 2.13 Presupuesto de peso, US-057 (AC-016.4)
- [x] 2.14 Exportar NebulaPagination y NebulaTableToolbar en index.ts (AC-016.4)
- [x] 2.15 Checklist US-066 y registros de validacion (AC-016.4)
- [x] 2.16 Gherkin y steps de US-016 (AC-016.1 a AC-016.3)
- [ ] 2.17 Pruebas unitarias y mutacion de ambos componentes (AC-016.1 a AC-016.4) — unitarias hechas; mutacion pendiente de CI
- [x] 2.18 Verificacion funcional en navegador sobre las historias (AC-016.1 a AC-016.3)
- [x] 2.19 doc-check con docs-rewrite — docs actualizados a mano, sin la skill

## Increment 3 — Selector de columnas y chips de filtro (US-017)
- [x] 3.1 Crear NebulaColumnChooser.vue con lista de columnas (AC-017.1)
- [x] 3.2 Mostrar y ocultar columnas sin mutar la entrada (AC-017.1)
- [x] 3.3 Reordenar con botones subir y bajar (AC-017.1)
- [x] 3.4 Eventos update:columns, change y reset sin persistencia propia (AC-017.2)
- [x] 3.5 Crear NebulaFilterChips.vue con chips removibles (AC-017.3)
- [x] 3.6 Densidad y objetivo tactil, US-051 (AC-017.4)
- [x] 3.7 Textos del diccionario, US-052 (AC-017.4)
- [x] 3.8 Iconos y accesibilidad, US-060 y US-055 (AC-017.4)
- [x] 3.9 Historias y matriz de capturas, US-054 (AC-017.4)
- [x] 3.10 Presupuesto de peso, US-057 (AC-017.4)
- [x] 3.11 Exportar NebulaColumnChooser y NebulaFilterChips en index.ts (AC-017.4)
- [x] 3.12 Checklist US-066 y registros de validacion (AC-017.4)
- [x] 3.13 Gherkin y steps de US-017 (AC-017.1 a AC-017.3)
- [ ] 3.14 Pruebas unitarias y mutacion de ambos componentes (AC-017.1 a AC-017.4) — unitarias hechas; mutacion pendiente de CI
- [x] 3.15 Verificacion funcional en navegador sobre las historias (AC-017.1 a AC-017.3)
- [x] 3.16 doc-check con docs-rewrite — docs actualizados a mano, sin la skill

## Increment 4 — Constructor de consultas (US-018)
- [x] 4.1 Crear NebulaQueryBuilder.vue con tipos y arbol de consulta (AC-018.1)
- [x] 4.2 Condiciones con campo, operador y valor segun tipo (AC-018.1)
- [x] 4.3 Grupos Y/O anidados hasta maxDepth (AC-018.1)
- [x] 4.4 Panel propio: pantalla completa en movil y ventana emergente en contenedor pequeño (AC-018.2)
- [x] 4.5 Densidad y objetivo tactil, US-051 (AC-018.3)
- [x] 4.6 Textos del diccionario, US-052 (AC-018.3)
- [x] 4.7 Formato regional, US-070 (AC-018.3)
- [x] 4.8 Iconos y accesibilidad, US-060 y US-055 (AC-018.3)
- [x] 4.9 Historias y matriz de capturas, US-054 (AC-018.3)
- [x] 4.10 Presupuesto de peso, US-057 (AC-018.3)
- [x] 4.11 Exportar NebulaQueryBuilder y tipos en index.ts (AC-018.3)
- [x] 4.12 Checklist US-066 y registro de validacion (AC-018.3)
- [x] 4.13 Gherkin y steps de US-018 (AC-018.1, AC-018.2)
- [ ] 4.14 Pruebas unitarias y mutacion de NebulaQueryBuilder (AC-018.1 a AC-018.3) — unitarias hechas; mutacion pendiente de CI
- [x] 4.15 Verificacion funcional en navegador sobre la historia (AC-018.1, AC-018.2)
- [x] 4.16 doc-check con docs-rewrite — docs actualizados a mano, sin la skill

## Increment 5 — QA Increment con pruebas simultaneas
- [ ] 5.1 Ejecutar bossdream-core:qa-increment y bossdream-core:qa-run en modo costoso (todos los AC)
- [ ] 5.2 Flujos multi-componente con bossdream-core:flow-test-gen (todos los AC)
- [ ] 5.3 Pruebas simultaneas dentro de cada ejecutor, con serializados justificados (criterio de pruebas del hito)
- [ ] 5.4 Tabla paralelo / serial / motivo con tiempos en el Reporte de Desarrollo (criterio de pruebas del hito)
- [ ] 5.5 Cierre: gates en verde, casillas marcadas, commit con plans/ y bossdream_projects/ sin push y .active-plan a hito-008 (todos los AC)
