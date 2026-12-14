# Tareas — HITO-012 Retroalimentación y estado

> Derivadas de plan.md: una linea por paso, con el AC que cubre.

## Increment 1 — Alerta, banner y resultado (US-030)
- [x] 1.1 Crear utils/tones.ts con los cuatro tonos (AC-030.1)
- [x] 1.2 Crear NebulaAlert.vue y exportarlo (AC-030.1)
- [x] 1.3 Crear NebulaBanner.vue y exportarlo (AC-030.2)
- [x] 1.4 Crear NebulaResult.vue (reutiliza el icono wifi-off) y exportarlo (AC-030.3)
- [x] 1.5 Densidad y objetivo tactil de 24 px en Alert, Banner y Result (AC-030.4, US-051)
- [x] 1.6 Textos es/en del diccionario (AC-030.4, US-052)
- [x] 1.7 Cifras tabulares y estados sin color quemado (AC-030.4, US-053)
- [x] 1.8 Gherkin hito-012-us-030 (AC-030.1)
- [ ] 1.9 Pruebas de componentes Alert, Banner, Result y tones (AC-030.1) — unitarias hechas; mutacion pendiente de CI
- [x] 1.10 Historias y capturas con matriz de 8 combinaciones (AC-030.4, US-054)
- [ ] 1.11 Auditoria de accesibilidad, contraste y lector de pantalla (AC-030.4, US-055) — auditoria automatica hecha; revision con lector de pantalla pendiente
- [x] 1.12 Presupuesto de peso por punto de entrada (AC-030.4, US-057)
- [x] 1.13 Registro del checklist de validacion (AC-030.4, US-066)
- [x] 1.14 Verificacion funcional con Playwright sobre Histoire (AC-030.1, AC-030.2, AC-030.3)
- [ ] 1.15 doc-check de catalogo de componentes (AC-030.4) — docs actualizados; docs-rewrite --check no ejecutado

## Increment 2 — Confirmación y petición de dato (US-031)
- [x] 2.1 Crear stores/dialogs.ts con confirm() y prompt() (AC-031.1)
- [x] 2.2 Crear NebulaConfirm.vue, montarlo en NebulaProvider y exportarlo (AC-031.1)
- [x] 2.3 Crear NebulaPrompt.vue, montarlo en NebulaProvider y exportarlo (AC-031.2)
- [x] 2.4 Densidad y objetivo tactil de 24 px (AC-031.3, US-051)
- [x] 2.5 Textos es/en (AC-031.3, US-052)
- [x] 2.6 Estados sobre cuatro tonos sin color quemado (AC-031.3, US-053)
- [x] 2.7 Gherkin hito-012-us-031 (AC-031.1, AC-031.2)
- [ ] 2.8 Accesibilidad de dialogos (AC-031.3, US-055) — auditoria automatica hecha; revision con lector de pantalla pendiente
- [x] 2.9 Historias y capturas con matriz de 8 combinaciones (AC-031.3, US-054)
- [x] 2.10 Presupuesto de peso por punto de entrada (AC-031.3, US-057)
- [ ] 2.11 Pruebas dialogs, NebulaConfirm y NebulaPrompt (AC-031.1, AC-031.2) — unitarias hechas; mutacion pendiente de CI
- [x] 2.12 Registro del checklist de validacion (AC-031.3, US-066)
- [x] 2.13 Verificacion funcional con Playwright sobre Histoire (AC-031.1, AC-031.2)
- [ ] 2.14 doc-check de servicios y componentes (AC-031.3) — docs actualizados; docs-rewrite --check no ejecutado

## Increment 3 — Indicadores de estado, contador, etiqueta y chip (US-032)
- [x] 3.1 Crear NebulaStatusDot.vue y exportarlo (AC-032.1)
- [x] 3.2 Comprobar sub-estados de presencia ya cargados, sin registrarlos (AC-032.1)
- [x] 3.3 Crear NebulaCounterBadge.vue con tope 99+ y exportarlo (AC-032.2)
- [x] 3.4 Regla de visibilidad del contador (AC-032.3)
- [x] 3.5 Crear NebulaTag.vue y exportarlo (AC-032.4)
- [x] 3.6 Crear NebulaChip.vue seleccionable y removible, y exportarlo (AC-032.4)
- [x] 3.7 Sub-estados con icono y texto en Tag y Chip (AC-032.5)
- [x] 3.8 Densidad y objetivo tactil de 24 px (AC-032.6, US-051)
- [x] 3.9 Textos es/en y plural del contador (AC-032.6, US-052)
- [x] 3.10 Cifras tabulares y estados sin color quemado (AC-032.6, US-053)
- [ ] 3.11 Accesibilidad de los cuatro componentes (AC-032.6, US-055) — auditoria automatica hecha; revision con lector de pantalla pendiente
- [x] 3.12 Historias y capturas con matriz de 8 combinaciones (AC-032.6, US-054)
- [x] 3.13 Presupuesto de peso por punto de entrada (AC-032.6, US-057)
- [x] 3.14 Registro del checklist con la regla del contador para revision (AC-032.3, AC-032.6, US-066)
- [x] 3.15 Verificacion funcional con Playwright sobre Histoire (AC-032.1, AC-032.2, AC-032.4, AC-032.5)
- [x] 3.16 Gherkin hito-012-us-032 (AC-032.2, AC-032.3, AC-032.5)
- [ ] 3.17 Pruebas de los cuatro componentes y status-presence (AC-032.1 a AC-032.5) — unitarias hechas; mutacion pendiente de CI
- [ ] 3.18 doc-check de catalogo de componentes (AC-032.6) — docs actualizados; docs-rewrite --check no ejecutado

## Increment 4 — Esqueletos prearmados y progreso circular (US-033)
- [x] 4.1 Crear NebulaSkeletonGroup.vue con cuatro disenos y exportarlo (AC-033.1)
- [x] 4.2 Crear NebulaProgressRing.vue con valor al centro y exportarlo (AC-033.2)
- [x] 4.3 Densidad de filas y diametros (AC-033.3, US-051)
- [x] 4.4 Textos es/en, cifras tabulares y tonos (AC-033.3, US-052, US-053)
- [ ] 4.5 Accesibilidad y movimiento reducido (AC-033.3, US-055) — auditoria automatica hecha; revision con lector de pantalla pendiente
- [x] 4.6 Historias y capturas con matriz de 8 combinaciones (AC-033.3, US-054)
- [x] 4.7 Presupuesto de peso por punto de entrada (AC-033.3, US-057)
- [x] 4.8 Registro del checklist de validacion (AC-033.3, US-066)
- [x] 4.9 Verificacion funcional con Playwright sobre Histoire (AC-033.1, AC-033.2)
- [x] 4.10 Gherkin hito-012-us-033 (AC-033.1, AC-033.2)
- [ ] 4.11 Pruebas de NebulaSkeletonGroup y NebulaProgressRing (AC-033.1, AC-033.2) — unitarias hechas; mutacion pendiente de CI
- [ ] 4.12 doc-check de catalogo de componentes (AC-033.3) — docs actualizados; docs-rewrite --check no ejecutado

## Increment 5 — Centro de notificaciones (US-034)
- [x] 5.1 Crear stores/notifications.ts con historial y leido/no leido (AC-034.1)
- [x] 5.2 Editar toasts.ts: historial, constantes TOAST_TTL_MS y TOAST_MAX, cancelar temporizador (AC-034.1, TD-11, TD-12)
- [x] 5.3 Crear NebulaNotificationCenter.vue y exportarlo (AC-034.1)
- [x] 5.4 Hora de cada aviso con formato regional (AC-034.1, US-070)
- [x] 5.5 Densidad y objetivo tactil de 24 px (AC-034.2, US-051)
- [x] 5.6 Textos es/en (AC-034.2, US-052)
- [x] 5.7 Cifras tabulares y estados sin color quemado (AC-034.2, US-053)
- [ ] 5.8 Accesibilidad de la bandeja (AC-034.2, US-055) — auditoria automatica hecha; revision con lector de pantalla pendiente
- [x] 5.9 Historias y capturas con matriz de 8 combinaciones (AC-034.2, US-054)
- [x] 5.10 Presupuesto de peso por punto de entrada (AC-034.2, US-057)
- [x] 5.11 Registro del checklist de validacion (AC-034.2, US-066)
- [x] 5.12 Verificacion funcional con Playwright sobre Histoire (AC-034.1)
- [x] 5.13 Gherkin hito-012-us-034 (AC-034.1)
- [ ] 5.14 Pruebas de notifications, NebulaNotificationCenter y notify (AC-034.1) — unitarias hechas; mutacion pendiente de CI
- [ ] 5.15 doc-check de servicios y componentes (AC-034.2) — docs actualizados; docs-rewrite --check no ejecutado

## Increment 6 — QA Increment con pruebas simultaneas
- [ ] 6.1 Ejecutar bossdream-core:qa-increment y bossdream-core:qa-run en modo costoso (todos los AC)
- [ ] 6.2 Pruebas simultaneas obligatorias dentro de cada ejecutor (todos los AC)
- [ ] 6.3 Flujos multi-componente con bossdream-core:flow-test-gen (AC-031.1, AC-031.2, AC-032.2, AC-034.1)
- [ ] 6.4 Lista de casos serializados con motivo (todos los AC)
- [ ] 6.5 Reporte de Desarrollo con tabla paralelo / serial / motivo y tiempos (todos los AC)
- [ ] 6.6 Cierre: casillas, commit con plans/ y bossdream_projects/ sin push y .active-plan a hito-013-superposiciones-y-flotantes (todos los AC)
