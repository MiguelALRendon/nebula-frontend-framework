# Plan — HITO-020 Publicación y guías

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

Empaquetado y publicación de @nebula/tokens y @nebula/ui en el registro npm público con Changesets, y guías y manuales públicos.

## Decisiones del usuario aplicables a este plan

- Pruebas: ningun componente sin probar. No hay exencion de presentacion/UI; cobertura 80 % y mutacion 60 % sobre todo el codigo nuevo o modificado.
- Entorno de pruebas de componentes: happy-dom con @vue/test-utils (jsdom 31 exige Node >=22.22.2 y el repo usa 22.22.1; Stryker no soporta el modo navegador de Vitest). Playwright solo para capturas y accesibilidad.
- Capturas de regresion visual: Playwright en navegador real; las referencias se generan solo en CI (Linux de GitHub).
- Iconos: @lucide/vue (lucide-vue-next esta obsoleto en npm). AnimateIcons: solo punto de extension registerIcons, sin integracion oficial.
- Histoire 1.0.0-beta.2 autorizada; minimos Node >=22.12 y Vue >=3.5.26.
- qa.mode = costoso.

## EJECUCION MANUAL (decision del usuario)

Este hito lo ejecuta el usuario a mano. NO se ejecuta con `/bossdream-implement` ni lo toca ningun agente. Es el unico con bloqueantes reales y quedan diferidos hasta llegar a el:

- Cuenta y organizacion npm `@nebula` inexistentes: crearlas u obtenerlas y fijar acceso publico en @nebula/tokens y @nebula/ui (los paquetes con scope son privados por defecto; docs.npmjs.com/creating-and-publishing-scoped-public-packages, 2026-12-02).
- Autenticacion de CI: publicacion de confianza OIDC (npm CLI >=11.5.1, Node >=22.14, `id-token: write`, `repository.url` exacto, primera publicacion dentro de 2 dias) o token granular con Bypass 2FA (caducidad maxima 90 dias); los tokens clasicos se revocaron el 2025-12-09. Decision diferida.
- Aprobacion de la publicacion: entorno de GitHub con revisores o aprobacion del pull request de versiones de Changesets. Decision diferida junto con el remoto de GitHub.
- Workflow de Changesets: permisos `contents: write` y `pull-requests: write`, ajuste «Allow GitHub Actions to create and approve pull requests», `.changeset/config.json`, `publish-script`, proteccion de `main` (changesets/action, 2026-12-02).

## Justificacion

El hito agrupa US cuyas dependencias declaradas ya estan cubiertas por hitos anteriores (orden por dependencias, no por prioridad). Alternativas de agrupamiento: ver `bossdream_projects/sistema-diseno-nebula/.bossdream-project/hitos.json`.

## Pruebas simultaneas (directiva del usuario)

Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.

## Flujo (que / por que)

Un increment por US (US-058, US-068) y un QA Increment final. Cada increment es entregable y verificable por separado.

## Clasificacion

tipo: add-to-flow   ·   complejidad: large

## Investigacion (research-log)
| Pregunta | Tool/agente | Hallazgo | Como informo el plan |
|---|---|---|---|
| Que cubre el hito y que depende de que | Read biblia | US-058, US-068; dependencias en spec.md | Orden de increments |
| Estado actual de la libreria | Read packages/ui/src/index.ts:7-31 | 22 componentes y 4 graficas exportados con prefijo N | Convencion de nombres y solapes (ver Impacto) |
| Reglas vigentes de diseno | Read docs/adr/0004-0018 | ADR aceptados; los de cinco tonos y 44 px contradicen la biblia (entendimiento.md:146) | La biblia manda; correccion en HITO-001 |

## Impacto cross-flow
| Flujo afectado | Verificado con | ¿Choca? | Mitigacion |
|---|---|---|---|
| package.json de los tres workspaces | lectura | Sí: campos de publicación | Verificar con npm pack --dry-run, nunca publicar sin aprobación |

## Deuda tecnica (informativa, NO bloqueante)
| Ubicacion | Deuda | Impacto | Remediacion | Esfuerzo | ¿Se paga en este plan? |
|---|---|---|---|---|---|
| packages/ui/tests | Cobertura ≈13 % y mutacion ≈17 % (docs/ARCHITECTURE.md, ADR 0012) | Los umbrales no bloquean lo antiguo | HITO-003 y HITO-019 | alto | No, se cubre en HITO-003/019 |

## Decisiones (opcion elegida vs descartadas)
| Decision | Elegida | Descartadas + por que | ADR |
|---|---|---|---|
| Proceso de entrega | Changesets con CI que publica tras aprobación (ADR 0015) | Publicación manual (descartada) | ADR 0015 |

## Increments

### Increment 1: Empaquetado y publicación (US-058) — cubre spec AC-058.1, AC-058.2, AC-058.3, AC-058.4
- Justificacion / fuentes: US-058 en `bossdream_projects/sistema-diseno-nebula/biblia/requerimientos.md:1356`. Dependencias declaradas: US-056 (el pipeline en verde con los umbrales de pruebas); US-066 (el checklist obligatorio). Se entrega como increment propio porque cada US tiene criterios de aceptacion verificables de forma independiente.
- Pasos:
  - [ ] 1.1 Implementar el cambio de US-058 en el modulo indicado — bossdream-coder · fuente: biblia/requerimientos.md:1356; porque: es el entregable de la historia
  - [ ] 1.2 Cumplir AC-058.1: @nebula/tokens y @nebula/ui se publican en el registro npm público con licencia MIT desde la integración continua, solo tras aprobación. — fuente: biblia/requerimientos.md:1369; porque: criterio de aceptacion de US-058
  - [ ] 1.3 Cumplir AC-058.2: Cada cambio entra por pull request con commit convencional y un Changeset, con el pipeline en verde. — fuente: biblia/requerimientos.md:1370; porque: criterio de aceptacion de US-058
  - [ ] 1.4 Cumplir AC-058.3: Un cambio de props, eventos, slots, servicios, directivas o nombres de tokens se publica como cambio mayor; un ajuste solo de valores de tokens se publica como cambio menor. — fuente: biblia/requerimientos.md:1371; porque: criterio de aceptacion de US-058
  - [ ] 1.5 Cumplir AC-058.4: Si el scope @nebula está ocupado en npm, se publica con otro nombre definido mediante un ADR antes de la primera publicación. — fuente: biblia/requerimientos.md:1372; porque: criterio de aceptacion de US-058
  - [ ] 1.6 Escenarios Gherkin con @cubre por criterio — gherkin-gen · fuente: plans/_TEMPLATE/example.feature; porque: etapa gherkin bloqueante del pipeline
  - [ ] 1.7 pruebas unitarias — generar/actualizar con test-gen (adversarial primero, happy path al final) en `packages/ui/tests/` con @vue/test-utils en happy-dom; cubren TODO el componente, presentacion incluida (decision del usuario: ningun componente sin probar, sin exencion de presentacion/UI; cobertura 80 % y mutacion 60 %, ADR 0012)
  - [ ] 1.8 doc-check — revisar/actualizar docs del flujo con docs-rewrite
- Conexiones: gherkin-gen, test-gen, docs-rewrite (cada una citada en el paso correspondiente)
- Pipeline del increment: `npm run typecheck`, theme-check, gherkin y Vitest acotado a lo cambiado (`bossdream.json > testing`, ADR 0012)
- Criterio de aceptacion: todos los AC de US-058 verificables y verdes; sin colores, radios ni sombras quemados
- Verificacion funcional: no aplica: configuracion, auditoria o pipeline sin flujo de usuario en navegador
- Revision de planeacion: PENDIENTE (borrador generado desde la biblia: cada paso trae fuente y porque, pero no paso document-explorer ni revision adversarial)

### Increment 2: Guías y manuales públicos (US-068) — cubre spec AC-068.1, AC-068.2
- Justificacion / fuentes: US-068 en `bossdream_projects/sistema-diseno-nebula/biblia/requerimientos.md:1576`. Dependencias declaradas: US-058 (la publicación de la librería). Se entrega como increment propio porque cada US tiene criterios de aceptacion verificables de forma independiente.
- Pasos:
  - [ ] 2.1 Redactar el entregable documental de US-068 en `docs/` segun Diataxis, enlazado desde `docs/ARCHITECTURE.md` — docs-rewrite · fuente: docs/README.md y biblia/requerimientos.md:1576; porque: el proyecto organiza su documentacion con Diataxis
  - [ ] 2.2 Cumplir AC-068.1: El repositorio incluye guías y manuales públicos para armar componentes después de la publicación. — fuente: biblia/requerimientos.md:1589; porque: criterio de aceptacion de US-068
  - [ ] 2.3 Cumplir AC-068.2: Las guías están dirigidas a cualquier usuario de la librería publicada, y no solo al generador de interfaces del ERP. — fuente: biblia/requerimientos.md:1590; porque: criterio de aceptacion de US-068
  - [ ] 2.4 pruebas unitarias — no aplica: el entregable es solo documental, sin codigo de logica; se comprueba con docs-rewrite --check
  - [ ] 2.5 doc-check — revisar/actualizar docs del flujo con docs-rewrite
- Conexiones: docs-rewrite (cada una citada en el paso correspondiente)
- Pipeline del increment: `docs-rewrite --check` sin hallazgos
- Criterio de aceptacion: todos los AC de US-068 verificables y verdes; sin colores, radios ni sombras quemados
- Verificacion funcional: no aplica: entregable solo documental
- Revision de planeacion: PENDIENTE (borrador generado desde la biblia: cada paso trae fuente y porque, pero no paso document-explorer ni revision adversarial)

### Increment 3 (ultimo): QA Increment - cubre spec AC-058.1, AC-058.2, AC-058.3, AC-058.4, AC-068.1, AC-068.2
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
