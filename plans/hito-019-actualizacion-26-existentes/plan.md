# Plan — HITO-019 Actualización de los 26 existentes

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

Lleva los 22 componentes y las 4 gráficas existentes a la definición de terminado completa: densidad, cifras tabulares, sub-estados, textos traducibles, pruebas al 80 %/60 % y documentación en el catálogo.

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

Un increment por US (US-048, US-049) y un QA Increment final. Cada increment es entregable y verificable por separado.

## Clasificacion

tipo: add-to-flow   ·   complejidad: large

## Investigacion (research-log)
| Pregunta | Tool/agente | Hallazgo | Como informo el plan |
|---|---|---|---|
| Que cubre el hito y que depende de que | Read biblia | US-048, US-049; dependencias en spec.md | Orden de increments |
| Estado actual de la libreria | Read packages/ui/src/index.ts:7-31 | 22 componentes y 4 graficas exportados con prefijo N | Convencion de nombres y solapes (ver Impacto) |
| Reglas vigentes de diseno | Read docs/adr/0004-0018 | ADR aceptados; los de cinco tonos y 44 px contradicen la biblia (entendimiento.md:146) | La biblia manda; correccion en HITO-001 |

## Impacto cross-flow
| Flujo afectado | Verificado con | ¿Choca? | Mitigacion |
|---|---|---|---|
| apps/demo y packages/ui/tests | grep de NButton/NSelect en apps/demo/src | Sí: la demo y las pruebas importan los nombres actuales | Cambio coordinado con el renombrado |

## Deuda tecnica (informativa, NO bloqueante)
| Ubicacion | Deuda | Impacto | Remediacion | Esfuerzo | ¿Se paga en este plan? |
|---|---|---|---|---|---|
| packages/ui/tests | Cobertura ≈13 % y mutacion ≈17 % (docs/ARCHITECTURE.md, ADR 0012) | Los umbrales no bloquean lo antiguo | HITO-003 y HITO-019 | alto | No, se cubre en HITO-003/019 |

## Decisiones (opcion elegida vs descartadas)
| Decision | Elegida | Descartadas + por que | ADR |
|---|---|---|---|
| Renombrado de los 26 existentes | Renombrar todos al prefijo Nebula sin alias, en el primer increment del hito; se actualizan importaciones en packages/ui, pruebas y la demo en el mismo cambio | Alias N* deprecados (descartado: nada publicado, el alias solo agrega deuda); no renombrar (descartado por el usuario: contradice la biblia) | ADR nuevo que reemplaza la convencion de nombres de ADR 0009 |
| Momento del renombrado | HITO-019, antes de actualizar densidad y cifras | Adelantarlo a HITO-002 (descartado por ahora: obliga a reabrir el orden de hitos ya confirmado; recomendable solo si el churn de HITO-004 a HITO-018 resulta caro) | sin ADR |

## Increments

### Increment 1: Densidad, cifras y estados en los 26 existentes (US-048) — cubre spec AC-048.1, AC-048.2, AC-048.3
- Justificacion / fuentes: US-048 en `bossdream_projects/sistema-diseno-nebula/biblia/requerimientos.md:1136`. Dependencias declaradas: US-051 (la densidad y el objetivo táctil); US-053 (las cifras y los estados); US-066 (el checklist obligatorio). Se entrega como increment propio porque cada US tiene criterios de aceptacion verificables de forma independiente.
- Pasos:
  - [ ] 1.1 Renombrar los 22 componentes y 4 graficas existentes al prefijo Nebula (NButton a NebulaButton, AreaChart a NebulaAreaChart, FloatingBar a NebulaFloatingBar, etc.) en archivos, exports de `packages/ui/src/index.ts:7-31`, importaciones, pruebas de `packages/ui/tests/` y `apps/demo/src`, sin alias — serena rename_symbol · bossdream-coder · fuente: decision del usuario y AC-048.1; porque: la biblia nombra los 138 componentes con prefijo Nebula
  - [ ] 1.2 Corregir en HITO-004 a HITO-018 cualquier plan o codigo que importe nombres N* — fuente: grep de `N[A-Z]` en packages/ui/src; porque: el renombrado rompe esas importaciones
  - [ ] 1.3 Implementar el cambio de US-048 en el modulo indicado — bossdream-coder · fuente: biblia/requerimientos.md:1136; porque: es el entregable de la historia
  - [ ] 1.4 Cumplir AC-048.1: NebulaAreaChart, NebulaBarChart, NebulaDonutChart, NebulaSparkline y los 22 componentes existentes funcionan en modo cómodo y en modo compacto. — fuente: biblia/requerimientos.md:1149; porque: criterio de aceptacion de US-048
  - [ ] 1.5 Cumplir AC-048.2: Los 26 componentes existentes muestran las cifras con números tabulares alineados a la derecha. — fuente: biblia/requerimientos.md:1150; porque: criterio de aceptacion de US-048
  - [ ] 1.6 Cumplir AC-048.3: Los 26 componentes existentes asignan los estados como sub-estados a los cuatro tonos, con icono y texto. — fuente: biblia/requerimientos.md:1151; porque: criterio de aceptacion de US-048
  - [ ] 1.7 Escenarios Gherkin con @cubre por criterio — gherkin-gen · fuente: plans/_TEMPLATE/example.feature; porque: etapa gherkin bloqueante del pipeline
  - [ ] 1.8 pruebas unitarias — generar/actualizar con test-gen (adversarial primero, happy path al final) en `packages/ui/tests/` con @vue/test-utils en happy-dom; cubren TODO el componente, presentacion incluida (decision del usuario: ningun componente sin probar, sin exencion de presentacion/UI; cobertura 80 % y mutacion 60 %, ADR 0012)
  - [ ] 1.9 doc-check — revisar/actualizar docs del flujo con docs-rewrite
- Conexiones: gherkin-gen, test-gen, docs-rewrite (cada una citada en el paso correspondiente)
- Pipeline del increment: `npm run typecheck`, theme-check, gherkin y Vitest acotado a lo cambiado (`bossdream.json > testing`, ADR 0012)
- Criterio de aceptacion: todos los AC de US-048 verificables y verdes; sin colores, radios ni sombras quemados
- Verificacion funcional: navegador (flujo feliz y validaciones rutinarias con Playwright sobre el catalogo o la demo)
- Revision de planeacion: PENDIENTE (borrador generado desde la biblia: cada paso trae fuente y porque, pero no paso document-explorer ni revision adversarial)

### Increment 2: Textos, pruebas y documentación de los 26 existentes (US-049) — cubre spec AC-049.1, AC-049.2, AC-049.3
- Justificacion / fuentes: US-049 en `bossdream_projects/sistema-diseno-nebula/biblia/requerimientos.md:1157`. Dependencias declaradas: US-052 (el diccionario inyectable); US-054 (el catálogo y las capturas); US-056 (los umbrales de pruebas). Se entrega como increment propio porque cada US tiene criterios de aceptacion verificables de forma independiente.
- Pasos:
  - [ ] 2.1 Implementar el cambio de US-049 en el modulo indicado — bossdream-coder · fuente: biblia/requerimientos.md:1157; porque: es el entregable de la historia
  - [ ] 2.2 Cumplir AC-049.1: Los textos fijos de los 26 componentes existentes salen del diccionario inyectable. — fuente: biblia/requerimientos.md:1170; porque: criterio de aceptacion de US-049
  - [ ] 2.3 Cumplir AC-049.2: Los 26 componentes existentes alcanzan 80 % de cobertura y 60 % de mutación. — fuente: biblia/requerimientos.md:1171; porque: criterio de aceptacion de US-049
  - [ ] 2.4 Cumplir AC-049.3: Los 26 componentes existentes están documentados en el catálogo con la matriz completa de capturas. — fuente: biblia/requerimientos.md:1172; porque: criterio de aceptacion de US-049
  - [ ] 2.5 Escenarios Gherkin con @cubre por criterio — gherkin-gen · fuente: plans/_TEMPLATE/example.feature; porque: etapa gherkin bloqueante del pipeline
  - [ ] 2.6 pruebas unitarias — generar/actualizar con test-gen (adversarial primero, happy path al final) en `packages/ui/tests/` con @vue/test-utils en happy-dom; cubren TODO el componente, presentacion incluida (decision del usuario: ningun componente sin probar, sin exencion de presentacion/UI; cobertura 80 % y mutacion 60 %, ADR 0012)
  - [ ] 2.7 doc-check — revisar/actualizar docs del flujo con docs-rewrite
- Conexiones: gherkin-gen, test-gen, docs-rewrite (cada una citada en el paso correspondiente)
- Pipeline del increment: `npm run typecheck`, theme-check, gherkin y Vitest acotado a lo cambiado (`bossdream.json > testing`, ADR 0012)
- Criterio de aceptacion: todos los AC de US-049 verificables y verdes; sin colores, radios ni sombras quemados
- Verificacion funcional: no aplica: configuracion, auditoria o pipeline sin flujo de usuario en navegador
- Revision de planeacion: PENDIENTE (borrador generado desde la biblia: cada paso trae fuente y porque, pero no paso document-explorer ni revision adversarial)

### Increment 3 (ultimo): QA Increment - cubre spec AC-048.1, AC-048.2, AC-048.3, AC-049.1, AC-049.2, AC-049.3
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
