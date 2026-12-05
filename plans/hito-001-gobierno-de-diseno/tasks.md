# Tareas — HITO-001 Gobierno de diseño

> **HITO INCOMPLETO: falta el QA final (Increment 4).** Decision del usuario del 2026-12-05: el subagente `bossdream-qa-planner` fue cortado por las salvaguardas de la API; no hay veredicto de QA Manager. El hito se commitea sin ese gate.

> Derivadas de plan.md. Una linea por paso con su AC. (P) = puerta humana: queda pendiente de aprobacion de Gestion de proyecto.

## Increment 1 — Checklist obligatorio (US-066)
- [x] 1.0 Instalar tsx, ajustar cucumber.js (steps .ts) y excluir coverage del theme-check en bossdream.json — habilita AC-066.1 a AC-066.5
- [x] 1.1 Crear docs/catalog/checklist-validacion-componentes.md con estructura y estado propuesto — AC-066.1
- [x] 1.2 Tabla de criterios CL-01 a CL-18 y CL-21 a CL-25 con metrica y fuente — AC-066.1
- [x] 1.3 Reglas de visibilidad CL-19 NebulaPagination y CL-20 NebulaCounterBadge (supuesto — verificar) — AC-066.5
- [x] 1.4 Seccion «Aplicacion no negociable» y plantilla registro-validacion/_plantilla.md — AC-066.3, AC-066.4
- [x] 1.5 Registro de aprobacion en estado propuesto — AC-066.2 (P)
- [x] 1.6 Enlace desde docs/ARCHITECTURE.md — AC-066.1
- [x] 1.7 tests/features/hito-001-us-066.feature y steps — AC-066.1 a AC-066.5
- [x] 1.8 Cierre: pipeline comun, docs-rewrite --check, enlaces — AC-066.1

## Increment 2 — Catalogo de sub-estados (US-067)
- [x] 2.1 Crear docs/catalog/catalogo-subestados.md con columnas tono, icono, texto es/en — AC-067.1
- [x] 2.2 Tono informacion (11 sub-estados) — AC-067.1, AC-067.3
- [x] 2.3 Tono exito (8 sub-estados) — AC-067.1, AC-067.3
- [x] 2.4 Tono advertencia (6 sub-estados) — AC-067.1, AC-067.3
- [x] 2.5 Tono error (7 sub-estados) — AC-067.1, AC-067.3
- [x] 2.6 Reglas de uso del catalogo — AC-067.3
- [x] 2.7 Registro de aprobacion en estado propuesto — AC-067.2 (P)
- [x] 2.8 Enlaces desde ARCHITECTURE.md y checklist CL-11 — AC-067.1
- [x] 2.9 tests/features/hito-001-us-067.feature y steps — AC-067.1 a AC-067.3
- [x] 2.10 Cierre: pipeline comun, docs-rewrite --check, enlaces — AC-067.1

## Increment 3 — Gobierno por ADR (US-059)
- [x] 3.1 docs/concepts/gobierno-de-diseno-por-adr.md — AC-059.1, AC-059.2, AC-059.4
- [x] 3.2 docs/to-skills/proponer-cambio-de-diseno-con-adr.md — AC-059.1, AC-059.2, AC-059.3
- [x] 3.3 Redactar docs/adr/0019-cuatro-tonos-y-objetivo-tactil-24px.md (proposed) — AC-059.1
- [x] 3.4 Fila 0019 en docs/adr/README.md y enlaces de concepto, procedimiento y ADR desde docs/ARCHITECTURE.md — AC-059.1
- [x] 3.5 Entrada en DEMO-NOTES.md sin tocar DESIGN.md — AC-059.3
- [x] 3.6 Enmiendas pendientes de aprobacion listadas y no ejecutadas — AC-059.2
- [x] 3.7 Regla de componente fuera de DESIGN.md sin ADR por componente — AC-059.4
- [x] 3.8 Registro de aprobacion del ADR 0019 en estado propuesto — AC-059.2 (P)
- [x] 3.9 tests/features/hito-001-us-059.feature y steps — AC-059.1 a AC-059.4
- [x] 3.10 Cierre: pipeline comun, docs-rewrite --check, enlaces, DESIGN.md sin diferencias — AC-059.3

## Increment 4 — QA Increment
- [ ] 4.1 bossdream-core:qa-increment y qa-run en modo costoso — todos los AC tipo E
- [ ] 4.2 Pruebas simultaneas con casos paralelo/serial y motivo — todos los AC tipo E
- [ ] 4.3 Tabla paralelo / serial / motivo con tiempos en el Reporte de Desarrollo — todos los AC tipo E
- [ ] 4.4 Declarar flow-test-gen no aplica — sin AC
- [ ] 4.5 Cierre, presentacion a Gestion de proyecto, commit sin push (incluye plans/ y bossdream_projects/) y .active-plan a HITO-002 — AC-066.2, AC-067.2, AC-059.2 (P)
