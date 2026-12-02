# Plan — HITO-003 Calidad verificable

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
- nombre: calidad-verificable

## Razon de ser

Monta la infraestructura que permite dar por terminado un componente: catálogo con regresión visual (US-054), auditoría de accesibilidad automática y manual (US-055), umbrales de cobertura y mutación (US-056) y presupuesto de rendimiento por punto de entrada (US-057).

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

Un increment por US (US-054, US-055, US-056, US-057) y un QA Increment final. Cada increment es entregable y verificable por separado.

## Clasificacion

tipo: new   ·   complejidad: large

## Investigacion (research-log)
| Pregunta | Tool/agente | Hallazgo | Como informo el plan |
|---|---|---|---|
| Que cubre el hito y que depende de que | Read biblia | US-054, US-055, US-056, US-057; dependencias en spec.md | Orden de increments |
| Estado actual de la libreria | Read packages/ui/src/index.ts:7-31 | 22 componentes y 4 graficas exportados con prefijo N | Convencion de nombres y solapes (ver Impacto) |
| Reglas vigentes de diseno | Read docs/adr/0004-0018 | ADR aceptados; los de cinco tonos y 44 px contradicen la biblia (entendimiento.md:146) | La biblia manda; correccion en HITO-001 |

## Impacto cross-flow
| Flujo afectado | Verificado con | ¿Choca? | Mitigacion |
|---|---|---|---|
| pipeline.json y stryker-config.json | lectura directa | Sí: nuevas etapas del pipeline | Etapas nuevas con enabled=false hasta tener componentes que probar |
| packages/ui/vitest.config.ts | lectura directa | Sí: umbrales | Umbrales sobre código cambiado, no global |

## Deuda tecnica (informativa, NO bloqueante)
| Ubicacion | Deuda | Impacto | Remediacion | Esfuerzo | ¿Se paga en este plan? |
|---|---|---|---|---|---|
| packages/ui/tests | Cobertura ≈13 % y mutacion ≈17 % (docs/ARCHITECTURE.md, ADR 0012) | Los umbrales no bloquean lo antiguo | HITO-003 y HITO-019 | alto | No, se cubre en HITO-003/019 |

## Decisiones (opcion elegida vs descartadas)
| Decision | Elegida | Descartadas + por que | ADR |
|---|---|---|---|
| Catálogo y regresión visual | Histoire más capturas con Playwright (ADR 0013) | Storybook (descartado en ADR 0013); solo la vista de la demo (descartado: no detecta cambios de sombra o radio) | ADR 0013 |
| Activación del break de Stryker | Se deja configurado y desactivado hasta que la línea base lo permita (ADR 0012) | Activarlo ya (descartado: bloquearía todo el avance con ≈17 %) | ADR 0012 |
| Catalogo y capturas | Histoire 1.0.0-beta.2 autorizada por el usuario; capturas con Playwright en navegador real y referencias generadas solo en CI | Contenedor fijo (descartado por el usuario); referencias locales (descartadas: dependen del sistema operativo) | ADR 0013 |
| Entorno de pruebas de componentes | happy-dom con @vue/test-utils | jsdom 31 (exige Node >=22.22.2; el repo usa 22.22.1); modo navegador de Vitest (Stryker no lo soporta) | ADR 0012 |
| Alcance de cobertura y mutacion | 80 % y 60 % sobre todo el codigo nuevo o modificado, presentacion incluida | Exencion de presentacion/UI de test-gen (descartada por el usuario: ningun componente sin probar) | ADR 0012 |

## Increments

### Increment 1: Catálogo y regresión visual (US-054) — cubre spec AC-054.1, AC-054.2, AC-054.3
- Justificacion / fuentes: US-054 en `bossdream_projects/sistema-diseno-nebula/biblia/requerimientos.md:1267`. Dependencias declaradas: US-066 (el checklist obligatorio). Se entrega como increment propio porque cada US tiene criterios de aceptacion verificables de forma independiente.
- Pasos:
  - [ ] 1.1 Implementar el cambio de US-054 en el modulo indicado — bossdream-coder · fuente: biblia/requerimientos.md:1267; porque: es el entregable de la historia
  - [ ] 1.2 Cumplir AC-054.1: Cada componente se documenta en Histoire, con cada estado en claro y oscuro. — fuente: biblia/requerimientos.md:1280; porque: criterio de aceptacion de US-054
  - [ ] 1.3 Cumplir AC-054.2: Cada componente tiene pruebas de capturas con Playwright; un cambio visual sin aprobación hace fallar el pipeline. — fuente: biblia/requerimientos.md:1281; porque: criterio de aceptacion de US-054
  - [ ] 1.4 Cumplir AC-054.3: La matriz completa de capturas, en claro y oscuro, cómodo y compacto y con movimiento reducido, se exige en cada componente del inventario. — fuente: biblia/requerimientos.md:1282; porque: criterio de aceptacion de US-054
  - [ ] 1.5 Escenarios Gherkin con @cubre por criterio — gherkin-gen · fuente: plans/_TEMPLATE/example.feature; porque: etapa gherkin bloqueante del pipeline
  - [ ] 1.6 Fijar en `package.json` histoire 1.0.0-beta.2 (autorizada por el usuario), Node >=22.12 y Vue >=3.5.26 en `engines` y dependencias — bossdream-coder · fuente: registry.npmjs.org/histoire (2026-12-02); porque: no existe version estable de Histoire
  - [ ] 1.7 Capturas de referencia con Playwright en navegador real, generadas y actualizadas solo en CI (Linux de GitHub); nadie las sube desde su equipo — bossdream-coder · fuente: playwright.dev/docs/test-snapshots (2026-12-02) y decision del usuario; porque: las capturas dependen del sistema operativo y del navegador
  - [ ] 1.8 pruebas unitarias — generar/actualizar con test-gen (adversarial primero, happy path al final) en `packages/ui/tests/` con @vue/test-utils en happy-dom; cubren TODO el componente, presentacion incluida (decision del usuario: ningun componente sin probar, sin exencion de presentacion/UI; cobertura 80 % y mutacion 60 %, ADR 0012)
  - [ ] 1.9 doc-check — revisar/actualizar docs del flujo con docs-rewrite
- Conexiones: gherkin-gen, test-gen, docs-rewrite (cada una citada en el paso correspondiente)
- Pipeline del increment: `npm run typecheck`, theme-check, gherkin y Vitest acotado a lo cambiado (`bossdream.json > testing`, ADR 0012)
- Criterio de aceptacion: todos los AC de US-054 verificables y verdes; sin colores, radios ni sombras quemados
- Verificacion funcional: navegador (flujo feliz y validaciones rutinarias con Playwright sobre el catalogo o la demo)
- Revision de planeacion: PENDIENTE (borrador generado desde la biblia: cada paso trae fuente y porque, pero no paso document-explorer ni revision adversarial)

### Increment 2: Auditoría de accesibilidad (US-055) — cubre spec AC-055.1, AC-055.2, AC-055.3, AC-055.4, AC-055.5
- Justificacion / fuentes: US-055 en `bossdream_projects/sistema-diseno-nebula/biblia/requerimientos.md:1288`. Dependencias declaradas: Ninguna de otras historias; la usan las historias de componentes. Se entrega como increment propio porque cada US tiene criterios de aceptacion verificables de forma independiente.
- Pasos:
  - [ ] 2.1 Implementar el cambio de US-055 en el modulo indicado — bossdream-coder · fuente: biblia/requerimientos.md:1288; porque: es el entregable de la historia
  - [ ] 2.2 Cumplir AC-055.1: Antes de cada versión, «El desarrollador» ejecuta la auditoría automática de accesibilidad y la revisión manual con lector de pantalla. — fuente: biblia/requerimientos.md:1301; porque: criterio de aceptacion de US-055
  - [ ] 2.3 Cumplir AC-055.2: El texto tiene un contraste de al menos 4.5:1 y los controles y los iconos de al menos 3:1; por debajo de esos valores el componente no se acepta. — fuente: biblia/requerimientos.md:1302; porque: criterio de aceptacion de US-055
  - [ ] 2.4 Cumplir AC-055.3: Cada componente muestra foco visible, se maneja por completo con teclado, da una etiqueta accesible a los controles de solo icono y respeta el movimiento reducido. — fuente: biblia/requerimientos.md:1303; porque: criterio de aceptacion de US-055
  - [ ] 2.5 Cumplir AC-055.4: Ante un conflicto entre un efecto visual y la legibilidad prevalece la legibilidad. — fuente: biblia/requerimientos.md:1304; porque: criterio de aceptacion de US-055
  - [ ] 2.6 Cumplir AC-055.5: La auditoría WCAG 2.2 AA pasada es una de las cuatro condiciones de cierre de la épica. — fuente: biblia/requerimientos.md:1305; porque: criterio de aceptacion de US-055
  - [ ] 2.7 Escenarios Gherkin con @cubre por criterio — gherkin-gen · fuente: plans/_TEMPLATE/example.feature; porque: etapa gherkin bloqueante del pipeline
  - [ ] 2.8 pruebas unitarias — generar/actualizar con test-gen (adversarial primero, happy path al final) en `packages/ui/tests/` con @vue/test-utils en happy-dom; cubren TODO el componente, presentacion incluida (decision del usuario: ningun componente sin probar, sin exencion de presentacion/UI; cobertura 80 % y mutacion 60 %, ADR 0012)
  - [ ] 2.9 doc-check — revisar/actualizar docs del flujo con docs-rewrite
- Conexiones: gherkin-gen, test-gen, docs-rewrite (cada una citada en el paso correspondiente)
- Pipeline del increment: `npm run typecheck`, theme-check, gherkin y Vitest acotado a lo cambiado (`bossdream.json > testing`, ADR 0012)
- Criterio de aceptacion: todos los AC de US-055 verificables y verdes; sin colores, radios ni sombras quemados
- Verificacion funcional: no aplica: configuracion, auditoria o pipeline sin flujo de usuario en navegador
- Revision de planeacion: PENDIENTE (borrador generado desde la biblia: cada paso trae fuente y porque, pero no paso document-explorer ni revision adversarial)

### Increment 3: Umbrales de cobertura y mutación (US-056) — cubre spec AC-056.1, AC-056.2, AC-056.3
- Justificacion / fuentes: US-056 en `bossdream_projects/sistema-diseno-nebula/biblia/requerimientos.md:1311`. Dependencias declaradas: Ninguna de otras historias; la usan las historias de componentes. Se entrega como increment propio porque cada US tiene criterios de aceptacion verificables de forma independiente.
- Pasos:
  - [ ] 3.1 Implementar el cambio de US-056 en el modulo indicado — bossdream-coder · fuente: biblia/requerimientos.md:1311; porque: es el entregable de la historia
  - [ ] 3.2 Cumplir AC-056.1: El código nuevo o modificado con 80 % de cobertura y 60 % de mutación cumple el umbral; con menos, no cumple. — fuente: biblia/requerimientos.md:1324; porque: criterio de aceptacion de US-056
  - [ ] 3.3 Cumplir AC-056.2: El código antiguo con línea base baja, aproximadamente 13 % de cobertura y 17 % de mutación según lo declarado por Gestión de proyecto, no queda bloqueado por el umbral hasta que la línea base lo permita. — fuente: biblia/requerimientos.md:1325; porque: criterio de aceptacion de US-056
  - [ ] 3.4 Cumplir AC-056.3: Los 26 componentes existentes alcanzan 80 % de cobertura y 60 % de mutación como condición de cierre de la épica. — fuente: biblia/requerimientos.md:1326; porque: criterio de aceptacion de US-056
  - [ ] 3.5 Escenarios Gherkin con @cubre por criterio — gherkin-gen · fuente: plans/_TEMPLATE/example.feature; porque: etapa gherkin bloqueante del pipeline
  - [ ] 3.6 Quitar `presentacion-ui` de `bossdream.json > testing.exemptions` y fijar el entorno de pruebas de componentes en happy-dom con @vue/test-utils y Stryker vitest-runner 10.1.1 (sin modo navegador) — bossdream-coder · fuente: stryker-mutator.io/docs/stryker-js/vitest-runner (2026-12-02) y decision del usuario; porque: ningun componente puede quedar sin probar
  - [ ] 3.7 pruebas unitarias — generar/actualizar con test-gen (adversarial primero, happy path al final) en `packages/ui/tests/` con @vue/test-utils en happy-dom; cubren TODO el componente, presentacion incluida (decision del usuario: ningun componente sin probar, sin exencion de presentacion/UI; cobertura 80 % y mutacion 60 %, ADR 0012)
  - [ ] 3.8 doc-check — revisar/actualizar docs del flujo con docs-rewrite
- Conexiones: gherkin-gen, test-gen, docs-rewrite (cada una citada en el paso correspondiente)
- Pipeline del increment: `npm run typecheck`, theme-check, gherkin y Vitest acotado a lo cambiado (`bossdream.json > testing`, ADR 0012)
- Criterio de aceptacion: todos los AC de US-056 verificables y verdes; sin colores, radios ni sombras quemados
- Verificacion funcional: no aplica: configuracion, auditoria o pipeline sin flujo de usuario en navegador
- Revision de planeacion: PENDIENTE (borrador generado desde la biblia: cada paso trae fuente y porque, pero no paso document-explorer ni revision adversarial)

### Increment 4: Presupuesto de rendimiento (US-057) — cubre spec AC-057.1, AC-057.2, AC-057.3, AC-057.4
- Justificacion / fuentes: US-057 en `bossdream_projects/sistema-diseno-nebula/biblia/requerimientos.md:1334`. Dependencias declaradas: Ninguna de otras historias; la usan las historias de componentes. Se entrega como increment propio porque cada US tiene criterios de aceptacion verificables de forma independiente.
- Pasos:
  - [ ] 4.1 Implementar el cambio de US-057 en el modulo indicado — bossdream-coder · fuente: biblia/requerimientos.md:1334; porque: es el entregable de la historia
  - [ ] 4.2 Cumplir AC-057.1: El presupuesto de peso se mide por punto de entrada, es decir, por la importación de un componente suelto. — fuente: biblia/requerimientos.md:1347; porque: criterio de aceptacion de US-057
  - [ ] 4.3 Cumplir AC-057.2: Un punto de entrada con JS de hasta 60 kB y CSS de hasta 10 kB gzip cumple la base del presupuesto. — fuente: biblia/requerimientos.md:1348; porque: criterio de aceptacion de US-057
  - [ ] 4.4 Cumplir AC-057.3: El presupuesto puede ampliarse hasta 100 kB de JS y 15 kB de CSS gzip por punto de entrada. — fuente: biblia/requerimientos.md:1349; porque: criterio de aceptacion de US-057
  - [ ] 4.5 Cumplir AC-057.4: Las bibliotecas pesadas se cargan de forma diferida: importar solo NebulaButton no arrastra el editor enriquecido. — fuente: biblia/requerimientos.md:1350; porque: criterio de aceptacion de US-057
  - [ ] 4.6 Escenarios Gherkin con @cubre por criterio — gherkin-gen · fuente: plans/_TEMPLATE/example.feature; porque: etapa gherkin bloqueante del pipeline
  - [ ] 4.7 pruebas unitarias — generar/actualizar con test-gen (adversarial primero, happy path al final) en `packages/ui/tests/` con @vue/test-utils en happy-dom; cubren TODO el componente, presentacion incluida (decision del usuario: ningun componente sin probar, sin exencion de presentacion/UI; cobertura 80 % y mutacion 60 %, ADR 0012)
  - [ ] 4.8 doc-check — revisar/actualizar docs del flujo con docs-rewrite
- Conexiones: gherkin-gen, test-gen, docs-rewrite (cada una citada en el paso correspondiente)
- Pipeline del increment: `npm run typecheck`, theme-check, gherkin y Vitest acotado a lo cambiado (`bossdream.json > testing`, ADR 0012)
- Criterio de aceptacion: todos los AC de US-057 verificables y verdes; sin colores, radios ni sombras quemados
- Verificacion funcional: no aplica: configuracion, auditoria o pipeline sin flujo de usuario en navegador
- Revision de planeacion: PENDIENTE (borrador generado desde la biblia: cada paso trae fuente y porque, pero no paso document-explorer ni revision adversarial)

### Increment 5 (ultimo): QA Increment - cubre spec AC-054.1, AC-054.2, AC-054.3, AC-055.1, AC-055.2, AC-055.3, AC-055.4, AC-055.5, AC-056.1, AC-056.2, AC-056.3, AC-057.1, AC-057.2, AC-057.3, AC-057.4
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
