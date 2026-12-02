# Plan — HITO-009 Carcasa de aplicación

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

Convierte la carcasa de la demo en componentes de la librería: barra lateral, barra superior, pestañas de trabajo y contenedor de aplicación.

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

Un increment por US (US-024, US-025, US-026, US-027) y un QA Increment final. Cada increment es entregable y verificable por separado.

## Clasificacion

tipo: add-to-flow   ·   complejidad: large

## Investigacion (research-log)
| Pregunta | Tool/agente | Hallazgo | Como informo el plan |
|---|---|---|---|
| Que cubre el hito y que depende de que | Read biblia | US-024, US-025, US-026, US-027; dependencias en spec.md | Orden de increments |
| Estado actual de la libreria | Read packages/ui/src/index.ts:7-31 | 22 componentes y 4 graficas exportados con prefijo N | Convencion de nombres y solapes (ver Impacto) |
| Reglas vigentes de diseno | Read docs/adr/0004-0018 | ADR aceptados; los de cinco tonos y 44 px contradicen la biblia (entendimiento.md:146) | La biblia manda; correccion en HITO-001 |

## Impacto cross-flow
| Flujo afectado | Verificado con | ¿Choca? | Mitigacion |
|---|---|---|---|
| apps/demo/src/components/layout/* | Lectura: AppSidebar, AppTopbar, NavNode, TabStrip, navTree.ts | Sí: son el origen | La demo no cambia aquí; US-050 y US-069 en HITO-011 hacen la sustitución sin alias |

## Deuda tecnica (informativa, NO bloqueante)
| Ubicacion | Deuda | Impacto | Remediacion | Esfuerzo | ¿Se paga en este plan? |
|---|---|---|---|---|---|
| packages/ui/tests | Cobertura ≈13 % y mutacion ≈17 % (docs/ARCHITECTURE.md, ADR 0012) | Los umbrales no bloquean lo antiguo | HITO-003 y HITO-019 | alto | No, se cubre en HITO-003/019 |

## Decisiones (opcion elegida vs descartadas)
| Decision | Elegida | Descartadas + por que | ADR |
|---|---|---|---|
| Estado de pestañas y navegación | Los componentes reciben el árbol y las pestañas por props y emiten eventos; el estado vive en la aplicación | Mover el store workspace.ts a la librería (descartado: es estado de la demo, entendimiento §12) | ADR 0002 |

## Increments

### Increment 1: Barra lateral (US-024) — cubre spec AC-024.1, AC-024.2
- Justificacion / fuentes: US-024 en `bossdream_projects/sistema-diseno-nebula/biblia/requerimientos.md:611`. Dependencias declaradas: US-066 y los requisitos comunes de US-051 a US-057; AppSidebar y NavNode, piezas que hoy viven en la demo y que esta historia convierte en componente. Se entrega como increment propio porque cada US tiene criterios de aceptacion verificables de forma independiente.
- Pasos:
  - [ ] 1.1 Crear NebulaSidebar como SFC `<script setup lang="ts">` en `packages/ui/src/components/` con estilos solo de variables de @nebula/tokens — theme-first · bossdream-coder · fuente: CLAUDE.md (Stack) y patron de `packages/ui/src/components/NButton.vue`; porque: la regla del equipo prohibe colores, radios y sombras quemados
  - [ ] 1.2 Implementar AC-024.1: NebulaSidebar ofrece búsqueda, grupos y hasta tres niveles. — bossdream-coder · fuente: biblia/requerimientos.md:624; porque: criterio de aceptacion de US-024
  - [ ] 1.3 Aplicar los requisitos comunes: modo comodo/compacto y objetivo tactil de 24 px (US-051, docs/adr/0004-modo-de-densidad-compacto.md), cifras tabulares (US-053, docs/adr/0005-cifras-tabulares.md), textos del diccionario inyectable (US-052, docs/adr/0008-internacionalizacion-inyectable.md), iconos Lucide (US-060, docs/adr/0007-iconografia-lucide-base-animateicons-opcional.md) y formato regional si aplica (US-070) — bossdream-coder · fuente: AC de US-024 que remite a US-051..057; porque: sin ellos el componente no cumple la definicion de terminado
  - [ ] 1.4 Accesibilidad WCAG 2.2 AA: roles, foco visible, teclado completo y nombres accesibles — bossdream-coder · mcp a11y · fuente: docs/adr/0010-accesibilidad-wcag-22-aa.md; porque: criterio comun de US-055
  - [ ] 1.5 Exportar NebulaSidebar y sus tipos desde `packages/ui/src/index.ts` — bossdream-coder · fuente: packages/ui/src/index.ts:7-25 (un export por componente); porque: es la API publica (ADR 0009)
  - [ ] 1.6 Registrar el componente en el catalogo y su matriz de capturas — bossdream-coder · fuente: docs/adr/0013-catalogo-histoire-y-regresion-visual.md; porque: US-054 exige catalogo y regresion visual por componente (supuesto — verificar: el catalogo lo instala HITO-003)
  - [ ] 1.7 Validar el componente contra el checklist obligatorio de validacion (US-066) y dejar el resultado registrado — fuente: documento de checklist de HITO-001; porque: AC final de la US lo exige
  - [ ] 1.8 Escenarios Gherkin adversariales primero con @cubre por criterio — gherkin-gen · fuente: plans/_TEMPLATE/example.feature; porque: el pipeline tiene la etapa gherkin bloqueante
  - [ ] 1.9 pruebas unitarias — generar/actualizar con test-gen (adversarial primero, happy path al final) en `packages/ui/tests/` con @vue/test-utils en happy-dom; cubren TODO el componente, presentacion incluida (decision del usuario: ningun componente sin probar, sin exencion de presentacion/UI; cobertura 80 % y mutacion 60 %, ADR 0012)
  - [ ] 1.10 doc-check — revisar/actualizar docs del flujo con docs-rewrite
- Conexiones: theme-first, gherkin-gen, test-gen, docs-rewrite (cada una citada en el paso correspondiente)
- Pipeline del increment: `npm run typecheck`, theme-check, gherkin y Vitest acotado a lo cambiado (`bossdream.json > testing`, ADR 0012)
- Criterio de aceptacion: todos los AC de US-024 verificables y verdes; sin colores, radios ni sombras quemados
- Verificacion funcional: navegador (flujo feliz y validaciones rutinarias con Playwright sobre el catalogo o la demo)
- Revision de planeacion: PENDIENTE (borrador generado desde la biblia: cada paso trae fuente y porque, pero no paso document-explorer ni revision adversarial)

### Increment 2: Barra superior (US-025) — cubre spec AC-025.1, AC-025.2
- Justificacion / fuentes: US-025 en `bossdream_projects/sistema-diseno-nebula/biblia/requerimientos.md:631`. Dependencias declaradas: US-066 y los requisitos comunes de US-051 a US-057; AppTopbar, pieza que hoy vive en la demo y que esta historia convierte en componente. Se entrega como increment propio porque cada US tiene criterios de aceptacion verificables de forma independiente.
- Pasos:
  - [ ] 2.1 Crear NebulaTopbar como SFC `<script setup lang="ts">` en `packages/ui/src/components/` con estilos solo de variables de @nebula/tokens — theme-first · bossdream-coder · fuente: CLAUDE.md (Stack) y patron de `packages/ui/src/components/NButton.vue`; porque: la regla del equipo prohibe colores, radios y sombras quemados
  - [ ] 2.2 Implementar AC-025.1: NebulaTopbar ofrece migas, búsqueda contextual y acciones. — bossdream-coder · fuente: biblia/requerimientos.md:644; porque: criterio de aceptacion de US-025
  - [ ] 2.3 Aplicar los requisitos comunes: modo comodo/compacto y objetivo tactil de 24 px (US-051, docs/adr/0004-modo-de-densidad-compacto.md), cifras tabulares (US-053, docs/adr/0005-cifras-tabulares.md), textos del diccionario inyectable (US-052, docs/adr/0008-internacionalizacion-inyectable.md), iconos Lucide (US-060, docs/adr/0007-iconografia-lucide-base-animateicons-opcional.md) y formato regional si aplica (US-070) — bossdream-coder · fuente: AC de US-025 que remite a US-051..057; porque: sin ellos el componente no cumple la definicion de terminado
  - [ ] 2.4 Accesibilidad WCAG 2.2 AA: roles, foco visible, teclado completo y nombres accesibles — bossdream-coder · mcp a11y · fuente: docs/adr/0010-accesibilidad-wcag-22-aa.md; porque: criterio comun de US-055
  - [ ] 2.5 Exportar NebulaTopbar y sus tipos desde `packages/ui/src/index.ts` — bossdream-coder · fuente: packages/ui/src/index.ts:7-25 (un export por componente); porque: es la API publica (ADR 0009)
  - [ ] 2.6 Registrar el componente en el catalogo y su matriz de capturas — bossdream-coder · fuente: docs/adr/0013-catalogo-histoire-y-regresion-visual.md; porque: US-054 exige catalogo y regresion visual por componente (supuesto — verificar: el catalogo lo instala HITO-003)
  - [ ] 2.7 Validar el componente contra el checklist obligatorio de validacion (US-066) y dejar el resultado registrado — fuente: documento de checklist de HITO-001; porque: AC final de la US lo exige
  - [ ] 2.8 Escenarios Gherkin adversariales primero con @cubre por criterio — gherkin-gen · fuente: plans/_TEMPLATE/example.feature; porque: el pipeline tiene la etapa gherkin bloqueante
  - [ ] 2.9 pruebas unitarias — generar/actualizar con test-gen (adversarial primero, happy path al final) en `packages/ui/tests/` con @vue/test-utils en happy-dom; cubren TODO el componente, presentacion incluida (decision del usuario: ningun componente sin probar, sin exencion de presentacion/UI; cobertura 80 % y mutacion 60 %, ADR 0012)
  - [ ] 2.10 doc-check — revisar/actualizar docs del flujo con docs-rewrite
- Conexiones: theme-first, gherkin-gen, test-gen, docs-rewrite (cada una citada en el paso correspondiente)
- Pipeline del increment: `npm run typecheck`, theme-check, gherkin y Vitest acotado a lo cambiado (`bossdream.json > testing`, ADR 0012)
- Criterio de aceptacion: todos los AC de US-025 verificables y verdes; sin colores, radios ni sombras quemados
- Verificacion funcional: navegador (flujo feliz y validaciones rutinarias con Playwright sobre el catalogo o la demo)
- Revision de planeacion: PENDIENTE (borrador generado desde la biblia: cada paso trae fuente y porque, pero no paso document-explorer ni revision adversarial)

### Increment 3: Pestañas de trabajo (US-026) — cubre spec AC-026.1, AC-026.2
- Justificacion / fuentes: US-026 en `bossdream_projects/sistema-diseno-nebula/biblia/requerimientos.md:651`. Dependencias declaradas: US-066 y los requisitos comunes de US-051 a US-057; TabStrip, pieza que hoy vive en la demo y que esta historia convierte en componente. Se entrega como increment propio porque cada US tiene criterios de aceptacion verificables de forma independiente.
- Pasos:
  - [ ] 3.1 Crear NebulaTabStrip como SFC `<script setup lang="ts">` en `packages/ui/src/components/` con estilos solo de variables de @nebula/tokens — theme-first · bossdream-coder · fuente: CLAUDE.md (Stack) y patron de `packages/ui/src/components/NButton.vue`; porque: la regla del equipo prohibe colores, radios y sombras quemados
  - [ ] 3.2 Implementar AC-026.1: NebulaTabStrip muestra pestañas de trabajo con grupos ligados a su lista madre. — bossdream-coder · fuente: biblia/requerimientos.md:664; porque: criterio de aceptacion de US-026
  - [ ] 3.3 Aplicar los requisitos comunes: modo comodo/compacto y objetivo tactil de 24 px (US-051, docs/adr/0004-modo-de-densidad-compacto.md), cifras tabulares (US-053, docs/adr/0005-cifras-tabulares.md), textos del diccionario inyectable (US-052, docs/adr/0008-internacionalizacion-inyectable.md), iconos Lucide (US-060, docs/adr/0007-iconografia-lucide-base-animateicons-opcional.md) y formato regional si aplica (US-070) — bossdream-coder · fuente: AC de US-026 que remite a US-051..057; porque: sin ellos el componente no cumple la definicion de terminado
  - [ ] 3.4 Accesibilidad WCAG 2.2 AA: roles, foco visible, teclado completo y nombres accesibles — bossdream-coder · mcp a11y · fuente: docs/adr/0010-accesibilidad-wcag-22-aa.md; porque: criterio comun de US-055
  - [ ] 3.5 Exportar NebulaTabStrip y sus tipos desde `packages/ui/src/index.ts` — bossdream-coder · fuente: packages/ui/src/index.ts:7-25 (un export por componente); porque: es la API publica (ADR 0009)
  - [ ] 3.6 Registrar el componente en el catalogo y su matriz de capturas — bossdream-coder · fuente: docs/adr/0013-catalogo-histoire-y-regresion-visual.md; porque: US-054 exige catalogo y regresion visual por componente (supuesto — verificar: el catalogo lo instala HITO-003)
  - [ ] 3.7 Validar el componente contra el checklist obligatorio de validacion (US-066) y dejar el resultado registrado — fuente: documento de checklist de HITO-001; porque: AC final de la US lo exige
  - [ ] 3.8 Escenarios Gherkin adversariales primero con @cubre por criterio — gherkin-gen · fuente: plans/_TEMPLATE/example.feature; porque: el pipeline tiene la etapa gherkin bloqueante
  - [ ] 3.9 pruebas unitarias — generar/actualizar con test-gen (adversarial primero, happy path al final) en `packages/ui/tests/` con @vue/test-utils en happy-dom; cubren TODO el componente, presentacion incluida (decision del usuario: ningun componente sin probar, sin exencion de presentacion/UI; cobertura 80 % y mutacion 60 %, ADR 0012)
  - [ ] 3.10 doc-check — revisar/actualizar docs del flujo con docs-rewrite
- Conexiones: theme-first, gherkin-gen, test-gen, docs-rewrite (cada una citada en el paso correspondiente)
- Pipeline del increment: `npm run typecheck`, theme-check, gherkin y Vitest acotado a lo cambiado (`bossdream.json > testing`, ADR 0012)
- Criterio de aceptacion: todos los AC de US-026 verificables y verdes; sin colores, radios ni sombras quemados
- Verificacion funcional: navegador (flujo feliz y validaciones rutinarias con Playwright sobre el catalogo o la demo)
- Revision de planeacion: PENDIENTE (borrador generado desde la biblia: cada paso trae fuente y porque, pero no paso document-explorer ni revision adversarial)

### Increment 4: Contenedor de aplicación (US-027) — cubre spec AC-027.1, AC-027.2, AC-027.3, AC-027.4, AC-027.5
- Justificacion / fuentes: US-027 en `bossdream_projects/sistema-diseno-nebula/biblia/requerimientos.md:671`. Dependencias declaradas: US-066 y los requisitos comunes de US-051 a US-057; US-024 (la barra lateral que une el contenedor); US-025 (la barra superior que une el contenedor); US-026 (las pestañas que une el contenedor); la carcasa que hoy vive en la demo y que esta historia convierte en componente. Se entrega como increment propio porque cada US tiene criterios de aceptacion verificables de forma independiente.
- Pasos:
  - [ ] 4.1 Crear NebulaAppContainer como SFC `<script setup lang="ts">` en `packages/ui/src/components/` con estilos solo de variables de @nebula/tokens — theme-first · bossdream-coder · fuente: CLAUDE.md (Stack) y patron de `packages/ui/src/components/NButton.vue`; porque: la regla del equipo prohibe colores, radios y sombras quemados
  - [ ] 4.2 Implementar AC-027.1: NebulaAppContainer une la barra lateral, la barra superior y las pestañas. — bossdream-coder · fuente: biblia/requerimientos.md:684; porque: criterio de aceptacion de US-027
  - [ ] 4.3 Implementar AC-027.2: NebulaAppContainer ofrece espacios propios para el título y para el contenedor de módulos, donde se muestran las listas, los dashboards y el resto de la aplicación. — bossdream-coder · fuente: biblia/requerimientos.md:685; porque: criterio de aceptacion de US-027
  - [ ] 4.4 Implementar AC-027.3: NebulaAppContainer viene preconfigurado: al juntar NebulaSidebar, NebulaTopbar y NebulaTabStrip dentro del contenedor, quedan conectados sin configuración adicional. — bossdream-coder · fuente: biblia/requerimientos.md:686; porque: criterio de aceptacion de US-027
  - [ ] 4.5 Implementar AC-027.4: NebulaAppContainer tiene versión móvil. — bossdream-coder · fuente: biblia/requerimientos.md:687; porque: criterio de aceptacion de US-027
  - [ ] 4.6 Aplicar los requisitos comunes: modo comodo/compacto y objetivo tactil de 24 px (US-051, docs/adr/0004-modo-de-densidad-compacto.md), cifras tabulares (US-053, docs/adr/0005-cifras-tabulares.md), textos del diccionario inyectable (US-052, docs/adr/0008-internacionalizacion-inyectable.md), iconos Lucide (US-060, docs/adr/0007-iconografia-lucide-base-animateicons-opcional.md) y formato regional si aplica (US-070) — bossdream-coder · fuente: AC de US-027 que remite a US-051..057; porque: sin ellos el componente no cumple la definicion de terminado
  - [ ] 4.7 Accesibilidad WCAG 2.2 AA: roles, foco visible, teclado completo y nombres accesibles — bossdream-coder · mcp a11y · fuente: docs/adr/0010-accesibilidad-wcag-22-aa.md; porque: criterio comun de US-055
  - [ ] 4.8 Exportar NebulaAppContainer y sus tipos desde `packages/ui/src/index.ts` — bossdream-coder · fuente: packages/ui/src/index.ts:7-25 (un export por componente); porque: es la API publica (ADR 0009)
  - [ ] 4.9 Registrar el componente en el catalogo y su matriz de capturas — bossdream-coder · fuente: docs/adr/0013-catalogo-histoire-y-regresion-visual.md; porque: US-054 exige catalogo y regresion visual por componente (supuesto — verificar: el catalogo lo instala HITO-003)
  - [ ] 4.10 Validar el componente contra el checklist obligatorio de validacion (US-066) y dejar el resultado registrado — fuente: documento de checklist de HITO-001; porque: AC final de la US lo exige
  - [ ] 4.11 Escenarios Gherkin adversariales primero con @cubre por criterio — gherkin-gen · fuente: plans/_TEMPLATE/example.feature; porque: el pipeline tiene la etapa gherkin bloqueante
  - [ ] 4.12 pruebas unitarias — generar/actualizar con test-gen (adversarial primero, happy path al final) en `packages/ui/tests/` con @vue/test-utils en happy-dom; cubren TODO el componente, presentacion incluida (decision del usuario: ningun componente sin probar, sin exencion de presentacion/UI; cobertura 80 % y mutacion 60 %, ADR 0012)
  - [ ] 4.13 doc-check — revisar/actualizar docs del flujo con docs-rewrite
- Conexiones: theme-first, gherkin-gen, test-gen, docs-rewrite (cada una citada en el paso correspondiente)
- Pipeline del increment: `npm run typecheck`, theme-check, gherkin y Vitest acotado a lo cambiado (`bossdream.json > testing`, ADR 0012)
- Criterio de aceptacion: todos los AC de US-027 verificables y verdes; sin colores, radios ni sombras quemados
- Verificacion funcional: navegador (flujo feliz y validaciones rutinarias con Playwright sobre el catalogo o la demo)
- Revision de planeacion: PENDIENTE (borrador generado desde la biblia: cada paso trae fuente y porque, pero no paso document-explorer ni revision adversarial)

### Increment 5 (ultimo): QA Increment - cubre spec AC-024.1, AC-024.2, AC-025.1, AC-025.2, AC-026.1, AC-026.2, AC-027.1, AC-027.2, AC-027.3, AC-027.4, AC-027.5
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
