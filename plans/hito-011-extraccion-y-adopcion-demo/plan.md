# Plan — HITO-011 Extracción y adopción por la demo

> Producto de `/bossdream-plan`. Referencia: `spec.md` (QUE), `design.md` (diseno). Agrupamiento: propuesta del planner confirmada por el usuario.

## Rama
- Rama actual: main
- Rama de trabajo: feature/sistema-diseno-nebula
- Decision: main es intocable y no existe `dev`; el usuario eligio una sola rama de trabajo compartida por los 20 hitos, creada desde main si aun no existe

## Commitear al finalizar
- Commitear al finalizar: si
- Al cerrar el hito con todo en verde se commitea en feature/sistema-diseno-nebula, sin push (decision del usuario: dejar rastro por hito)

## Modulo
- tipo: existente
- nombre: apps/demo

## Razon de ser

Verifica la extracción de la carcasa y la tabla y hace que la demo use los componentes nuevos sin alias. La demo conserva sus datos de ejemplo, vistas y estado propio.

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

Un increment por US (US-050, US-069) y un QA Increment final. Cada increment es entregable y verificable por separado.

## Clasificacion

tipo: add-to-flow   ·   complejidad: large

## Investigacion (research-log)
| Pregunta | Tool/agente | Hallazgo | Como informo el plan |
|---|---|---|---|
| Que cubre el hito y que depende de que | Read biblia | US-050, US-069; dependencias en spec.md | Orden de increments |
| Estado actual de la libreria | Read packages/ui/src/index.ts:7-31 | 22 componentes y 4 graficas exportados con prefijo N | Convencion de nombres y solapes (ver Impacto) |
| Reglas vigentes de diseno | Read docs/adr/0004-0018 | ADR aceptados; los de cinco tonos y 44 px contradicen la biblia (entendimiento.md:146) | La biblia manda; correccion en HITO-001 |

## Impacto cross-flow
| Flujo afectado | Verificado con | ¿Choca? | Mitigacion |
|---|---|---|---|
| apps/demo | NEBULA_DIST=1 npm run build -w @nebula/demo | Sí: es el objeto del hito | Build y typecheck de la demo en cada paso |

## Deuda tecnica (informativa, NO bloqueante)
| Ubicacion | Deuda | Impacto | Remediacion | Esfuerzo | ¿Se paga en este plan? |
|---|---|---|---|---|---|
| packages/ui/tests | Cobertura ≈13 % y mutacion ≈17 % (docs/ARCHITECTURE.md, ADR 0012) | Los umbrales no bloquean lo antiguo | HITO-003 y HITO-019 | alto | No, se cubre en HITO-003/019 |

## Decisiones (opcion elegida vs descartadas)
| Decision | Elegida | Descartadas + por que | ADR |
|---|---|---|---|
| Estrategia de sustitución | Una vista a la vez, con la demo compilando en cada paso | Reemplazo masivo (descartado: no hay forma de aislar una regresión) | sin ADR |

## Increments

### Increment 1: Extraer la carcasa y la tabla de la demo (US-050) — cubre spec AC-050.1, AC-050.2
- Justificacion / fuentes: US-050 en `bossdream_projects/sistema-diseno-nebula/biblia/requerimientos.md:1178`. Dependencias declaradas: US-015 (NebulaTable); US-024 (NebulaSidebar); US-025 (NebulaTopbar); US-026 (NebulaTabStrip); US-027 (NebulaAppContainer). Se entrega como increment propio porque cada US tiene criterios de aceptacion verificables de forma independiente.
- Pasos:
  - [ ] 1.1 Implementar el cambio de US-050 en el modulo indicado — bossdream-coder · fuente: biblia/requerimientos.md:1178; porque: es el entregable de la historia
  - [ ] 1.2 Cumplir AC-050.1: NebulaSidebar, NebulaTopbar, NebulaTabStrip, NebulaAppContainer y NebulaTable están en @nebula/ui. — fuente: biblia/requerimientos.md:1191; porque: criterio de aceptacion de US-050
  - [ ] 1.3 Cumplir AC-050.2: Estos cinco componentes se controlan por props, slots y servicios, sin importar datos de ejemplo ni el estado compartido de la demo. — fuente: biblia/requerimientos.md:1192; porque: criterio de aceptacion de US-050
  - [ ] 1.4 Escenarios Gherkin con @cubre por criterio — gherkin-gen · fuente: plans/_TEMPLATE/example.feature; porque: etapa gherkin bloqueante del pipeline
  - [ ] 1.5 pruebas unitarias — generar/actualizar con test-gen (adversarial primero, happy path al final) en `packages/ui/tests/` con @vue/test-utils en happy-dom; cubren TODO el componente, presentacion incluida (decision del usuario: ningun componente sin probar, sin exencion de presentacion/UI; cobertura 80 % y mutacion 60 %, ADR 0012)
  - [ ] 1.6 doc-check — revisar/actualizar docs del flujo con docs-rewrite
- Conexiones: gherkin-gen, test-gen, docs-rewrite (cada una citada en el paso correspondiente)
- Pipeline del increment: `npm run typecheck`, theme-check, gherkin y Vitest acotado a lo cambiado (`bossdream.json > testing`, ADR 0012)
- Criterio de aceptacion: todos los AC de US-050 verificables y verdes; sin colores, radios ni sombras quemados
- Verificacion funcional: navegador (flujo feliz y validaciones rutinarias con Playwright sobre el catalogo o la demo)
- Revision de planeacion: PENDIENTE (borrador generado desde la biblia: cada paso trae fuente y porque, pero no paso document-explorer ni revision adversarial)

### Increment 2: Adopción de los componentes por la demo (US-069) — cubre spec AC-069.1, AC-069.2, AC-069.3
- Justificacion / fuentes: US-069 en `bossdream_projects/sistema-diseno-nebula/biblia/requerimientos.md:1596`. Dependencias declaradas: US-012 (NebulaForm); US-015 (NebulaTable); US-024 (NebulaSidebar); US-025 (NebulaTopbar); US-026 (NebulaTabStrip); US-050 (la extracción de la carcasa y la tabla). Se entrega como increment propio porque cada US tiene criterios de aceptacion verificables de forma independiente.
- Pasos:
  - [ ] 2.1 Implementar el cambio de US-069 en el modulo indicado — bossdream-coder · fuente: biblia/requerimientos.md:1596; porque: es el entregable de la historia
  - [ ] 2.2 Cumplir AC-069.1: La demo elimina sus copias locales de la barra lateral, las pestañas, la barra superior, la tabla y el formulario. — fuente: biblia/requerimientos.md:1609; porque: criterio de aceptacion de US-069
  - [ ] 2.3 Cumplir AC-069.2: La demo usa los nuevos componentes con sus nombres reales, sin alias. — fuente: biblia/requerimientos.md:1610; porque: criterio de aceptacion de US-069
  - [ ] 2.4 Cumplir AC-069.3: Los adaptadores de datos ficticios, las vistas, los datos de ejemplo y el estado propio de la demo se quedan en la demo y no se convierten en componentes. — fuente: biblia/requerimientos.md:1611; porque: criterio de aceptacion de US-069
  - [ ] 2.5 Escenarios Gherkin con @cubre por criterio — gherkin-gen · fuente: plans/_TEMPLATE/example.feature; porque: etapa gherkin bloqueante del pipeline
  - [ ] 2.6 pruebas unitarias — generar/actualizar con test-gen (adversarial primero, happy path al final) en `packages/ui/tests/` con @vue/test-utils en happy-dom; cubren TODO el componente, presentacion incluida (decision del usuario: ningun componente sin probar, sin exencion de presentacion/UI; cobertura 80 % y mutacion 60 %, ADR 0012)
  - [ ] 2.7 doc-check — revisar/actualizar docs del flujo con docs-rewrite
- Conexiones: gherkin-gen, test-gen, docs-rewrite (cada una citada en el paso correspondiente)
- Pipeline del increment: `npm run typecheck`, theme-check, gherkin y Vitest acotado a lo cambiado (`bossdream.json > testing`, ADR 0012)
- Criterio de aceptacion: todos los AC de US-069 verificables y verdes; sin colores, radios ni sombras quemados
- Verificacion funcional: navegador (flujo feliz y validaciones rutinarias con Playwright sobre el catalogo o la demo)
- Revision de planeacion: PENDIENTE (borrador generado desde la biblia: cada paso trae fuente y porque, pero no paso document-explorer ni revision adversarial)

### Increment 3 (ultimo): QA Increment - cubre spec AC-050.1, AC-050.2, AC-069.1, AC-069.2, AC-069.3
- Justificacion / fuentes: ultimo increment obligatorio de `/bossdream-plan`; QA profundo en `bossdream.json > qa.mode` = costoso.
- Pasos:
  - [ ] 3.1 ejecutar el skill `/qa-increment` (lo invoca el agente en `/bossdream-implement`, no el usuario): inventario de pruebas, QA Manager, `qa-run` en el modo de `bossdream.json > qa.mode`, Test Critic, re-verificacion — fuente: skills/qa-increment; porque: cierre de calidad del hito
  - [ ] 3.2 PRUEBAS SIMULTANEAS OBLIGATORIAS: el Test Inventory marca por caso si es paralelizable (sin estado compartido ni orden). se ejecutan en simultaneo, dentro de cada ejecutor (Vitest, Playwright, Stryker), todas las pruebas paralelizables: unitarias, Gherkin, accesibilidad, regresion visual y mutacion por archivo independiente; `qa-run` en modo costoso sigue recorriendo los casos obligatorios uno por uno y ninguno se omite. Solo se serializa con justificacion escrita — fuente: instruccion del usuario en `/bossdream-plan`; porque: se esta probando la capacidad de multitesting simultaneo
  - [ ] 3.3 el Reporte de Desarrollo incluye la tabla «paralelo / serial / motivo» con tiempos de cada tanda — fuente: misma instruccion; porque: es la evidencia de que el multitesting funciono
- Conexiones: `qa-increment`, `qa-run`, `bossdream-qa-planner`, `bossdream-qa-auditor`
- Pipeline del increment: `test-checks` en verde con veredicto `QA VERDICT: ACCEPTED`
- Criterio de aceptacion: veredicto ACCEPTED sin razones abiertas y reporte con la tabla paralelo/serial; ninguna prueba paralelizable corrida en serie sin justificacion
- Verificacion funcional: la ejecuta `qa-run` (Playwright si hay UI, dbhub si hay datos)
- Revision de planeacion: PENDIENTE
