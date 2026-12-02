# Plan — HITO-015 Indicadores y proceso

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
- nombre: packages/ui

## Razon de ser

Indicador clave, línea de tiempo, etapas de documento, historial de aprobaciones, comparación de valores, flujo de actividad e hilo de comentarios.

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

Un increment por US (US-043, US-044, US-045, US-046) y un QA Increment final. Cada increment es entregable y verificable por separado.

## Clasificacion

tipo: add-to-flow   ·   complejidad: large

## Investigacion (research-log)
| Pregunta | Tool/agente | Hallazgo | Como informo el plan |
|---|---|---|---|
| Que cubre el hito y que depende de que | Read biblia | US-043, US-044, US-045, US-046; dependencias en spec.md | Orden de increments |
| Estado actual de la libreria | Read packages/ui/src/index.ts:7-31 | 22 componentes y 4 graficas exportados con prefijo N | Convencion de nombres y solapes (ver Impacto) |
| Reglas vigentes de diseno | Read docs/adr/0004-0018 | ADR aceptados; los de cinco tonos y 44 px contradicen la biblia (entendimiento.md:146) | La biblia manda; correccion en HITO-001 |

## Impacto cross-flow
| Flujo afectado | Verificado con | ¿Choca? | Mitigacion |
|---|---|---|---|
| NBadge existente | lectura de index.ts:11 | Posible | Reutilizar para los tonos |

## Deuda tecnica (informativa, NO bloqueante)
| Ubicacion | Deuda | Impacto | Remediacion | Esfuerzo | ¿Se paga en este plan? |
|---|---|---|---|---|---|
| packages/ui/tests | Cobertura ≈13 % y mutacion ≈17 % (docs/ARCHITECTURE.md, ADR 0012) | Los umbrales no bloquean lo antiguo | HITO-003 y HITO-019 | alto | No, se cubre en HITO-003/019 |

## Decisiones (opcion elegida vs descartadas)
| Decision | Elegida | Descartadas + por que | ADR |
|---|---|---|---|
| Estados de documento | Se reciben como datos y se mapean a sub-estados/tonos | Estados incorporados a la librería (descartado: agnóstica del dominio) | ADR 0006 |

## Increments

### Increment 1: Indicador clave y línea de tiempo (US-043) — cubre spec AC-043.1, AC-043.2, AC-043.3
- Justificacion / fuentes: US-043 en `bossdream_projects/sistema-diseno-nebula/biblia/requerimientos.md:1027`. Dependencias declaradas: US-066 y los requisitos comunes de US-051 a US-057. Se entrega como increment propio porque cada US tiene criterios de aceptacion verificables de forma independiente.
- Pasos:
  - [ ] 1.1 Crear NebulaStat, NebulaTimeline como SFC `<script setup lang="ts">` en `packages/ui/src/components/` con estilos solo de variables de @nebula/tokens — theme-first · bossdream-coder · fuente: CLAUDE.md (Stack) y patron de `packages/ui/src/components/NButton.vue`; porque: la regla del equipo prohibe colores, radios y sombras quemados
  - [ ] 1.2 Implementar AC-043.1: NebulaStat muestra un indicador clave con valor, tendencia, comparación y sparkline, con cifras tabulares. — bossdream-coder · fuente: biblia/requerimientos.md:1040; porque: criterio de aceptacion de US-043
  - [ ] 1.3 Implementar AC-043.2: NebulaTimeline muestra una línea de tiempo vertical con nodos por tipo. — bossdream-coder · fuente: biblia/requerimientos.md:1041; porque: criterio de aceptacion de US-043
  - [ ] 1.4 Aplicar los requisitos comunes: modo comodo/compacto y objetivo tactil de 24 px (US-051, docs/adr/0004-modo-de-densidad-compacto.md), cifras tabulares (US-053, docs/adr/0005-cifras-tabulares.md), textos del diccionario inyectable (US-052, docs/adr/0008-internacionalizacion-inyectable.md), iconos Lucide (US-060, docs/adr/0007-iconografia-lucide-base-animateicons-opcional.md) y formato regional si aplica (US-070) — bossdream-coder · fuente: AC de US-043 que remite a US-051..057; porque: sin ellos el componente no cumple la definicion de terminado
  - [ ] 1.5 Accesibilidad WCAG 2.2 AA: roles, foco visible, teclado completo y nombres accesibles — bossdream-coder · mcp a11y · fuente: docs/adr/0010-accesibilidad-wcag-22-aa.md; porque: criterio comun de US-055
  - [ ] 1.6 Exportar NebulaStat, NebulaTimeline y sus tipos desde `packages/ui/src/index.ts` — bossdream-coder · fuente: packages/ui/src/index.ts:7-25 (un export por componente); porque: es la API publica (ADR 0009)
  - [ ] 1.7 Registrar el componente en el catalogo y su matriz de capturas — bossdream-coder · fuente: docs/adr/0013-catalogo-histoire-y-regresion-visual.md; porque: US-054 exige catalogo y regresion visual por componente (supuesto — verificar: el catalogo lo instala HITO-003)
  - [ ] 1.8 Validar el componente contra el checklist obligatorio de validacion (US-066) y dejar el resultado registrado — fuente: documento de checklist de HITO-001; porque: AC final de la US lo exige
  - [ ] 1.9 Escenarios Gherkin adversariales primero con @cubre por criterio — gherkin-gen · fuente: plans/_TEMPLATE/example.feature; porque: el pipeline tiene la etapa gherkin bloqueante
  - [ ] 1.10 pruebas unitarias — generar/actualizar con test-gen (adversarial primero, happy path al final) en `packages/ui/tests/` con @vue/test-utils en happy-dom; cubren TODO el componente, presentacion incluida (decision del usuario: ningun componente sin probar, sin exencion de presentacion/UI; cobertura 80 % y mutacion 60 %, ADR 0012)
  - [ ] 1.11 doc-check — revisar/actualizar docs del flujo con docs-rewrite
- Conexiones: theme-first, gherkin-gen, test-gen, docs-rewrite (cada una citada en el paso correspondiente)
- Pipeline del increment: `npm run typecheck`, theme-check, gherkin y Vitest acotado a lo cambiado (`bossdream.json > testing`, ADR 0012)
- Criterio de aceptacion: todos los AC de US-043 verificables y verdes; sin colores, radios ni sombras quemados
- Verificacion funcional: navegador (flujo feliz y validaciones rutinarias con Playwright sobre el catalogo o la demo)
- Revision de planeacion: PENDIENTE (borrador generado desde la biblia: cada paso trae fuente y porque, pero no paso document-explorer ni revision adversarial)

### Increment 2: Etapas de documento e historial de aprobaciones (US-044) — cubre spec AC-044.1, AC-044.2, AC-044.3, AC-044.4
- Justificacion / fuentes: US-044 en `bossdream_projects/sistema-diseno-nebula/biblia/requerimientos.md:1048`. Dependencias declaradas: US-066 y los requisitos comunes de US-051 a US-057. Se entrega como increment propio porque cada US tiene criterios de aceptacion verificables de forma independiente.
- Pasos:
  - [ ] 2.1 Crear NebulaStatusPipeline, NebulaApprovalTrail como SFC `<script setup lang="ts">` en `packages/ui/src/components/` con estilos solo de variables de @nebula/tokens — theme-first · bossdream-coder · fuente: CLAUDE.md (Stack) y patron de `packages/ui/src/components/NButton.vue`; porque: la regla del equipo prohibe colores, radios y sombras quemados
  - [ ] 2.2 Implementar AC-044.1: NebulaStatusPipeline muestra las etapas de un documento y resalta la actual. — bossdream-coder · fuente: biblia/requerimientos.md:1061; porque: criterio de aceptacion de US-044
  - [ ] 2.3 Implementar AC-044.2: NebulaApprovalTrail muestra el historial de aprobaciones con responsable, fecha y decisión. — bossdream-coder · fuente: biblia/requerimientos.md:1062; porque: criterio de aceptacion de US-044
  - [ ] 2.4 Implementar AC-044.3: Las etapas, los estados y su mapeo a sub-estados y tonos los define el consumidor; la librería no conoce estados como «borrador», «aprobado» o «pagado». — bossdream-coder · fuente: biblia/requerimientos.md:1063; porque: criterio de aceptacion de US-044
  - [ ] 2.5 Aplicar los requisitos comunes: modo comodo/compacto y objetivo tactil de 24 px (US-051, docs/adr/0004-modo-de-densidad-compacto.md), cifras tabulares (US-053, docs/adr/0005-cifras-tabulares.md), textos del diccionario inyectable (US-052, docs/adr/0008-internacionalizacion-inyectable.md), iconos Lucide (US-060, docs/adr/0007-iconografia-lucide-base-animateicons-opcional.md) y formato regional si aplica (US-070) — bossdream-coder · fuente: AC de US-044 que remite a US-051..057; porque: sin ellos el componente no cumple la definicion de terminado
  - [ ] 2.6 Accesibilidad WCAG 2.2 AA: roles, foco visible, teclado completo y nombres accesibles — bossdream-coder · mcp a11y · fuente: docs/adr/0010-accesibilidad-wcag-22-aa.md; porque: criterio comun de US-055
  - [ ] 2.7 Exportar NebulaStatusPipeline, NebulaApprovalTrail y sus tipos desde `packages/ui/src/index.ts` — bossdream-coder · fuente: packages/ui/src/index.ts:7-25 (un export por componente); porque: es la API publica (ADR 0009)
  - [ ] 2.8 Registrar el componente en el catalogo y su matriz de capturas — bossdream-coder · fuente: docs/adr/0013-catalogo-histoire-y-regresion-visual.md; porque: US-054 exige catalogo y regresion visual por componente (supuesto — verificar: el catalogo lo instala HITO-003)
  - [ ] 2.9 Validar el componente contra el checklist obligatorio de validacion (US-066) y dejar el resultado registrado — fuente: documento de checklist de HITO-001; porque: AC final de la US lo exige
  - [ ] 2.10 Escenarios Gherkin adversariales primero con @cubre por criterio — gherkin-gen · fuente: plans/_TEMPLATE/example.feature; porque: el pipeline tiene la etapa gherkin bloqueante
  - [ ] 2.11 pruebas unitarias — generar/actualizar con test-gen (adversarial primero, happy path al final) en `packages/ui/tests/` con @vue/test-utils en happy-dom; cubren TODO el componente, presentacion incluida (decision del usuario: ningun componente sin probar, sin exencion de presentacion/UI; cobertura 80 % y mutacion 60 %, ADR 0012)
  - [ ] 2.12 doc-check — revisar/actualizar docs del flujo con docs-rewrite
- Conexiones: theme-first, gherkin-gen, test-gen, docs-rewrite (cada una citada en el paso correspondiente)
- Pipeline del increment: `npm run typecheck`, theme-check, gherkin y Vitest acotado a lo cambiado (`bossdream.json > testing`, ADR 0012)
- Criterio de aceptacion: todos los AC de US-044 verificables y verdes; sin colores, radios ni sombras quemados
- Verificacion funcional: navegador (flujo feliz y validaciones rutinarias con Playwright sobre el catalogo o la demo)
- Revision de planeacion: PENDIENTE (borrador generado desde la biblia: cada paso trae fuente y porque, pero no paso document-explorer ni revision adversarial)

### Increment 3: Comparación de valores y flujo de actividad (US-045) — cubre spec AC-045.1, AC-045.2, AC-045.3
- Justificacion / fuentes: US-045 en `bossdream_projects/sistema-diseno-nebula/biblia/requerimientos.md:1070`. Dependencias declaradas: US-066 y los requisitos comunes de US-051 a US-057. Se entrega como increment propio porque cada US tiene criterios de aceptacion verificables de forma independiente.
- Pasos:
  - [ ] 3.1 Crear NebulaDiffViewer, NebulaActivityFeed como SFC `<script setup lang="ts">` en `packages/ui/src/components/` con estilos solo de variables de @nebula/tokens — theme-first · bossdream-coder · fuente: CLAUDE.md (Stack) y patron de `packages/ui/src/components/NButton.vue`; porque: la regla del equipo prohibe colores, radios y sombras quemados
  - [ ] 3.2 Implementar AC-045.1: NebulaDiffViewer compara valores antes y después, campo por campo. — bossdream-coder · fuente: biblia/requerimientos.md:1083; porque: criterio de aceptacion de US-045
  - [ ] 3.3 Implementar AC-045.2: NebulaActivityFeed muestra el flujo de actividad agrupado por día. — bossdream-coder · fuente: biblia/requerimientos.md:1084; porque: criterio de aceptacion de US-045
  - [ ] 3.4 Aplicar los requisitos comunes: modo comodo/compacto y objetivo tactil de 24 px (US-051, docs/adr/0004-modo-de-densidad-compacto.md), cifras tabulares (US-053, docs/adr/0005-cifras-tabulares.md), textos del diccionario inyectable (US-052, docs/adr/0008-internacionalizacion-inyectable.md), iconos Lucide (US-060, docs/adr/0007-iconografia-lucide-base-animateicons-opcional.md) y formato regional si aplica (US-070) — bossdream-coder · fuente: AC de US-045 que remite a US-051..057; porque: sin ellos el componente no cumple la definicion de terminado
  - [ ] 3.5 Accesibilidad WCAG 2.2 AA: roles, foco visible, teclado completo y nombres accesibles — bossdream-coder · mcp a11y · fuente: docs/adr/0010-accesibilidad-wcag-22-aa.md; porque: criterio comun de US-055
  - [ ] 3.6 Exportar NebulaDiffViewer, NebulaActivityFeed y sus tipos desde `packages/ui/src/index.ts` — bossdream-coder · fuente: packages/ui/src/index.ts:7-25 (un export por componente); porque: es la API publica (ADR 0009)
  - [ ] 3.7 Registrar el componente en el catalogo y su matriz de capturas — bossdream-coder · fuente: docs/adr/0013-catalogo-histoire-y-regresion-visual.md; porque: US-054 exige catalogo y regresion visual por componente (supuesto — verificar: el catalogo lo instala HITO-003)
  - [ ] 3.8 Validar el componente contra el checklist obligatorio de validacion (US-066) y dejar el resultado registrado — fuente: documento de checklist de HITO-001; porque: AC final de la US lo exige
  - [ ] 3.9 Escenarios Gherkin adversariales primero con @cubre por criterio — gherkin-gen · fuente: plans/_TEMPLATE/example.feature; porque: el pipeline tiene la etapa gherkin bloqueante
  - [ ] 3.10 pruebas unitarias — generar/actualizar con test-gen (adversarial primero, happy path al final) en `packages/ui/tests/` con @vue/test-utils en happy-dom; cubren TODO el componente, presentacion incluida (decision del usuario: ningun componente sin probar, sin exencion de presentacion/UI; cobertura 80 % y mutacion 60 %, ADR 0012)
  - [ ] 3.11 doc-check — revisar/actualizar docs del flujo con docs-rewrite
- Conexiones: theme-first, gherkin-gen, test-gen, docs-rewrite (cada una citada en el paso correspondiente)
- Pipeline del increment: `npm run typecheck`, theme-check, gherkin y Vitest acotado a lo cambiado (`bossdream.json > testing`, ADR 0012)
- Criterio de aceptacion: todos los AC de US-045 verificables y verdes; sin colores, radios ni sombras quemados
- Verificacion funcional: navegador (flujo feliz y validaciones rutinarias con Playwright sobre el catalogo o la demo)
- Revision de planeacion: PENDIENTE (borrador generado desde la biblia: cada paso trae fuente y porque, pero no paso document-explorer ni revision adversarial)

### Increment 4: Hilo de comentarios (US-046) — cubre spec AC-046.1, AC-046.2, AC-046.3, AC-046.4
- Justificacion / fuentes: US-046 en `bossdream_projects/sistema-diseno-nebula/biblia/requerimientos.md:1091`. Dependencias declaradas: US-066 y los requisitos comunes de US-051 a US-057. Se entrega como increment propio porque cada US tiene criterios de aceptacion verificables de forma independiente.
- Pasos:
  - [ ] 4.1 Crear NebulaCommentThread como SFC `<script setup lang="ts">` en `packages/ui/src/components/` con estilos solo de variables de @nebula/tokens — theme-first · bossdream-coder · fuente: CLAUDE.md (Stack) y patron de `packages/ui/src/components/NButton.vue`; porque: la regla del equipo prohibe colores, radios y sombras quemados
  - [ ] 4.2 Implementar AC-046.1: NebulaCommentThread muestra comentarios con menciones, respuestas y adjuntos. — bossdream-coder · fuente: biblia/requerimientos.md:1104; porque: criterio de aceptacion de US-046
  - [ ] 4.3 Implementar AC-046.2: Los adjuntos de NebulaCommentThread vienen activados por defecto y pueden desactivarse. — bossdream-coder · fuente: biblia/requerimientos.md:1105; porque: criterio de aceptacion de US-046
  - [ ] 4.4 Implementar AC-046.3: NebulaCommentThread solo muestra estados y avisa con eventos; la aplicación guarda y persiste los adjuntos. — bossdream-coder · fuente: biblia/requerimientos.md:1106; porque: criterio de aceptacion de US-046
  - [ ] 4.5 Aplicar los requisitos comunes: modo comodo/compacto y objetivo tactil de 24 px (US-051, docs/adr/0004-modo-de-densidad-compacto.md), cifras tabulares (US-053, docs/adr/0005-cifras-tabulares.md), textos del diccionario inyectable (US-052, docs/adr/0008-internacionalizacion-inyectable.md), iconos Lucide (US-060, docs/adr/0007-iconografia-lucide-base-animateicons-opcional.md) y formato regional si aplica (US-070) — bossdream-coder · fuente: AC de US-046 que remite a US-051..057; porque: sin ellos el componente no cumple la definicion de terminado
  - [ ] 4.6 Accesibilidad WCAG 2.2 AA: roles, foco visible, teclado completo y nombres accesibles — bossdream-coder · mcp a11y · fuente: docs/adr/0010-accesibilidad-wcag-22-aa.md; porque: criterio comun de US-055
  - [ ] 4.7 Exportar NebulaCommentThread y sus tipos desde `packages/ui/src/index.ts` — bossdream-coder · fuente: packages/ui/src/index.ts:7-25 (un export por componente); porque: es la API publica (ADR 0009)
  - [ ] 4.8 Registrar el componente en el catalogo y su matriz de capturas — bossdream-coder · fuente: docs/adr/0013-catalogo-histoire-y-regresion-visual.md; porque: US-054 exige catalogo y regresion visual por componente (supuesto — verificar: el catalogo lo instala HITO-003)
  - [ ] 4.9 Validar el componente contra el checklist obligatorio de validacion (US-066) y dejar el resultado registrado — fuente: documento de checklist de HITO-001; porque: AC final de la US lo exige
  - [ ] 4.10 Escenarios Gherkin adversariales primero con @cubre por criterio — gherkin-gen · fuente: plans/_TEMPLATE/example.feature; porque: el pipeline tiene la etapa gherkin bloqueante
  - [ ] 4.11 pruebas unitarias — generar/actualizar con test-gen (adversarial primero, happy path al final) en `packages/ui/tests/` con @vue/test-utils en happy-dom; cubren TODO el componente, presentacion incluida (decision del usuario: ningun componente sin probar, sin exencion de presentacion/UI; cobertura 80 % y mutacion 60 %, ADR 0012)
  - [ ] 4.12 doc-check — revisar/actualizar docs del flujo con docs-rewrite
- Conexiones: theme-first, gherkin-gen, test-gen, docs-rewrite (cada una citada en el paso correspondiente)
- Pipeline del increment: `npm run typecheck`, theme-check, gherkin y Vitest acotado a lo cambiado (`bossdream.json > testing`, ADR 0012)
- Criterio de aceptacion: todos los AC de US-046 verificables y verdes; sin colores, radios ni sombras quemados
- Verificacion funcional: navegador (flujo feliz y validaciones rutinarias con Playwright sobre el catalogo o la demo)
- Revision de planeacion: PENDIENTE (borrador generado desde la biblia: cada paso trae fuente y porque, pero no paso document-explorer ni revision adversarial)

### Increment 5 (ultimo): QA Increment - cubre spec AC-043.1, AC-043.2, AC-043.3, AC-044.1, AC-044.2, AC-044.3, AC-044.4, AC-045.1, AC-045.2, AC-045.3, AC-046.1, AC-046.2, AC-046.3, AC-046.4
- Justificacion / fuentes: ultimo increment obligatorio de `/bossdream-plan`; QA profundo en `bossdream.json > qa.mode` = costoso.
- Pasos:
  - [ ] 5.1 ejecutar el skill `/qa-increment` (lo invoca el agente en `/bossdream-implement`, no el usuario): inventario de pruebas, QA Manager, `qa-run` en el modo de `bossdream.json > qa.mode`, Test Critic, re-verificacion — fuente: skills/qa-increment; porque: cierre de calidad del hito
  - [ ] 5.2 PRUEBAS SIMULTANEAS OBLIGATORIAS: el Test Inventory marca por caso si es paralelizable (sin estado compartido ni orden). se ejecutan en simultaneo, dentro de cada ejecutor (Vitest, Playwright, Stryker), todas las pruebas paralelizables: unitarias, Gherkin, accesibilidad, regresion visual y mutacion por archivo independiente; `qa-run` en modo costoso sigue recorriendo los casos obligatorios uno por uno y ninguno se omite. Solo se serializa con justificacion escrita — fuente: instruccion del usuario en `/bossdream-plan`; porque: se esta probando la capacidad de multitesting simultaneo
  - [ ] 5.3 el Reporte de Desarrollo incluye la tabla «paralelo / serial / motivo» con tiempos de cada tanda — fuente: misma instruccion; porque: es la evidencia de que el multitesting funciono
- Conexiones: `qa-increment`, `qa-run`, `bossdream-qa-planner`, `bossdream-qa-auditor`
- Pipeline del increment: `test-checks` en verde con veredicto `QA VERDICT: ACCEPTED`
- Criterio de aceptacion: veredicto ACCEPTED sin razones abiertas y reporte con la tabla paralelo/serial; ninguna prueba paralelizable corrida en serie sin justificacion
- Verificacion funcional: la ejecuta `qa-run` (Playwright si hay UI, dbhub si hay datos)
- Revision de planeacion: PENDIENTE
