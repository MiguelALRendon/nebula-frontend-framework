# Plan — HITO-001 Gobierno de diseño

> Producto de `/bossdream-plan`. Referencia: `spec.md` (QUE), `design.md` (diseno). Agrupamiento: propuesta del planner confirmada por el usuario.

## Rama
- Rama actual: main
- Rama de trabajo: feature/sistema-diseno-nebula
- Decision: main es intocable y no existe `dev`; el usuario eligio una sola rama de trabajo compartida por los 20 hitos, creada desde main si aun no existe

## Commitear al finalizar
- Commitear al finalizar: si
- Al cerrar el hito con todo en verde se commitea en feature/sistema-diseno-nebula, sin push (decision del usuario: dejar rastro por hito)

## Modulo
- tipo: nuevo
- nombre: gobierno-de-diseno

## Razon de ser

Fija las reglas con las que se acepta cualquier componente: el gobierno por ADR de lo que DESIGN.md no cubre, el checklist obligatorio de validación (US-066) y el catálogo de sub-estados (US-067). Es la fundación de los 19 hitos siguientes: casi toda US de componente depende de US-066.

## Decisiones del usuario aplicables a este plan

- Pruebas: ningun componente sin probar. No hay exencion de presentacion/UI; cobertura 80 % y mutacion 60 % sobre todo el codigo nuevo o modificado.
- Entorno de pruebas de componentes: happy-dom con @vue/test-utils (jsdom 31 exige Node >=22.22.2 y el repo usa 22.22.1; Stryker no soporta el modo navegador de Vitest). Playwright solo para capturas y accesibilidad.
- Capturas de regresion visual: Playwright en navegador real; las referencias se generan solo en CI (Linux de GitHub).
- Iconos: @lucide/vue (lucide-vue-next esta obsoleto en npm). AnimateIcons: solo punto de extension registerIcons, sin integracion oficial.
- Histoire 1.0.0-beta.2 autorizada; minimos Node >=22.12 y Vue >=3.5.26.
- qa.mode = costoso.

## Justificacion

El hito agrupa US cuyas dependencias declaradas ya estan cubiertas por hitos anteriores (orden por dependencias, no por prioridad). Alternativas de agrupamiento: ver `bossdream_projects/sistema-diseno-nebula/.bossdream-project/hitos.json`.

## Pruebas simultaneas (directiva del usuario)

Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.

## Flujo (que / por que)

Un increment por US (US-059, US-066, US-067) y un QA Increment final. Cada increment es entregable y verificable por separado.

## Clasificacion

tipo: new   ·   complejidad: large

## Investigacion (research-log)
| Pregunta | Tool/agente | Hallazgo | Como informo el plan |
|---|---|---|---|
| Que cubre el hito y que depende de que | Read biblia | US-059, US-066, US-067; dependencias en spec.md | Orden de increments |
| Estado actual de la libreria | Read packages/ui/src/index.ts:7-31 | 22 componentes y 4 graficas exportados con prefijo N | Convencion de nombres y solapes (ver Impacto) |
| Reglas vigentes de diseno | Read docs/adr/0004-0018 | ADR aceptados; los de cinco tonos y 44 px contradicen la biblia (entendimiento.md:146) | La biblia manda; correccion en HITO-001 |

## Impacto cross-flow
| Flujo afectado | Verificado con | ¿Choca? | Mitigacion |
|---|---|---|---|
| docs/adr/ y docs/constitution.md | Grep de «cinco tonos» y «44 px» en docs/ | Sí: ADR 0004/0006 y constitución contradicen la biblia (entendimiento.md:146) | ADR nuevo que reemplaza; no se edita lo aceptado sin aprobación |
| DESIGN.md | CLAUDE.md: no se modifica para justificar implementación | Posible: enmienda A3 dice cinco tonos | Se documenta en DEMO-NOTES.md; no se edita DESIGN.md |

## Deuda tecnica (informativa, NO bloqueante)
| Ubicacion | Deuda | Impacto | Remediacion | Esfuerzo | ¿Se paga en este plan? |
|---|---|---|---|---|---|
| packages/ui/tests | Cobertura ≈13 % y mutacion ≈17 % (docs/ARCHITECTURE.md, ADR 0012) | Los umbrales no bloquean lo antiguo | HITO-003 y HITO-019 | alto | No, se cubre en HITO-003/019 |

## Decisiones (opcion elegida vs descartadas)
| Decision | Elegida | Descartadas + por que | ADR |
|---|---|---|---|
| Dónde viven el checklist y el catálogo | docs/ como documentos Diátaxis referenciados desde docs/ARCHITECTURE.md | Dentro de DESIGN.md (descartado: CLAUDE.md prohíbe modificar DESIGN.md para justificar implementación); como JSON en packages/ (descartado: el checklist lo leen personas, no el runtime) | nuevo ADR |
| Contradicción 5 tonos / 44 px de los ADR 0004-0006 y la constitución contra la biblia (4 tonos, 24 px) | Decision del usuario: cuatro tonos (biblia). Un ADR nuevo reemplaza (supersedes) el ADR 0006 y lo que fija 44 px; editar ADR existentes y constitución requiere aprobación explícita del usuario | Editar los ADR aceptados en sitio (descartado: reescribe historia de decisiones); ignorar la contradicción (descartado: entendimiento §12 la declara riesgo) | ADR nuevo |

## Increments

### Increment 1: Gobierno de diseño por ADR (US-059) — cubre spec AC-059.1, AC-059.2, AC-059.3, AC-059.4
- Justificacion / fuentes: US-059 en `bossdream_projects/sistema-diseno-nebula/biblia/requerimientos.md:1380`. Dependencias declaradas: US-066 (el checklist obligatorio que sustituye al ADR por componente). Se entrega como increment propio porque cada US tiene criterios de aceptacion verificables de forma independiente.
- Pasos:
  - [ ] 1.1 Redactar el entregable documental de US-059 en `docs/` segun Diataxis, enlazado desde `docs/ARCHITECTURE.md` — docs-rewrite · fuente: docs/README.md y biblia/requerimientos.md:1380; porque: el proyecto organiza su documentacion con Diataxis
  - [ ] 1.2 Cumplir AC-059.1: Cada cambio de diseño que DESIGN.md no cubre se registra en un ADR. — fuente: biblia/requerimientos.md:1393; porque: criterio de aceptacion de US-059
  - [ ] 1.3 Cumplir AC-059.2: Solo Gestión de proyecto autoriza la enmienda a DESIGN.md; sin su aprobación no se enmienda. — fuente: biblia/requerimientos.md:1394; porque: criterio de aceptacion de US-059
  - [ ] 1.4 Cumplir AC-059.3: La implementación no modifica DESIGN.md para justificarse; las ambigüedades se anotan en DEMO-NOTES.md. — fuente: biblia/requerimientos.md:1395; porque: criterio de aceptacion de US-059
  - [ ] 1.5 Cumplir AC-059.4: Un componente que DESIGN.md no define puede incluirse si cumple el checklist obligatorio, sin un ADR por componente. — fuente: biblia/requerimientos.md:1396; porque: criterio de aceptacion de US-059
  - [ ] 1.6 Dejar el documento en estado «propuesto, pendiente de aprobacion de Gestion de proyecto»; la aprobacion es una puerta humana y no se marca sola — fuente: biblia/entendimiento.md §12 (criterios que dependen de documentos por aprobar); porque: el asistente elabora, el solicitante aprueba
  - [ ] 1.7 pruebas unitarias — no aplica: el entregable es solo documental, sin codigo de logica; se comprueba con docs-rewrite --check
  - [ ] 1.8 doc-check — revisar/actualizar docs del flujo con docs-rewrite
- Conexiones: docs-rewrite (cada una citada en el paso correspondiente)
- Pipeline del increment: `docs-rewrite --check` sin hallazgos
- Criterio de aceptacion: todos los AC de US-059 verificables y verdes; sin colores, radios ni sombras quemados
- Verificacion funcional: no aplica: entregable solo documental
- Revision de planeacion: PENDIENTE (borrador generado desde la biblia: cada paso trae fuente y porque, pero no paso document-explorer ni revision adversarial)

### Increment 2: Checklist obligatorio de validación (US-066) — cubre spec AC-066.1, AC-066.2, AC-066.3, AC-066.4, AC-066.5
- Justificacion / fuentes: US-066 en `bossdream_projects/sistema-diseno-nebula/biblia/requerimientos.md:1532`. Dependencias declaradas: DESIGN.md, de donde el asistente de la sesión deriva los criterios. Se entrega como increment propio porque cada US tiene criterios de aceptacion verificables de forma independiente.
- Pasos:
  - [ ] 2.1 Redactar el entregable documental de US-066 en `docs/` segun Diataxis, enlazado desde `docs/ARCHITECTURE.md` — docs-rewrite · fuente: docs/README.md y biblia/requerimientos.md:1532; porque: el proyecto organiza su documentacion con Diataxis
  - [ ] 2.2 Cumplir AC-066.1: El asistente de la sesión elabora los criterios y el checklist a partir de DESIGN.md, con métricas generales. — fuente: biblia/requerimientos.md:1545; porque: criterio de aceptacion de US-066
  - [ ] 2.3 Cumplir AC-066.2: Gestión de proyecto aprueba los criterios y el checklist antes de que se usen para aceptar componentes. — fuente: biblia/requerimientos.md:1546; porque: criterio de aceptacion de US-066
  - [ ] 2.4 Cumplir AC-066.3: Un componente que no pasa el checklist no se acepta, y la exigencia no se negocia caso por caso. — fuente: biblia/requerimientos.md:1547; porque: criterio de aceptacion de US-066
  - [ ] 2.5 Cumplir AC-066.4: Un componente que no está en DESIGN.md puede incluirse si cumple el checklist. — fuente: biblia/requerimientos.md:1548; porque: criterio de aceptacion de US-066
  - [ ] 2.6 Cumplir AC-066.5: Las reglas de visibilidad de NebulaPagination y NebulaCounterBadge forman parte del checklist para la revisión de Gestión de proyecto. — fuente: biblia/requerimientos.md:1549; porque: criterio de aceptacion de US-066
  - [ ] 2.7 Dejar el documento en estado «propuesto, pendiente de aprobacion de Gestion de proyecto»; la aprobacion es una puerta humana y no se marca sola — fuente: biblia/entendimiento.md §12 (criterios que dependen de documentos por aprobar); porque: el asistente elabora, el solicitante aprueba
  - [ ] 2.8 pruebas unitarias — no aplica: el entregable es solo documental, sin codigo de logica; se comprueba con docs-rewrite --check
  - [ ] 2.9 doc-check — revisar/actualizar docs del flujo con docs-rewrite
- Conexiones: docs-rewrite (cada una citada en el paso correspondiente)
- Pipeline del increment: `docs-rewrite --check` sin hallazgos
- Criterio de aceptacion: todos los AC de US-066 verificables y verdes; sin colores, radios ni sombras quemados
- Verificacion funcional: no aplica: entregable solo documental
- Revision de planeacion: PENDIENTE (borrador generado desde la biblia: cada paso trae fuente y porque, pero no paso document-explorer ni revision adversarial)

### Increment 3: Catálogo de sub-estados (US-067) — cubre spec AC-067.1, AC-067.2, AC-067.3
- Justificacion / fuentes: US-067 en `bossdream_projects/sistema-diseno-nebula/biblia/requerimientos.md:1555`. Dependencias declaradas: Ninguna de otras historias. Se entrega como increment propio porque cada US tiene criterios de aceptacion verificables de forma independiente.
- Pasos:
  - [ ] 3.1 Redactar el entregable documental de US-067 en `docs/` segun Diataxis, enlazado desde `docs/ARCHITECTURE.md` — docs-rewrite · fuente: docs/README.md y biblia/requerimientos.md:1555; porque: el proyecto organiza su documentacion con Diataxis
  - [ ] 3.2 Cumplir AC-067.1: El asistente de la sesión elabora el catálogo completo de sub-estados. — fuente: biblia/requerimientos.md:1568; porque: criterio de aceptacion de US-067
  - [ ] 3.3 Cumplir AC-067.2: Gestión de proyecto aprueba el catálogo de sub-estados. — fuente: biblia/requerimientos.md:1569; porque: criterio de aceptacion de US-067
  - [ ] 3.4 Cumplir AC-067.3: Cada sub-estado del catálogo se asigna a uno de los cuatro tonos; por ejemplo, borrador es información y cancelado es error. — fuente: biblia/requerimientos.md:1570; porque: criterio de aceptacion de US-067
  - [ ] 3.5 Dejar el documento en estado «propuesto, pendiente de aprobacion de Gestion de proyecto»; la aprobacion es una puerta humana y no se marca sola — fuente: biblia/entendimiento.md §12 (criterios que dependen de documentos por aprobar); porque: el asistente elabora, el solicitante aprueba
  - [ ] 3.6 pruebas unitarias — no aplica: el entregable es solo documental, sin codigo de logica; se comprueba con docs-rewrite --check
  - [ ] 3.7 doc-check — revisar/actualizar docs del flujo con docs-rewrite
- Conexiones: docs-rewrite (cada una citada en el paso correspondiente)
- Pipeline del increment: `docs-rewrite --check` sin hallazgos
- Criterio de aceptacion: todos los AC de US-067 verificables y verdes; sin colores, radios ni sombras quemados
- Verificacion funcional: no aplica: entregable solo documental
- Revision de planeacion: PENDIENTE (borrador generado desde la biblia: cada paso trae fuente y porque, pero no paso document-explorer ni revision adversarial)

### Increment 4 (ultimo): QA Increment - cubre spec AC-059.1, AC-059.2, AC-059.3, AC-059.4, AC-066.1, AC-066.2, AC-066.3, AC-066.4, AC-066.5, AC-067.1, AC-067.2, AC-067.3
- Justificacion / fuentes: ultimo increment obligatorio de `/bossdream-plan`; QA profundo en `bossdream.json > qa.mode` = costoso.
- Pasos:
  - [ ] 4.1 ejecutar el skill `/qa-increment` (lo invoca el agente en `/bossdream-implement`, no el usuario): inventario de pruebas, QA Manager, `qa-run` en el modo de `bossdream.json > qa.mode`, Test Critic, re-verificacion — fuente: skills/qa-increment; porque: cierre de calidad del hito
  - [ ] 4.2 PRUEBAS SIMULTANEAS OBLIGATORIAS: el Test Inventory marca por caso si es paralelizable (sin estado compartido ni orden). se ejecutan en simultaneo, dentro de cada ejecutor (Vitest, Playwright, Stryker), todas las pruebas paralelizables: unitarias, Gherkin, accesibilidad, regresion visual y mutacion por archivo independiente; `qa-run` en modo costoso sigue recorriendo los casos obligatorios uno por uno y ninguno se omite. Solo se serializa con justificacion escrita — fuente: instruccion del usuario en `/bossdream-plan`; porque: se esta probando la capacidad de multitesting simultaneo
  - [ ] 4.3 el Reporte de Desarrollo incluye la tabla «paralelo / serial / motivo» con tiempos de cada tanda — fuente: misma instruccion; porque: es la evidencia de que el multitesting funciono
- Conexiones: `qa-increment`, `qa-run`, `bossdream-qa-planner`, `bossdream-qa-auditor`
- Pipeline del increment: `test-checks` en verde con veredicto `QA VERDICT: ACCEPTED`
- Criterio de aceptacion: veredicto ACCEPTED sin razones abiertas y reporte con la tabla paralelo/serial; ninguna prueba paralelizable corrida en serie sin justificacion
- Verificacion funcional: la ejecuta `qa-run` (Playwright si hay UI, dbhub si hay datos)
- Revision de planeacion: PENDIENTE
