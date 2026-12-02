# Plan — HITO-004 Entrada y selección I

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

Primera mitad de FEAT-001: elección única y grupos de casillas, deslizadores, entradas numéricas, con máscara, búsqueda y área de texto, y selectores de fecha, hora y periodo.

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

Un increment por US (US-001, US-002, US-003, US-004, US-005, US-006) y un QA Increment final. Cada increment es entregable y verificable por separado.

## Clasificacion

tipo: add-to-flow   ·   complejidad: large

## Investigacion (research-log)
| Pregunta | Tool/agente | Hallazgo | Como informo el plan |
|---|---|---|---|
| Que cubre el hito y que depende de que | Read biblia | US-001, US-002, US-003, US-004, US-005, US-006; dependencias en spec.md | Orden de increments |
| Estado actual de la libreria | Read packages/ui/src/index.ts:7-31 | 22 componentes y 4 graficas exportados con prefijo N | Convencion de nombres y solapes (ver Impacto) |
| Reglas vigentes de diseno | Read docs/adr/0004-0018 | ADR aceptados; los de cinco tonos y 44 px contradicen la biblia (entendimiento.md:146) | La biblia manda; correccion en HITO-001 |

## Impacto cross-flow
| Flujo afectado | Verificado con | ¿Choca? | Mitigacion |
|---|---|---|---|
| packages/ui/src/index.ts | lectura: export plano por componente (index.ts:7-25) | No, solo se añaden exports | Un export nuevo por componente |
| Existentes NCheckbox, NSelect, NDatePicker | grep de nombres en index.ts | Posible: solape con NebulaCheckboxGroup y los selectores de fecha | Reutilizar NCheckbox/NDatePicker por composición; no duplicar (supuesto — verificar al implementar) |

## Deuda tecnica (informativa, NO bloqueante)
| Ubicacion | Deuda | Impacto | Remediacion | Esfuerzo | ¿Se paga en este plan? |
|---|---|---|---|---|---|
| packages/ui/tests | Cobertura ≈13 % y mutacion ≈17 % (docs/ARCHITECTURE.md, ADR 0012) | Los umbrales no bloquean lo antiguo | HITO-003 y HITO-019 | alto | No, se cubre en HITO-003/019 |

## Decisiones (opcion elegida vs descartadas)
| Decision | Elegida | Descartadas + por que | ADR |
|---|---|---|---|
| Convención de archivo y nombre | Nebula<Nombre>.vue en packages/ui/src/components/ con prefijo Nebula, según la biblia | Prefijo N como los existentes (NButton.vue): descartado, la biblia fija el prefijo Nebula (entendimiento y requerimientos, epic) | sin ADR: lo fija la biblia |

## Increments

### Increment 1: Elección única y grupos de casillas (US-001) — cubre spec AC-001.1, AC-001.2, AC-001.3
- Justificacion / fuentes: US-001 en `bossdream_projects/sistema-diseno-nebula/biblia/requerimientos.md:115`. Dependencias declaradas: US-066 y los requisitos comunes de US-051 a US-057. Se entrega como increment propio porque cada US tiene criterios de aceptacion verificables de forma independiente.
- Pasos:
  - [ ] 1.1 Crear NebulaRadio, NebulaRadioGroup, NebulaCheckboxGroup como SFC `<script setup lang="ts">` en `packages/ui/src/components/` con estilos solo de variables de @nebula/tokens — theme-first · bossdream-coder · fuente: CLAUDE.md (Stack) y patron de `packages/ui/src/components/NButton.vue`; porque: la regla del equipo prohibe colores, radios y sombras quemados
  - [ ] 1.2 Implementar AC-001.1: NebulaRadio y NebulaRadioGroup permiten elegir una sola opción entre pocas opciones, y la opción elegida se muestra hundida. — bossdream-coder · fuente: biblia/requerimientos.md:128; porque: criterio de aceptacion de US-001
  - [ ] 1.3 Implementar AC-001.2: NebulaCheckboxGroup muestra un grupo de casillas con la acción «seleccionar todos» y con el estado indeterminado. — bossdream-coder · fuente: biblia/requerimientos.md:129; porque: criterio de aceptacion de US-001
  - [ ] 1.4 Aplicar los requisitos comunes: modo comodo/compacto y objetivo tactil de 24 px (US-051, docs/adr/0004-modo-de-densidad-compacto.md), cifras tabulares (US-053, docs/adr/0005-cifras-tabulares.md), textos del diccionario inyectable (US-052, docs/adr/0008-internacionalizacion-inyectable.md), iconos Lucide (US-060, docs/adr/0007-iconografia-lucide-base-animateicons-opcional.md) y formato regional si aplica (US-070) — bossdream-coder · fuente: AC de US-001 que remite a US-051..057; porque: sin ellos el componente no cumple la definicion de terminado
  - [ ] 1.5 Accesibilidad WCAG 2.2 AA: roles, foco visible, teclado completo y nombres accesibles — bossdream-coder · mcp a11y · fuente: docs/adr/0010-accesibilidad-wcag-22-aa.md; porque: criterio comun de US-055
  - [ ] 1.6 Exportar NebulaRadio, NebulaRadioGroup, NebulaCheckboxGroup y sus tipos desde `packages/ui/src/index.ts` — bossdream-coder · fuente: packages/ui/src/index.ts:7-25 (un export por componente); porque: es la API publica (ADR 0009)
  - [ ] 1.7 Registrar el componente en el catalogo y su matriz de capturas — bossdream-coder · fuente: docs/adr/0013-catalogo-histoire-y-regresion-visual.md; porque: US-054 exige catalogo y regresion visual por componente (supuesto — verificar: el catalogo lo instala HITO-003)
  - [ ] 1.8 Validar el componente contra el checklist obligatorio de validacion (US-066) y dejar el resultado registrado — fuente: documento de checklist de HITO-001; porque: AC final de la US lo exige
  - [ ] 1.9 Escenarios Gherkin adversariales primero con @cubre por criterio — gherkin-gen · fuente: plans/_TEMPLATE/example.feature; porque: el pipeline tiene la etapa gherkin bloqueante
  - [ ] 1.10 pruebas unitarias — generar/actualizar con test-gen (adversarial primero, happy path al final) en `packages/ui/tests/` con @vue/test-utils en happy-dom; cubren TODO el componente, presentacion incluida (decision del usuario: ningun componente sin probar, sin exencion de presentacion/UI; cobertura 80 % y mutacion 60 %, ADR 0012)
  - [ ] 1.11 doc-check — revisar/actualizar docs del flujo con docs-rewrite
- Conexiones: theme-first, gherkin-gen, test-gen, docs-rewrite (cada una citada en el paso correspondiente)
- Pipeline del increment: `npm run typecheck`, theme-check, gherkin y Vitest acotado a lo cambiado (`bossdream.json > testing`, ADR 0012)
- Criterio de aceptacion: todos los AC de US-001 verificables y verdes; sin colores, radios ni sombras quemados
- Verificacion funcional: navegador (flujo feliz y validaciones rutinarias con Playwright sobre el catalogo o la demo)
- Revision de planeacion: PENDIENTE (borrador generado desde la biblia: cada paso trae fuente y porque, pero no paso document-explorer ni revision adversarial)

### Increment 2: Controles deslizantes (US-002) — cubre spec AC-002.1, AC-002.2, AC-002.3
- Justificacion / fuentes: US-002 en `bossdream_projects/sistema-diseno-nebula/biblia/requerimientos.md:136`. Dependencias declaradas: US-066 y los requisitos comunes de US-051 a US-057. Se entrega como increment propio porque cada US tiene criterios de aceptacion verificables de forma independiente.
- Pasos:
  - [ ] 2.1 Crear NebulaSlider, NebulaRangeSlider como SFC `<script setup lang="ts">` en `packages/ui/src/components/` con estilos solo de variables de @nebula/tokens — theme-first · bossdream-coder · fuente: CLAUDE.md (Stack) y patron de `packages/ui/src/components/NButton.vue`; porque: la regla del equipo prohibe colores, radios y sombras quemados
  - [ ] 2.2 Implementar AC-002.1: NebulaSlider permite fijar un valor numérico con riel hundido y perilla elevada, y se maneja con teclado y con marcas. — bossdream-coder · fuente: biblia/requerimientos.md:149; porque: criterio de aceptacion de US-002
  - [ ] 2.3 Implementar AC-002.2: NebulaRangeSlider permite fijar un rango con dos perillas, por ejemplo un precio mínimo y uno máximo. — bossdream-coder · fuente: biblia/requerimientos.md:150; porque: criterio de aceptacion de US-002
  - [ ] 2.4 Aplicar los requisitos comunes: modo comodo/compacto y objetivo tactil de 24 px (US-051, docs/adr/0004-modo-de-densidad-compacto.md), cifras tabulares (US-053, docs/adr/0005-cifras-tabulares.md), textos del diccionario inyectable (US-052, docs/adr/0008-internacionalizacion-inyectable.md), iconos Lucide (US-060, docs/adr/0007-iconografia-lucide-base-animateicons-opcional.md) y formato regional si aplica (US-070) — bossdream-coder · fuente: AC de US-002 que remite a US-051..057; porque: sin ellos el componente no cumple la definicion de terminado
  - [ ] 2.5 Accesibilidad WCAG 2.2 AA: roles, foco visible, teclado completo y nombres accesibles — bossdream-coder · mcp a11y · fuente: docs/adr/0010-accesibilidad-wcag-22-aa.md; porque: criterio comun de US-055
  - [ ] 2.6 Exportar NebulaSlider, NebulaRangeSlider y sus tipos desde `packages/ui/src/index.ts` — bossdream-coder · fuente: packages/ui/src/index.ts:7-25 (un export por componente); porque: es la API publica (ADR 0009)
  - [ ] 2.7 Registrar el componente en el catalogo y su matriz de capturas — bossdream-coder · fuente: docs/adr/0013-catalogo-histoire-y-regresion-visual.md; porque: US-054 exige catalogo y regresion visual por componente (supuesto — verificar: el catalogo lo instala HITO-003)
  - [ ] 2.8 Validar el componente contra el checklist obligatorio de validacion (US-066) y dejar el resultado registrado — fuente: documento de checklist de HITO-001; porque: AC final de la US lo exige
  - [ ] 2.9 Escenarios Gherkin adversariales primero con @cubre por criterio — gherkin-gen · fuente: plans/_TEMPLATE/example.feature; porque: el pipeline tiene la etapa gherkin bloqueante
  - [ ] 2.10 pruebas unitarias — generar/actualizar con test-gen (adversarial primero, happy path al final) en `packages/ui/tests/` con @vue/test-utils en happy-dom; cubren TODO el componente, presentacion incluida (decision del usuario: ningun componente sin probar, sin exencion de presentacion/UI; cobertura 80 % y mutacion 60 %, ADR 0012)
  - [ ] 2.11 doc-check — revisar/actualizar docs del flujo con docs-rewrite
- Conexiones: theme-first, gherkin-gen, test-gen, docs-rewrite (cada una citada en el paso correspondiente)
- Pipeline del increment: `npm run typecheck`, theme-check, gherkin y Vitest acotado a lo cambiado (`bossdream.json > testing`, ADR 0012)
- Criterio de aceptacion: todos los AC de US-002 verificables y verdes; sin colores, radios ni sombras quemados
- Verificacion funcional: navegador (flujo feliz y validaciones rutinarias con Playwright sobre el catalogo o la demo)
- Revision de planeacion: PENDIENTE (borrador generado desde la biblia: cada paso trae fuente y porque, pero no paso document-explorer ni revision adversarial)

### Increment 3: Entradas numéricas, de importe y de porcentaje (US-003) — cubre spec AC-003.1, AC-003.2, AC-003.3, AC-003.4
- Justificacion / fuentes: US-003 en `bossdream_projects/sistema-diseno-nebula/biblia/requerimientos.md:157`. Dependencias declaradas: US-066 y los requisitos comunes de US-051 a US-057. Se entrega como increment propio porque cada US tiene criterios de aceptacion verificables de forma independiente.
- Pasos:
  - [ ] 3.1 Crear NebulaNumberInput, NebulaCurrencyInput, NebulaPercentInput como SFC `<script setup lang="ts">` en `packages/ui/src/components/` con estilos solo de variables de @nebula/tokens — theme-first · bossdream-coder · fuente: CLAUDE.md (Stack) y patron de `packages/ui/src/components/NButton.vue`; porque: la regla del equipo prohibe colores, radios y sombras quemados
  - [ ] 3.2 Implementar AC-003.1: NebulaNumberInput permite capturar un número con botones circulares + y −, límites, paso y formato tabular. — bossdream-coder · fuente: biblia/requerimientos.md:170; porque: criterio de aceptacion de US-003
  - [ ] 3.3 Implementar AC-003.2: NebulaCurrencyInput permite capturar un importe con moneda, separadores y negativos con signo. — bossdream-coder · fuente: biblia/requerimientos.md:171; porque: criterio de aceptacion de US-003
  - [ ] 3.4 Implementar AC-003.3: NebulaPercentInput permite capturar un porcentaje acotado, con sufijo y paso configurable. — bossdream-coder · fuente: biblia/requerimientos.md:172; porque: criterio de aceptacion de US-003
  - [ ] 3.5 Aplicar los requisitos comunes: modo comodo/compacto y objetivo tactil de 24 px (US-051, docs/adr/0004-modo-de-densidad-compacto.md), cifras tabulares (US-053, docs/adr/0005-cifras-tabulares.md), textos del diccionario inyectable (US-052, docs/adr/0008-internacionalizacion-inyectable.md), iconos Lucide (US-060, docs/adr/0007-iconografia-lucide-base-animateicons-opcional.md) y formato regional si aplica (US-070) — bossdream-coder · fuente: AC de US-003 que remite a US-051..057; porque: sin ellos el componente no cumple la definicion de terminado
  - [ ] 3.6 Accesibilidad WCAG 2.2 AA: roles, foco visible, teclado completo y nombres accesibles — bossdream-coder · mcp a11y · fuente: docs/adr/0010-accesibilidad-wcag-22-aa.md; porque: criterio comun de US-055
  - [ ] 3.7 Exportar NebulaNumberInput, NebulaCurrencyInput, NebulaPercentInput y sus tipos desde `packages/ui/src/index.ts` — bossdream-coder · fuente: packages/ui/src/index.ts:7-25 (un export por componente); porque: es la API publica (ADR 0009)
  - [ ] 3.8 Registrar el componente en el catalogo y su matriz de capturas — bossdream-coder · fuente: docs/adr/0013-catalogo-histoire-y-regresion-visual.md; porque: US-054 exige catalogo y regresion visual por componente (supuesto — verificar: el catalogo lo instala HITO-003)
  - [ ] 3.9 Validar el componente contra el checklist obligatorio de validacion (US-066) y dejar el resultado registrado — fuente: documento de checklist de HITO-001; porque: AC final de la US lo exige
  - [ ] 3.10 Escenarios Gherkin adversariales primero con @cubre por criterio — gherkin-gen · fuente: plans/_TEMPLATE/example.feature; porque: el pipeline tiene la etapa gherkin bloqueante
  - [ ] 3.11 pruebas unitarias — generar/actualizar con test-gen (adversarial primero, happy path al final) en `packages/ui/tests/` con @vue/test-utils en happy-dom; cubren TODO el componente, presentacion incluida (decision del usuario: ningun componente sin probar, sin exencion de presentacion/UI; cobertura 80 % y mutacion 60 %, ADR 0012)
  - [ ] 3.12 doc-check — revisar/actualizar docs del flujo con docs-rewrite
- Conexiones: theme-first, gherkin-gen, test-gen, docs-rewrite (cada una citada en el paso correspondiente)
- Pipeline del increment: `npm run typecheck`, theme-check, gherkin y Vitest acotado a lo cambiado (`bossdream.json > testing`, ADR 0012)
- Criterio de aceptacion: todos los AC de US-003 verificables y verdes; sin colores, radios ni sombras quemados
- Verificacion funcional: navegador (flujo feliz y validaciones rutinarias con Playwright sobre el catalogo o la demo)
- Revision de planeacion: PENDIENTE (borrador generado desde la biblia: cada paso trae fuente y porque, pero no paso document-explorer ni revision adversarial)

### Increment 4: Entradas con máscara y de contraseña (US-004) — cubre spec AC-004.1, AC-004.2, AC-004.3, AC-004.4
- Justificacion / fuentes: US-004 en `bossdream_projects/sistema-diseno-nebula/biblia/requerimientos.md:179`. Dependencias declaradas: US-066 y los requisitos comunes de US-051 a US-057; US-070 (los formatos regionales que usa la máscara). Se entrega como increment propio porque cada US tiene criterios de aceptacion verificables de forma independiente.
- Pasos:
  - [ ] 4.1 Crear NebulaMaskedInput, NebulaPasswordInput como SFC `<script setup lang="ts">` en `packages/ui/src/components/` con estilos solo de variables de @nebula/tokens — theme-first · bossdream-coder · fuente: CLAUDE.md (Stack) y patron de `packages/ui/src/components/NButton.vue`; porque: la regla del equipo prohibe colores, radios y sombras quemados
  - [ ] 4.2 Implementar AC-004.1: NebulaMaskedInput permite capturar texto con máscara, por ejemplo teléfono, RFC, CLABE o folios, y valida el formato. — bossdream-coder · fuente: biblia/requerimientos.md:192; porque: criterio de aceptacion de US-004
  - [ ] 4.3 Implementar AC-004.2: NebulaMaskedInput usa por defecto el formato regional de México, admite los de Estados Unidos y Canadá y acepta los de otros países desde el archivo de configuración de formatos regionales de US-070. — bossdream-coder · fuente: biblia/requerimientos.md:193; porque: criterio de aceptacion de US-004
  - [ ] 4.4 Implementar AC-004.3: NebulaPasswordInput permite mostrar y ocultar la contraseña e indica su fortaleza. — bossdream-coder · fuente: biblia/requerimientos.md:194; porque: criterio de aceptacion de US-004
  - [ ] 4.5 Aplicar los requisitos comunes: modo comodo/compacto y objetivo tactil de 24 px (US-051, docs/adr/0004-modo-de-densidad-compacto.md), cifras tabulares (US-053, docs/adr/0005-cifras-tabulares.md), textos del diccionario inyectable (US-052, docs/adr/0008-internacionalizacion-inyectable.md), iconos Lucide (US-060, docs/adr/0007-iconografia-lucide-base-animateicons-opcional.md) y formato regional si aplica (US-070) — bossdream-coder · fuente: AC de US-004 que remite a US-051..057; porque: sin ellos el componente no cumple la definicion de terminado
  - [ ] 4.6 Accesibilidad WCAG 2.2 AA: roles, foco visible, teclado completo y nombres accesibles — bossdream-coder · mcp a11y · fuente: docs/adr/0010-accesibilidad-wcag-22-aa.md; porque: criterio comun de US-055
  - [ ] 4.7 Exportar NebulaMaskedInput, NebulaPasswordInput y sus tipos desde `packages/ui/src/index.ts` — bossdream-coder · fuente: packages/ui/src/index.ts:7-25 (un export por componente); porque: es la API publica (ADR 0009)
  - [ ] 4.8 Registrar el componente en el catalogo y su matriz de capturas — bossdream-coder · fuente: docs/adr/0013-catalogo-histoire-y-regresion-visual.md; porque: US-054 exige catalogo y regresion visual por componente (supuesto — verificar: el catalogo lo instala HITO-003)
  - [ ] 4.9 Validar el componente contra el checklist obligatorio de validacion (US-066) y dejar el resultado registrado — fuente: documento de checklist de HITO-001; porque: AC final de la US lo exige
  - [ ] 4.10 Escenarios Gherkin adversariales primero con @cubre por criterio — gherkin-gen · fuente: plans/_TEMPLATE/example.feature; porque: el pipeline tiene la etapa gherkin bloqueante
  - [ ] 4.11 pruebas unitarias — generar/actualizar con test-gen (adversarial primero, happy path al final) en `packages/ui/tests/` con @vue/test-utils en happy-dom; cubren TODO el componente, presentacion incluida (decision del usuario: ningun componente sin probar, sin exencion de presentacion/UI; cobertura 80 % y mutacion 60 %, ADR 0012)
  - [ ] 4.12 doc-check — revisar/actualizar docs del flujo con docs-rewrite
- Conexiones: theme-first, gherkin-gen, test-gen, docs-rewrite (cada una citada en el paso correspondiente)
- Pipeline del increment: `npm run typecheck`, theme-check, gherkin y Vitest acotado a lo cambiado (`bossdream.json > testing`, ADR 0012)
- Criterio de aceptacion: todos los AC de US-004 verificables y verdes; sin colores, radios ni sombras quemados
- Verificacion funcional: navegador (flujo feliz y validaciones rutinarias con Playwright sobre el catalogo o la demo)
- Revision de planeacion: PENDIENTE (borrador generado desde la biblia: cada paso trae fuente y porque, pero no paso document-explorer ni revision adversarial)

### Increment 5: Búsqueda y área de texto (US-005) — cubre spec AC-005.1, AC-005.2, AC-005.3
- Justificacion / fuentes: US-005 en `bossdream_projects/sistema-diseno-nebula/biblia/requerimientos.md:201`. Dependencias declaradas: US-066 y los requisitos comunes de US-051 a US-057. Se entrega como increment propio porque cada US tiene criterios de aceptacion verificables de forma independiente.
- Pasos:
  - [ ] 5.1 Crear NebulaSearchInput, NebulaTextarea como SFC `<script setup lang="ts">` en `packages/ui/src/components/` con estilos solo de variables de @nebula/tokens — theme-first · bossdream-coder · fuente: CLAUDE.md (Stack) y patron de `packages/ui/src/components/NButton.vue`; porque: la regla del equipo prohibe colores, radios y sombras quemados
  - [ ] 5.2 Implementar AC-005.1: NebulaSearchInput espera un retardo antes de buscar, ofrece un botón para limpiar y un atajo de teclado. — bossdream-coder · fuente: biblia/requerimientos.md:214; porque: criterio de aceptacion de US-005
  - [ ] 5.3 Implementar AC-005.2: NebulaTextarea muestra un contador, ajusta su altura automáticamente y aplica un límite de texto. — bossdream-coder · fuente: biblia/requerimientos.md:215; porque: criterio de aceptacion de US-005
  - [ ] 5.4 Aplicar los requisitos comunes: modo comodo/compacto y objetivo tactil de 24 px (US-051, docs/adr/0004-modo-de-densidad-compacto.md), cifras tabulares (US-053, docs/adr/0005-cifras-tabulares.md), textos del diccionario inyectable (US-052, docs/adr/0008-internacionalizacion-inyectable.md), iconos Lucide (US-060, docs/adr/0007-iconografia-lucide-base-animateicons-opcional.md) y formato regional si aplica (US-070) — bossdream-coder · fuente: AC de US-005 que remite a US-051..057; porque: sin ellos el componente no cumple la definicion de terminado
  - [ ] 5.5 Accesibilidad WCAG 2.2 AA: roles, foco visible, teclado completo y nombres accesibles — bossdream-coder · mcp a11y · fuente: docs/adr/0010-accesibilidad-wcag-22-aa.md; porque: criterio comun de US-055
  - [ ] 5.6 Exportar NebulaSearchInput, NebulaTextarea y sus tipos desde `packages/ui/src/index.ts` — bossdream-coder · fuente: packages/ui/src/index.ts:7-25 (un export por componente); porque: es la API publica (ADR 0009)
  - [ ] 5.7 Registrar el componente en el catalogo y su matriz de capturas — bossdream-coder · fuente: docs/adr/0013-catalogo-histoire-y-regresion-visual.md; porque: US-054 exige catalogo y regresion visual por componente (supuesto — verificar: el catalogo lo instala HITO-003)
  - [ ] 5.8 Validar el componente contra el checklist obligatorio de validacion (US-066) y dejar el resultado registrado — fuente: documento de checklist de HITO-001; porque: AC final de la US lo exige
  - [ ] 5.9 Escenarios Gherkin adversariales primero con @cubre por criterio — gherkin-gen · fuente: plans/_TEMPLATE/example.feature; porque: el pipeline tiene la etapa gherkin bloqueante
  - [ ] 5.10 pruebas unitarias — generar/actualizar con test-gen (adversarial primero, happy path al final) en `packages/ui/tests/` con @vue/test-utils en happy-dom; cubren TODO el componente, presentacion incluida (decision del usuario: ningun componente sin probar, sin exencion de presentacion/UI; cobertura 80 % y mutacion 60 %, ADR 0012)
  - [ ] 5.11 doc-check — revisar/actualizar docs del flujo con docs-rewrite
- Conexiones: theme-first, gherkin-gen, test-gen, docs-rewrite (cada una citada en el paso correspondiente)
- Pipeline del increment: `npm run typecheck`, theme-check, gherkin y Vitest acotado a lo cambiado (`bossdream.json > testing`, ADR 0012)
- Criterio de aceptacion: todos los AC de US-005 verificables y verdes; sin colores, radios ni sombras quemados
- Verificacion funcional: navegador (flujo feliz y validaciones rutinarias con Playwright sobre el catalogo o la demo)
- Revision de planeacion: PENDIENTE (borrador generado desde la biblia: cada paso trae fuente y porque, pero no paso document-explorer ni revision adversarial)

### Increment 6: Selectores de fecha, hora y periodo (US-006) — cubre spec AC-006.1, AC-006.2, AC-006.3, AC-006.4, AC-006.5
- Justificacion / fuentes: US-006 en `bossdream_projects/sistema-diseno-nebula/biblia/requerimientos.md:222`. Dependencias declaradas: US-066 y los requisitos comunes de US-051 a US-057. Se entrega como increment propio porque cada US tiene criterios de aceptacion verificables de forma independiente.
- Pasos:
  - [ ] 6.1 Crear NebulaTimePicker, NebulaDateTimePicker, NebulaDateRangePicker, NebulaMonthPicker como SFC `<script setup lang="ts">` en `packages/ui/src/components/` con estilos solo de variables de @nebula/tokens — theme-first · bossdream-coder · fuente: CLAUDE.md (Stack) y patron de `packages/ui/src/components/NButton.vue`; porque: la regla del equipo prohibe colores, radios y sombras quemados
  - [ ] 6.2 Implementar AC-006.1: NebulaTimePicker permite elegir hora y minutos con listas y con teclado. — bossdream-coder · fuente: biblia/requerimientos.md:235; porque: criterio de aceptacion de US-006
  - [ ] 6.3 Implementar AC-006.2: NebulaDateTimePicker permite elegir fecha y hora en una sola superficie de vidrio. — bossdream-coder · fuente: biblia/requerimientos.md:236; porque: criterio de aceptacion de US-006
  - [ ] 6.4 Implementar AC-006.3: NebulaDateRangePicker permite elegir un rango de fechas y ofrece atajos como «este mes» y «últimos 30 días». — bossdream-coder · fuente: biblia/requerimientos.md:237; porque: criterio de aceptacion de US-006
  - [ ] 6.5 Implementar AC-006.4: NebulaMonthPicker permite elegir mes y año, para periodos fiscales y contables. — bossdream-coder · fuente: biblia/requerimientos.md:238; porque: criterio de aceptacion de US-006
  - [ ] 6.6 Aplicar los requisitos comunes: modo comodo/compacto y objetivo tactil de 24 px (US-051, docs/adr/0004-modo-de-densidad-compacto.md), cifras tabulares (US-053, docs/adr/0005-cifras-tabulares.md), textos del diccionario inyectable (US-052, docs/adr/0008-internacionalizacion-inyectable.md), iconos Lucide (US-060, docs/adr/0007-iconografia-lucide-base-animateicons-opcional.md) y formato regional si aplica (US-070) — bossdream-coder · fuente: AC de US-006 que remite a US-051..057; porque: sin ellos el componente no cumple la definicion de terminado
  - [ ] 6.7 Accesibilidad WCAG 2.2 AA: roles, foco visible, teclado completo y nombres accesibles — bossdream-coder · mcp a11y · fuente: docs/adr/0010-accesibilidad-wcag-22-aa.md; porque: criterio comun de US-055
  - [ ] 6.8 Exportar NebulaTimePicker, NebulaDateTimePicker, NebulaDateRangePicker, NebulaMonthPicker y sus tipos desde `packages/ui/src/index.ts` — bossdream-coder · fuente: packages/ui/src/index.ts:7-25 (un export por componente); porque: es la API publica (ADR 0009)
  - [ ] 6.9 Registrar el componente en el catalogo y su matriz de capturas — bossdream-coder · fuente: docs/adr/0013-catalogo-histoire-y-regresion-visual.md; porque: US-054 exige catalogo y regresion visual por componente (supuesto — verificar: el catalogo lo instala HITO-003)
  - [ ] 6.10 Validar el componente contra el checklist obligatorio de validacion (US-066) y dejar el resultado registrado — fuente: documento de checklist de HITO-001; porque: AC final de la US lo exige
  - [ ] 6.11 Escenarios Gherkin adversariales primero con @cubre por criterio — gherkin-gen · fuente: plans/_TEMPLATE/example.feature; porque: el pipeline tiene la etapa gherkin bloqueante
  - [ ] 6.12 pruebas unitarias — generar/actualizar con test-gen (adversarial primero, happy path al final) en `packages/ui/tests/` con @vue/test-utils en happy-dom; cubren TODO el componente, presentacion incluida (decision del usuario: ningun componente sin probar, sin exencion de presentacion/UI; cobertura 80 % y mutacion 60 %, ADR 0012)
  - [ ] 6.13 doc-check — revisar/actualizar docs del flujo con docs-rewrite
- Conexiones: theme-first, gherkin-gen, test-gen, docs-rewrite (cada una citada en el paso correspondiente)
- Pipeline del increment: `npm run typecheck`, theme-check, gherkin y Vitest acotado a lo cambiado (`bossdream.json > testing`, ADR 0012)
- Criterio de aceptacion: todos los AC de US-006 verificables y verdes; sin colores, radios ni sombras quemados
- Verificacion funcional: navegador (flujo feliz y validaciones rutinarias con Playwright sobre el catalogo o la demo)
- Revision de planeacion: PENDIENTE (borrador generado desde la biblia: cada paso trae fuente y porque, pero no paso document-explorer ni revision adversarial)

### Increment 7 (ultimo): QA Increment - cubre spec AC-001.1, AC-001.2, AC-001.3, AC-002.1, AC-002.2, AC-002.3, AC-003.1, AC-003.2, AC-003.3, AC-003.4, AC-004.1, AC-004.2, AC-004.3, AC-004.4, AC-005.1, AC-005.2, AC-005.3, AC-006.1, AC-006.2, AC-006.3, AC-006.4, AC-006.5
- Justificacion / fuentes: ultimo increment obligatorio de `/bossdream-plan`; QA profundo en `bossdream.json > qa.mode` = costoso.
- Pasos:
  - [ ] 7.1 ejecutar el skill `/qa-increment` (lo invoca el agente en `/bossdream-implement`, no el usuario): inventario de pruebas, QA Manager, `qa-run` en el modo de `bossdream.json > qa.mode`, Test Critic, re-verificacion — fuente: skills/qa-increment; porque: cierre de calidad del hito
  - [ ] 7.2 PRUEBAS SIMULTANEAS OBLIGATORIAS: el Test Inventory marca por caso si es paralelizable (sin estado compartido ni orden). se ejecutan en simultaneo, dentro de cada ejecutor (Vitest, Playwright, Stryker), todas las pruebas paralelizables: unitarias, Gherkin, accesibilidad, regresion visual y mutacion por archivo independiente; `qa-run` en modo costoso sigue recorriendo los casos obligatorios uno por uno y ninguno se omite. Solo se serializa con justificacion escrita — fuente: instruccion del usuario en `/bossdream-plan`; porque: se esta probando la capacidad de multitesting simultaneo
  - [ ] 7.3 el Reporte de Desarrollo incluye la tabla «paralelo / serial / motivo» con tiempos de cada tanda — fuente: misma instruccion; porque: es la evidencia de que el multitesting funciono
- Conexiones: `qa-increment`, `qa-run`, `bossdream-qa-planner`, `bossdream-qa-auditor`
- Pipeline del increment: `test-checks` en verde con veredicto `QA VERDICT: ACCEPTED`
- Criterio de aceptacion: veredicto ACCEPTED sin razones abiertas y reporte con la tabla paralelo/serial; ninguna prueba paralelizable corrida en serie sin justificacion
- Verificacion funcional: la ejecuta `qa-run` (Playwright si hay UI, dbhub si hay datos)
- Revision de planeacion: PENDIENTE
