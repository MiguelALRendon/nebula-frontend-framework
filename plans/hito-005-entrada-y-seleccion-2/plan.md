# Plan — HITO-005 Entrada y selección II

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

Segunda mitad de FEAT-001: campo con búsqueda asíncrona, selección múltiple y etiquetas libres, selección jerárquica, valoración, código de verificación y carga de archivos.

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

Un increment por US (US-007, US-008, US-009, US-010, US-011) y un QA Increment final. Cada increment es entregable y verificable por separado.

## Clasificacion

tipo: add-to-flow   ·   complejidad: large

## Investigacion (research-log)
| Pregunta | Tool/agente | Hallazgo | Como informo el plan |
|---|---|---|---|
| Que cubre el hito y que depende de que | Read biblia | US-007, US-008, US-009, US-010, US-011; dependencias en spec.md | Orden de increments |
| Estado actual de la libreria | Read packages/ui/src/index.ts:7-31 | 22 componentes y 4 graficas exportados con prefijo N | Convencion de nombres y solapes (ver Impacto) |
| Reglas vigentes de diseno | Read docs/adr/0004-0018 | ADR aceptados; los de cinco tonos y 44 px contradicen la biblia (entendimiento.md:146) | La biblia manda; correccion en HITO-001 |

## Impacto cross-flow
| Flujo afectado | Verificado con | ¿Choca? | Mitigacion |
|---|---|---|---|
| NObjectPicker y NSelect existentes | lectura de index.ts | Posible solape funcional | Documentar en el catálogo cuándo usar cada uno |

## Deuda tecnica (informativa, NO bloqueante)
| Ubicacion | Deuda | Impacto | Remediacion | Esfuerzo | ¿Se paga en este plan? |
|---|---|---|---|---|---|
| packages/ui/tests | Cobertura ≈13 % y mutacion ≈17 % (docs/ARCHITECTURE.md, ADR 0012) | Los umbrales no bloquean lo antiguo | HITO-003 y HITO-019 | alto | No, se cubre en HITO-003/019 |

## Decisiones (opcion elegida vs descartadas)
| Decision | Elegida | Descartadas + por que | ADR |
|---|---|---|---|
| Búsqueda asíncrona | El componente no conoce la fuente: recibe una función de carga por prop y gestiona estados de carga/vacío/error | Cliente HTTP incluido (descartado: la librería no conoce el backend, ADR 0002) | ADR 0002 |

## Increments

### Increment 1: Campo con búsqueda asíncrona (US-007) — cubre spec AC-007.1, AC-007.2, AC-007.3, AC-007.4
- Justificacion / fuentes: US-007 en `bossdream_projects/sistema-diseno-nebula/biblia/requerimientos.md:245`. Dependencias declaradas: US-066 y los requisitos comunes de US-051 a US-057. Se entrega como increment propio porque cada US tiene criterios de aceptacion verificables de forma independiente.
- Pasos:
  - [ ] 1.1 Crear NebulaCombobox como SFC `<script setup lang="ts">` en `packages/ui/src/components/` con estilos solo de variables de @nebula/tokens — theme-first · bossdream-coder · fuente: CLAUDE.md (Stack) y patron de `packages/ui/src/components/NButton.vue`; porque: la regla del equipo prohibe colores, radios y sombras quemados
  - [ ] 1.2 Implementar AC-007.1: NebulaCombobox permite buscar de forma asíncrona, cargar los resultados de forma diferida y ofrece «crear nuevo». — bossdream-coder · fuente: biblia/requerimientos.md:258; porque: criterio de aceptacion de US-007
  - [ ] 1.3 Implementar AC-007.2: La búsqueda asíncrona de NebulaCombobox viene activada por defecto y puede desactivarse. — bossdream-coder · fuente: biblia/requerimientos.md:259; porque: criterio de aceptacion de US-007
  - [ ] 1.4 Implementar AC-007.3: NebulaCombobox solo muestra estados y avisa con eventos; la aplicación obtiene los datos. — bossdream-coder · fuente: biblia/requerimientos.md:260; porque: criterio de aceptacion de US-007
  - [ ] 1.5 Aplicar los requisitos comunes: modo comodo/compacto y objetivo tactil de 24 px (US-051, docs/adr/0004-modo-de-densidad-compacto.md), cifras tabulares (US-053, docs/adr/0005-cifras-tabulares.md), textos del diccionario inyectable (US-052, docs/adr/0008-internacionalizacion-inyectable.md), iconos Lucide (US-060, docs/adr/0007-iconografia-lucide-base-animateicons-opcional.md) y formato regional si aplica (US-070) — bossdream-coder · fuente: AC de US-007 que remite a US-051..057; porque: sin ellos el componente no cumple la definicion de terminado
  - [ ] 1.6 Accesibilidad WCAG 2.2 AA: roles, foco visible, teclado completo y nombres accesibles — bossdream-coder · mcp a11y · fuente: docs/adr/0010-accesibilidad-wcag-22-aa.md; porque: criterio comun de US-055
  - [ ] 1.7 Exportar NebulaCombobox y sus tipos desde `packages/ui/src/index.ts` — bossdream-coder · fuente: packages/ui/src/index.ts:7-25 (un export por componente); porque: es la API publica (ADR 0009)
  - [ ] 1.8 Registrar el componente en el catalogo y su matriz de capturas — bossdream-coder · fuente: docs/adr/0013-catalogo-histoire-y-regresion-visual.md; porque: US-054 exige catalogo y regresion visual por componente (supuesto — verificar: el catalogo lo instala HITO-003)
  - [ ] 1.9 Validar el componente contra el checklist obligatorio de validacion (US-066) y dejar el resultado registrado — fuente: documento de checklist de HITO-001; porque: AC final de la US lo exige
  - [ ] 1.10 Escenarios Gherkin adversariales primero con @cubre por criterio — gherkin-gen · fuente: plans/_TEMPLATE/example.feature; porque: el pipeline tiene la etapa gherkin bloqueante
  - [ ] 1.11 pruebas unitarias — generar/actualizar con test-gen (adversarial primero, happy path al final) en `packages/ui/tests/` con @vue/test-utils en happy-dom; cubren TODO el componente, presentacion incluida (decision del usuario: ningun componente sin probar, sin exencion de presentacion/UI; cobertura 80 % y mutacion 60 %, ADR 0012)
  - [ ] 1.12 doc-check — revisar/actualizar docs del flujo con docs-rewrite
- Conexiones: theme-first, gherkin-gen, test-gen, docs-rewrite (cada una citada en el paso correspondiente)
- Pipeline del increment: `npm run typecheck`, theme-check, gherkin y Vitest acotado a lo cambiado (`bossdream.json > testing`, ADR 0012)
- Criterio de aceptacion: todos los AC de US-007 verificables y verdes; sin colores, radios ni sombras quemados
- Verificacion funcional: navegador (flujo feliz y validaciones rutinarias con Playwright sobre el catalogo o la demo)
- Revision de planeacion: PENDIENTE (borrador generado desde la biblia: cada paso trae fuente y porque, pero no paso document-explorer ni revision adversarial)

### Increment 2: Selección múltiple y etiquetas libres (US-008) — cubre spec AC-008.1, AC-008.2, AC-008.3
- Justificacion / fuentes: US-008 en `bossdream_projects/sistema-diseno-nebula/biblia/requerimientos.md:267`. Dependencias declaradas: US-066 y los requisitos comunes de US-051 a US-057. Se entrega como increment propio porque cada US tiene criterios de aceptacion verificables de forma independiente.
- Pasos:
  - [ ] 2.1 Crear NebulaMultiSelect, NebulaTagInput como SFC `<script setup lang="ts">` en `packages/ui/src/components/` con estilos solo de variables de @nebula/tokens — theme-first · bossdream-coder · fuente: CLAUDE.md (Stack) y patron de `packages/ui/src/components/NButton.vue`; porque: la regla del equipo prohibe colores, radios y sombras quemados
  - [ ] 2.2 Implementar AC-008.1: NebulaMultiSelect permite elegir varios valores, los muestra como etiquetas y ofrece búsqueda interna. — bossdream-coder · fuente: biblia/requerimientos.md:280; porque: criterio de aceptacion de US-008
  - [ ] 2.3 Implementar AC-008.2: NebulaTagInput permite escribir etiquetas libres con Enter, acepta el pegado de varias etiquetas y las valida. — bossdream-coder · fuente: biblia/requerimientos.md:281; porque: criterio de aceptacion de US-008
  - [ ] 2.4 Aplicar los requisitos comunes: modo comodo/compacto y objetivo tactil de 24 px (US-051, docs/adr/0004-modo-de-densidad-compacto.md), cifras tabulares (US-053, docs/adr/0005-cifras-tabulares.md), textos del diccionario inyectable (US-052, docs/adr/0008-internacionalizacion-inyectable.md), iconos Lucide (US-060, docs/adr/0007-iconografia-lucide-base-animateicons-opcional.md) y formato regional si aplica (US-070) — bossdream-coder · fuente: AC de US-008 que remite a US-051..057; porque: sin ellos el componente no cumple la definicion de terminado
  - [ ] 2.5 Accesibilidad WCAG 2.2 AA: roles, foco visible, teclado completo y nombres accesibles — bossdream-coder · mcp a11y · fuente: docs/adr/0010-accesibilidad-wcag-22-aa.md; porque: criterio comun de US-055
  - [ ] 2.6 Exportar NebulaMultiSelect, NebulaTagInput y sus tipos desde `packages/ui/src/index.ts` — bossdream-coder · fuente: packages/ui/src/index.ts:7-25 (un export por componente); porque: es la API publica (ADR 0009)
  - [ ] 2.7 Registrar el componente en el catalogo y su matriz de capturas — bossdream-coder · fuente: docs/adr/0013-catalogo-histoire-y-regresion-visual.md; porque: US-054 exige catalogo y regresion visual por componente (supuesto — verificar: el catalogo lo instala HITO-003)
  - [ ] 2.8 Validar el componente contra el checklist obligatorio de validacion (US-066) y dejar el resultado registrado — fuente: documento de checklist de HITO-001; porque: AC final de la US lo exige
  - [ ] 2.9 Escenarios Gherkin adversariales primero con @cubre por criterio — gherkin-gen · fuente: plans/_TEMPLATE/example.feature; porque: el pipeline tiene la etapa gherkin bloqueante
  - [ ] 2.10 pruebas unitarias — generar/actualizar con test-gen (adversarial primero, happy path al final) en `packages/ui/tests/` con @vue/test-utils en happy-dom; cubren TODO el componente, presentacion incluida (decision del usuario: ningun componente sin probar, sin exencion de presentacion/UI; cobertura 80 % y mutacion 60 %, ADR 0012)
  - [ ] 2.11 doc-check — revisar/actualizar docs del flujo con docs-rewrite
- Conexiones: theme-first, gherkin-gen, test-gen, docs-rewrite (cada una citada en el paso correspondiente)
- Pipeline del increment: `npm run typecheck`, theme-check, gherkin y Vitest acotado a lo cambiado (`bossdream.json > testing`, ADR 0012)
- Criterio de aceptacion: todos los AC de US-008 verificables y verdes; sin colores, radios ni sombras quemados
- Verificacion funcional: navegador (flujo feliz y validaciones rutinarias con Playwright sobre el catalogo o la demo)
- Revision de planeacion: PENDIENTE (borrador generado desde la biblia: cada paso trae fuente y porque, pero no paso document-explorer ni revision adversarial)

### Increment 3: Selección jerárquica por niveles (US-009) — cubre spec AC-009.1, AC-009.2
- Justificacion / fuentes: US-009 en `bossdream_projects/sistema-diseno-nebula/biblia/requerimientos.md:288`. Dependencias declaradas: US-066 y los requisitos comunes de US-051 a US-057. Se entrega como increment propio porque cada US tiene criterios de aceptacion verificables de forma independiente.
- Pasos:
  - [ ] 3.1 Crear NebulaCascader como SFC `<script setup lang="ts">` en `packages/ui/src/components/` con estilos solo de variables de @nebula/tokens — theme-first · bossdream-coder · fuente: CLAUDE.md (Stack) y patron de `packages/ui/src/components/NButton.vue`; porque: la regla del equipo prohibe colores, radios y sombras quemados
  - [ ] 3.2 Implementar AC-009.1: NebulaCascader permite elegir un valor recorriendo niveles, por ejemplo país, estado y ciudad. — bossdream-coder · fuente: biblia/requerimientos.md:301; porque: criterio de aceptacion de US-009
  - [ ] 3.3 Aplicar los requisitos comunes: modo comodo/compacto y objetivo tactil de 24 px (US-051, docs/adr/0004-modo-de-densidad-compacto.md), cifras tabulares (US-053, docs/adr/0005-cifras-tabulares.md), textos del diccionario inyectable (US-052, docs/adr/0008-internacionalizacion-inyectable.md), iconos Lucide (US-060, docs/adr/0007-iconografia-lucide-base-animateicons-opcional.md) y formato regional si aplica (US-070) — bossdream-coder · fuente: AC de US-009 que remite a US-051..057; porque: sin ellos el componente no cumple la definicion de terminado
  - [ ] 3.4 Accesibilidad WCAG 2.2 AA: roles, foco visible, teclado completo y nombres accesibles — bossdream-coder · mcp a11y · fuente: docs/adr/0010-accesibilidad-wcag-22-aa.md; porque: criterio comun de US-055
  - [ ] 3.5 Exportar NebulaCascader y sus tipos desde `packages/ui/src/index.ts` — bossdream-coder · fuente: packages/ui/src/index.ts:7-25 (un export por componente); porque: es la API publica (ADR 0009)
  - [ ] 3.6 Registrar el componente en el catalogo y su matriz de capturas — bossdream-coder · fuente: docs/adr/0013-catalogo-histoire-y-regresion-visual.md; porque: US-054 exige catalogo y regresion visual por componente (supuesto — verificar: el catalogo lo instala HITO-003)
  - [ ] 3.7 Validar el componente contra el checklist obligatorio de validacion (US-066) y dejar el resultado registrado — fuente: documento de checklist de HITO-001; porque: AC final de la US lo exige
  - [ ] 3.8 Escenarios Gherkin adversariales primero con @cubre por criterio — gherkin-gen · fuente: plans/_TEMPLATE/example.feature; porque: el pipeline tiene la etapa gherkin bloqueante
  - [ ] 3.9 pruebas unitarias — generar/actualizar con test-gen (adversarial primero, happy path al final) en `packages/ui/tests/` con @vue/test-utils en happy-dom; cubren TODO el componente, presentacion incluida (decision del usuario: ningun componente sin probar, sin exencion de presentacion/UI; cobertura 80 % y mutacion 60 %, ADR 0012)
  - [ ] 3.10 doc-check — revisar/actualizar docs del flujo con docs-rewrite
- Conexiones: theme-first, gherkin-gen, test-gen, docs-rewrite (cada una citada en el paso correspondiente)
- Pipeline del increment: `npm run typecheck`, theme-check, gherkin y Vitest acotado a lo cambiado (`bossdream.json > testing`, ADR 0012)
- Criterio de aceptacion: todos los AC de US-009 verificables y verdes; sin colores, radios ni sombras quemados
- Verificacion funcional: navegador (flujo feliz y validaciones rutinarias con Playwright sobre el catalogo o la demo)
- Revision de planeacion: PENDIENTE (borrador generado desde la biblia: cada paso trae fuente y porque, pero no paso document-explorer ni revision adversarial)

### Increment 4: Valoración y código de verificación (US-010) — cubre spec AC-010.1, AC-010.2, AC-010.3
- Justificacion / fuentes: US-010 en `bossdream_projects/sistema-diseno-nebula/biblia/requerimientos.md:308`. Dependencias declaradas: US-066 y los requisitos comunes de US-051 a US-057. Se entrega como increment propio porque cada US tiene criterios de aceptacion verificables de forma independiente.
- Pasos:
  - [ ] 4.1 Crear NebulaRating, NebulaOtpInput como SFC `<script setup lang="ts">` en `packages/ui/src/components/` con estilos solo de variables de @nebula/tokens — theme-first · bossdream-coder · fuente: CLAUDE.md (Stack) y patron de `packages/ui/src/components/NButton.vue`; porque: la regla del equipo prohibe colores, radios y sombras quemados
  - [ ] 4.2 Implementar AC-010.1: NebulaRating permite dar una valoración por estrellas o por niveles, y se maneja con teclado. — bossdream-coder · fuente: biblia/requerimientos.md:321; porque: criterio de aceptacion de US-010
  - [ ] 4.3 Implementar AC-010.2: NebulaOtpInput permite capturar un código de verificación por casillas, con avance automático. — bossdream-coder · fuente: biblia/requerimientos.md:322; porque: criterio de aceptacion de US-010
  - [ ] 4.4 Aplicar los requisitos comunes: modo comodo/compacto y objetivo tactil de 24 px (US-051, docs/adr/0004-modo-de-densidad-compacto.md), cifras tabulares (US-053, docs/adr/0005-cifras-tabulares.md), textos del diccionario inyectable (US-052, docs/adr/0008-internacionalizacion-inyectable.md), iconos Lucide (US-060, docs/adr/0007-iconografia-lucide-base-animateicons-opcional.md) y formato regional si aplica (US-070) — bossdream-coder · fuente: AC de US-010 que remite a US-051..057; porque: sin ellos el componente no cumple la definicion de terminado
  - [ ] 4.5 Accesibilidad WCAG 2.2 AA: roles, foco visible, teclado completo y nombres accesibles — bossdream-coder · mcp a11y · fuente: docs/adr/0010-accesibilidad-wcag-22-aa.md; porque: criterio comun de US-055
  - [ ] 4.6 Exportar NebulaRating, NebulaOtpInput y sus tipos desde `packages/ui/src/index.ts` — bossdream-coder · fuente: packages/ui/src/index.ts:7-25 (un export por componente); porque: es la API publica (ADR 0009)
  - [ ] 4.7 Registrar el componente en el catalogo y su matriz de capturas — bossdream-coder · fuente: docs/adr/0013-catalogo-histoire-y-regresion-visual.md; porque: US-054 exige catalogo y regresion visual por componente (supuesto — verificar: el catalogo lo instala HITO-003)
  - [ ] 4.8 Validar el componente contra el checklist obligatorio de validacion (US-066) y dejar el resultado registrado — fuente: documento de checklist de HITO-001; porque: AC final de la US lo exige
  - [ ] 4.9 Escenarios Gherkin adversariales primero con @cubre por criterio — gherkin-gen · fuente: plans/_TEMPLATE/example.feature; porque: el pipeline tiene la etapa gherkin bloqueante
  - [ ] 4.10 pruebas unitarias — generar/actualizar con test-gen (adversarial primero, happy path al final) en `packages/ui/tests/` con @vue/test-utils en happy-dom; cubren TODO el componente, presentacion incluida (decision del usuario: ningun componente sin probar, sin exencion de presentacion/UI; cobertura 80 % y mutacion 60 %, ADR 0012)
  - [ ] 4.11 doc-check — revisar/actualizar docs del flujo con docs-rewrite
- Conexiones: theme-first, gherkin-gen, test-gen, docs-rewrite (cada una citada en el paso correspondiente)
- Pipeline del increment: `npm run typecheck`, theme-check, gherkin y Vitest acotado a lo cambiado (`bossdream.json > testing`, ADR 0012)
- Criterio de aceptacion: todos los AC de US-010 verificables y verdes; sin colores, radios ni sombras quemados
- Verificacion funcional: navegador (flujo feliz y validaciones rutinarias con Playwright sobre el catalogo o la demo)
- Revision de planeacion: PENDIENTE (borrador generado desde la biblia: cada paso trae fuente y porque, pero no paso document-explorer ni revision adversarial)

### Increment 5: Carga de archivos (US-011) — cubre spec AC-011.1, AC-011.2, AC-011.3, AC-011.4
- Justificacion / fuentes: US-011 en `bossdream_projects/sistema-diseno-nebula/biblia/requerimientos.md:329`. Dependencias declaradas: US-066 y los requisitos comunes de US-051 a US-057. Se entrega como increment propio porque cada US tiene criterios de aceptacion verificables de forma independiente.
- Pasos:
  - [ ] 5.1 Crear NebulaFileUpload como SFC `<script setup lang="ts">` en `packages/ui/src/components/` con estilos solo de variables de @nebula/tokens — theme-first · bossdream-coder · fuente: CLAUDE.md (Stack) y patron de `packages/ui/src/components/NButton.vue`; porque: la regla del equipo prohibe colores, radios y sombras quemados
  - [ ] 5.2 Implementar AC-011.1: NebulaFileUpload ofrece una zona de arrastre, la lista de archivos, el progreso, los tipos permitidos y el tamaño máximo. — bossdream-coder · fuente: biblia/requerimientos.md:342; porque: criterio de aceptacion de US-011
  - [ ] 5.3 Implementar AC-011.2: Las funciones por defecto de NebulaFileUpload vienen activadas y pueden desactivarse. — bossdream-coder · fuente: biblia/requerimientos.md:343; porque: criterio de aceptacion de US-011
  - [ ] 5.4 Implementar AC-011.3: NebulaFileUpload solo muestra estados y avisa con eventos; la aplicación envía, guarda y persiste los archivos. — bossdream-coder · fuente: biblia/requerimientos.md:344; porque: criterio de aceptacion de US-011
  - [ ] 5.5 Aplicar los requisitos comunes: modo comodo/compacto y objetivo tactil de 24 px (US-051, docs/adr/0004-modo-de-densidad-compacto.md), cifras tabulares (US-053, docs/adr/0005-cifras-tabulares.md), textos del diccionario inyectable (US-052, docs/adr/0008-internacionalizacion-inyectable.md), iconos Lucide (US-060, docs/adr/0007-iconografia-lucide-base-animateicons-opcional.md) y formato regional si aplica (US-070) — bossdream-coder · fuente: AC de US-011 que remite a US-051..057; porque: sin ellos el componente no cumple la definicion de terminado
  - [ ] 5.6 Accesibilidad WCAG 2.2 AA: roles, foco visible, teclado completo y nombres accesibles — bossdream-coder · mcp a11y · fuente: docs/adr/0010-accesibilidad-wcag-22-aa.md; porque: criterio comun de US-055
  - [ ] 5.7 Exportar NebulaFileUpload y sus tipos desde `packages/ui/src/index.ts` — bossdream-coder · fuente: packages/ui/src/index.ts:7-25 (un export por componente); porque: es la API publica (ADR 0009)
  - [ ] 5.8 Registrar el componente en el catalogo y su matriz de capturas — bossdream-coder · fuente: docs/adr/0013-catalogo-histoire-y-regresion-visual.md; porque: US-054 exige catalogo y regresion visual por componente (supuesto — verificar: el catalogo lo instala HITO-003)
  - [ ] 5.9 Validar el componente contra el checklist obligatorio de validacion (US-066) y dejar el resultado registrado — fuente: documento de checklist de HITO-001; porque: AC final de la US lo exige
  - [ ] 5.10 Escenarios Gherkin adversariales primero con @cubre por criterio — gherkin-gen · fuente: plans/_TEMPLATE/example.feature; porque: el pipeline tiene la etapa gherkin bloqueante
  - [ ] 5.11 pruebas unitarias — generar/actualizar con test-gen (adversarial primero, happy path al final) en `packages/ui/tests/` con @vue/test-utils en happy-dom; cubren TODO el componente, presentacion incluida (decision del usuario: ningun componente sin probar, sin exencion de presentacion/UI; cobertura 80 % y mutacion 60 %, ADR 0012)
  - [ ] 5.12 doc-check — revisar/actualizar docs del flujo con docs-rewrite
- Conexiones: theme-first, gherkin-gen, test-gen, docs-rewrite (cada una citada en el paso correspondiente)
- Pipeline del increment: `npm run typecheck`, theme-check, gherkin y Vitest acotado a lo cambiado (`bossdream.json > testing`, ADR 0012)
- Criterio de aceptacion: todos los AC de US-011 verificables y verdes; sin colores, radios ni sombras quemados
- Verificacion funcional: navegador (flujo feliz y validaciones rutinarias con Playwright sobre el catalogo o la demo)
- Revision de planeacion: PENDIENTE (borrador generado desde la biblia: cada paso trae fuente y porque, pero no paso document-explorer ni revision adversarial)

### Increment 6 (ultimo): QA Increment - cubre spec AC-007.1, AC-007.2, AC-007.3, AC-007.4, AC-008.1, AC-008.2, AC-008.3, AC-009.1, AC-009.2, AC-010.1, AC-010.2, AC-010.3, AC-011.1, AC-011.2, AC-011.3, AC-011.4
- Justificacion / fuentes: ultimo increment obligatorio de `/bossdream-plan`; QA profundo en `bossdream.json > qa.mode` = costoso.
- Pasos:
  - [ ] 6.1 ejecutar el skill `/qa-increment` (lo invoca el agente en `/bossdream-implement`, no el usuario): inventario de pruebas, QA Manager, `qa-run` en el modo de `bossdream.json > qa.mode`, Test Critic, re-verificacion — fuente: skills/qa-increment; porque: cierre de calidad del hito
  - [ ] 6.2 PRUEBAS SIMULTANEAS OBLIGATORIAS: el Test Inventory marca por caso si es paralelizable (sin estado compartido ni orden). se ejecutan en simultaneo, dentro de cada ejecutor (Vitest, Playwright, Stryker), todas las pruebas paralelizables: unitarias, Gherkin, accesibilidad, regresion visual y mutacion por archivo independiente; `qa-run` en modo costoso sigue recorriendo los casos obligatorios uno por uno y ninguno se omite. Solo se serializa con justificacion escrita — fuente: instruccion del usuario en `/bossdream-plan`; porque: se esta probando la capacidad de multitesting simultaneo
  - [ ] 6.3 el Reporte de Desarrollo incluye la tabla «paralelo / serial / motivo» con tiempos de cada tanda — fuente: misma instruccion; porque: es la evidencia de que el multitesting funciono
- Conexiones: `qa-increment`, `qa-run`, `bossdream-qa-planner`, `bossdream-qa-auditor`
- Pipeline del increment: `test-checks` en verde con veredicto `QA VERDICT: ACCEPTED`
- Criterio de aceptacion: veredicto ACCEPTED sin razones abiertas y reporte con la tabla paralelo/serial; ninguna prueba paralelizable corrida en serie sin justificacion
- Verificacion funcional: la ejecuta `qa-run` (Playwright si hay UI, dbhub si hay datos)
- Revision de planeacion: PENDIENTE
