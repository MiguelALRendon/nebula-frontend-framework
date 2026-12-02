# Plan — HITO-002 Requisitos visuales y regionales comunes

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
- nombre: requisitos-comunes

## Razon de ser

Implementa lo que todo componente hereda: modo cómodo/compacto y objetivo táctil de 24 px (US-051), diccionario inyectable de textos (US-052), cifras tabulares y estados sobre cuatro tonos con sub-estados (US-053), iconografía Lucide con AnimateIcons opcional (US-060) y los tres formatos regionales México/EE. UU./Canadá (US-070).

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

Un increment por US (US-051, US-052, US-053, US-060, US-070) y un QA Increment final. Cada increment es entregable y verificable por separado.

## Clasificacion

tipo: new   ·   complejidad: large

## Investigacion (research-log)
| Pregunta | Tool/agente | Hallazgo | Como informo el plan |
|---|---|---|---|
| Que cubre el hito y que depende de que | Read biblia | US-051, US-052, US-053, US-060, US-070; dependencias en spec.md | Orden de increments |
| Estado actual de la libreria | Read packages/ui/src/index.ts:7-31 | 22 componentes y 4 graficas exportados con prefijo N | Convencion de nombres y solapes (ver Impacto) |
| Reglas vigentes de diseno | Read docs/adr/0004-0018 | ADR aceptados; los de cinco tonos y 44 px contradicen la biblia (entendimiento.md:146) | La biblia manda; correccion en HITO-001 |

## Impacto cross-flow
| Flujo afectado | Verificado con | ¿Choca? | Mitigacion |
|---|---|---|---|
| packages/tokens/css/tokens.css y base.css | grep de variables de altura/espaciado en packages/ui/src/components | Sí: los 22 componentes existentes usan alturas fijas (supuesto — verificar) | US-048 actualiza los existentes en HITO-019 |
| apps/demo | NEBULA_DIST=1 npm run build -w @nebula/demo | Posible: la demo usa fechas con formato fijo | Pasar la demo por NebulaProvider con el formato regional |

## Deuda tecnica (informativa, NO bloqueante)
| Ubicacion | Deuda | Impacto | Remediacion | Esfuerzo | ¿Se paga en este plan? |
|---|---|---|---|---|---|
| packages/ui/tests | Cobertura ≈13 % y mutacion ≈17 % (docs/ARCHITECTURE.md, ADR 0012) | Los umbrales no bloquean lo antiguo | HITO-003 y HITO-019 | alto | No, se cubre en HITO-003/019 |

## Decisiones (opcion elegida vs descartadas)
| Decision | Elegida | Descartadas + por que | ADR |
|---|---|---|---|
| Alcance del diccionario de textos | Servicio inyectable con provide/inject y un diccionario por defecto en español de México (ADR 0008) | Biblioteca vue-i18n (descartada: dependencia pesada sin necesidad declarada, ADR 0014); textos fijos (descartado: es el problema que el hito resuelve) | ADR 0008 |
| Dónde se declara la densidad | Atributo de datos en el contenedor y variables CSS en @nebula/tokens (ADR 0004) | Prop por componente (descartada: duplica la configuración en 138 componentes) | ADR 0004 |
| Dependencia de iconos | @lucide/vue 1.86.0 (ISC); AnimateIcons solo como punto de extension registerIcons | lucide-vue-next (descartada: obsoleta en npm, 2026-12-02); integracion oficial de AnimateIcons (descartada: sin licencia declarada ni documentacion Vue) | ADR nuevo que reemplaza lo de ADR 0003 y 0007 |

## Increments

### Increment 1: Densidad cómoda y compacta, y objetivo táctil mínimo (US-051) — cubre spec AC-051.1, AC-051.2, AC-051.3, AC-051.4
- Justificacion / fuentes: US-051 en `bossdream_projects/sistema-diseno-nebula/biblia/requerimientos.md:1198`. Dependencias declaradas: Ninguna de otras historias; la usan las historias de componentes. Se entrega como increment propio porque cada US tiene criterios de aceptacion verificables de forma independiente.
- Pasos:
  - [ ] 1.1 Implementar el cambio de US-051 en el modulo indicado — bossdream-coder · fuente: biblia/requerimientos.md:1198; porque: es el entregable de la historia
  - [ ] 1.2 Cumplir AC-051.1: El modo cómodo es el predeterminado y el modo compacto reduce las alturas de los controles, los espaciados y las filas de tabla. — fuente: biblia/requerimientos.md:1211; porque: criterio de aceptacion de US-051
  - [ ] 1.3 Cumplir AC-051.2: Cada objetivo táctil mide al menos 24×24 px CSS, salvo la excepción por espaciado de WCAG 2.2, criterio 2.5.8, nivel AA. — fuente: biblia/requerimientos.md:1212; porque: criterio de aceptacion de US-051
  - [ ] 1.4 Cumplir AC-051.3: Los componentes funcionan en las dos últimas versiones de Chrome, Edge, Firefox y Safari. — fuente: biblia/requerimientos.md:1213; porque: criterio de aceptacion de US-051
  - [ ] 1.5 Cumplir AC-051.4: Los 44 px no son un requisito de aceptación. — fuente: biblia/requerimientos.md:1214; porque: criterio de aceptacion de US-051
  - [ ] 1.6 Escenarios Gherkin con @cubre por criterio — gherkin-gen · fuente: plans/_TEMPLATE/example.feature; porque: etapa gherkin bloqueante del pipeline
  - [ ] 1.7 pruebas unitarias — generar/actualizar con test-gen (adversarial primero, happy path al final) en `packages/ui/tests/` con @vue/test-utils en happy-dom; cubren TODO el componente, presentacion incluida (decision del usuario: ningun componente sin probar, sin exencion de presentacion/UI; cobertura 80 % y mutacion 60 %, ADR 0012)
  - [ ] 1.8 doc-check — revisar/actualizar docs del flujo con docs-rewrite
- Conexiones: gherkin-gen, test-gen, docs-rewrite (cada una citada en el paso correspondiente)
- Pipeline del increment: `npm run typecheck`, theme-check, gherkin y Vitest acotado a lo cambiado (`bossdream.json > testing`, ADR 0012)
- Criterio de aceptacion: todos los AC de US-051 verificables y verdes; sin colores, radios ni sombras quemados
- Verificacion funcional: navegador (flujo feliz y validaciones rutinarias con Playwright sobre el catalogo o la demo)
- Revision de planeacion: PENDIENTE (borrador generado desde la biblia: cada paso trae fuente y porque, pero no paso document-explorer ni revision adversarial)

### Increment 2: Textos traducibles (US-052) — cubre spec AC-052.1, AC-052.2
- Justificacion / fuentes: US-052 en `bossdream_projects/sistema-diseno-nebula/biblia/requerimientos.md:1222`. Dependencias declaradas: Ninguna de otras historias; la usan las historias de componentes. Se entrega como increment propio porque cada US tiene criterios de aceptacion verificables de forma independiente.
- Pasos:
  - [ ] 2.1 Implementar el cambio de US-052 en el modulo indicado — bossdream-coder · fuente: biblia/requerimientos.md:1222; porque: es el entregable de la historia
  - [ ] 2.2 Cumplir AC-052.1: Los textos propios salen de un diccionario inyectable, con español por defecto e inglés incluido. — fuente: biblia/requerimientos.md:1235; porque: criterio de aceptacion de US-052
  - [ ] 2.3 Cumplir AC-052.2: Los textos del dominio los aporta el generador de interfaces, no la librería. — fuente: biblia/requerimientos.md:1236; porque: criterio de aceptacion de US-052
  - [ ] 2.4 Escenarios Gherkin con @cubre por criterio — gherkin-gen · fuente: plans/_TEMPLATE/example.feature; porque: etapa gherkin bloqueante del pipeline
  - [ ] 2.5 pruebas unitarias — generar/actualizar con test-gen (adversarial primero, happy path al final) en `packages/ui/tests/` con @vue/test-utils en happy-dom; cubren TODO el componente, presentacion incluida (decision del usuario: ningun componente sin probar, sin exencion de presentacion/UI; cobertura 80 % y mutacion 60 %, ADR 0012)
  - [ ] 2.6 doc-check — revisar/actualizar docs del flujo con docs-rewrite
- Conexiones: gherkin-gen, test-gen, docs-rewrite (cada una citada en el paso correspondiente)
- Pipeline del increment: `npm run typecheck`, theme-check, gherkin y Vitest acotado a lo cambiado (`bossdream.json > testing`, ADR 0012)
- Criterio de aceptacion: todos los AC de US-052 verificables y verdes; sin colores, radios ni sombras quemados
- Verificacion funcional: navegador (flujo feliz y validaciones rutinarias con Playwright sobre el catalogo o la demo)
- Revision de planeacion: PENDIENTE (borrador generado desde la biblia: cada paso trae fuente y porque, pero no paso document-explorer ni revision adversarial)

### Increment 3: Cifras tabulares y estados sobre cuatro tonos (US-053) — cubre spec AC-053.1, AC-053.2, AC-053.3
- Justificacion / fuentes: US-053 en `bossdream_projects/sistema-diseno-nebula/biblia/requerimientos.md:1244`. Dependencias declaradas: US-067 (el catálogo de sub-estados). Se entrega como increment propio porque cada US tiene criterios de aceptacion verificables de forma independiente.
- Pasos:
  - [ ] 3.1 Implementar el cambio de US-053 en el modulo indicado — bossdream-coder · fuente: biblia/requerimientos.md:1244; porque: es el entregable de la historia
  - [ ] 3.2 Cumplir AC-053.1: Los importes, las cantidades y los porcentajes de los componentes nuevos usan números tabulares alineados a la derecha. — fuente: biblia/requerimientos.md:1257; porque: criterio de aceptacion de US-053
  - [ ] 3.3 Cumplir AC-053.2: Todo estado de negocio se asigna a uno de los cuatro tonos, éxito, información, advertencia o error, mediante un sub-estado; por ejemplo, borrador es información y cancelado es error. — fuente: biblia/requerimientos.md:1258; porque: criterio de aceptacion de US-053
  - [ ] 3.4 Cumplir AC-053.3: Cada estado se distingue por icono y texto además del color, y la librería no añade colores. — fuente: biblia/requerimientos.md:1259; porque: criterio de aceptacion de US-053
  - [ ] 3.5 Escenarios Gherkin con @cubre por criterio — gherkin-gen · fuente: plans/_TEMPLATE/example.feature; porque: etapa gherkin bloqueante del pipeline
  - [ ] 3.6 pruebas unitarias — generar/actualizar con test-gen (adversarial primero, happy path al final) en `packages/ui/tests/` con @vue/test-utils en happy-dom; cubren TODO el componente, presentacion incluida (decision del usuario: ningun componente sin probar, sin exencion de presentacion/UI; cobertura 80 % y mutacion 60 %, ADR 0012)
  - [ ] 3.7 doc-check — revisar/actualizar docs del flujo con docs-rewrite
- Conexiones: gherkin-gen, test-gen, docs-rewrite (cada una citada en el paso correspondiente)
- Pipeline del increment: `npm run typecheck`, theme-check, gherkin y Vitest acotado a lo cambiado (`bossdream.json > testing`, ADR 0012)
- Criterio de aceptacion: todos los AC de US-053 verificables y verdes; sin colores, radios ni sombras quemados
- Verificacion funcional: navegador (flujo feliz y validaciones rutinarias con Playwright sobre el catalogo o la demo)
- Revision de planeacion: PENDIENTE (borrador generado desde la biblia: cada paso trae fuente y porque, pero no paso document-explorer ni revision adversarial)

### Increment 4: Iconografía (US-060) — cubre spec AC-060.1, AC-060.2, AC-060.3
- Justificacion / fuentes: US-060 en `bossdream_projects/sistema-diseno-nebula/biblia/requerimientos.md:1402`. Dependencias declaradas: Ninguna de otras historias; la usan las historias de componentes. Se entrega como increment propio porque cada US tiene criterios de aceptacion verificables de forma independiente.
- Pasos:
  - [ ] 4.1 Implementar el cambio de US-060 en el modulo indicado — bossdream-coder · fuente: biblia/requerimientos.md:1402; porque: es el entregable de la historia
  - [ ] 4.2 Cumplir AC-060.1: Los componentes usan Lucide como registro base de iconos. — fuente: biblia/requerimientos.md:1415; porque: criterio de aceptacion de US-060
  - [ ] 4.3 Cumplir AC-060.2: AnimateIcons se integra de forma opcional mediante el registro de iconos (registerIcons()) donde aporta animación. — fuente: biblia/requerimientos.md:1416; porque: criterio de aceptacion de US-060
  - [ ] 4.4 Cumplir AC-060.3: Sin AnimateIcons registrado, los iconos siguen funcionando con Lucide. — fuente: biblia/requerimientos.md:1417; porque: criterio de aceptacion de US-060
  - [ ] 4.5 Escenarios Gherkin con @cubre por criterio — gherkin-gen · fuente: plans/_TEMPLATE/example.feature; porque: etapa gherkin bloqueante del pipeline
  - [ ] 4.6 Migrar la dependencia `lucide-vue-next` a `@lucide/vue` (1.86.0, ISC) en `packages/ui/package.json`, importaciones, externals de vite y `packages/ui/src/icons/index.ts` — bossdream-coder · fuente: registry.npmjs.org (lucide-vue-next marcado obsoleto, 2026-12-02) y decision del usuario; porque: cambiar la dependencia despues de publicar rompe a los consumidores
  - [ ] 4.7 Registrar con /adr-new un ADR que reemplaza lo que ADR 0003 y ADR 0007 dicen de lucide-vue-next y fija AnimateIcons solo como punto de extension `registerIcons`, sin integracion oficial — adr-new · fuente: docs/adr/0007-iconografia-lucide-base-animateicons-opcional.md; porque: los ADR aceptados son inmutables
  - [ ] 4.8 pruebas unitarias — generar/actualizar con test-gen (adversarial primero, happy path al final) en `packages/ui/tests/` con @vue/test-utils en happy-dom; cubren TODO el componente, presentacion incluida (decision del usuario: ningun componente sin probar, sin exencion de presentacion/UI; cobertura 80 % y mutacion 60 %, ADR 0012)
  - [ ] 4.9 doc-check — revisar/actualizar docs del flujo con docs-rewrite
- Conexiones: gherkin-gen, test-gen, docs-rewrite (cada una citada en el paso correspondiente)
- Pipeline del increment: `npm run typecheck`, theme-check, gherkin y Vitest acotado a lo cambiado (`bossdream.json > testing`, ADR 0012)
- Criterio de aceptacion: todos los AC de US-060 verificables y verdes; sin colores, radios ni sombras quemados
- Verificacion funcional: navegador (flujo feliz y validaciones rutinarias con Playwright sobre el catalogo o la demo)
- Revision de planeacion: PENDIENTE (borrador generado desde la biblia: cada paso trae fuente y porque, pero no paso document-explorer ni revision adversarial)

### Increment 5: Formatos regionales (US-070) — cubre spec AC-070.1, AC-070.2, AC-070.3
- Justificacion / fuentes: US-070 en `bossdream_projects/sistema-diseno-nebula/biblia/requerimientos.md:1617`. Dependencias declaradas: Ninguna de otras historias; la usan las historias de componentes. Se entrega como increment propio porque cada US tiene criterios de aceptacion verificables de forma independiente.
- Pasos:
  - [ ] 5.1 Implementar el cambio de US-070 en el modulo indicado — bossdream-coder · fuente: biblia/requerimientos.md:1617; porque: es el entregable de la historia
  - [ ] 5.2 Cumplir AC-070.1: Los tres formatos regionales base son México, Estados Unidos y Canadá, y se aplican a los componentes que tienen una diferencia por país. — fuente: biblia/requerimientos.md:1630; porque: criterio de aceptacion de US-070
  - [ ] 5.3 Cumplir AC-070.2: México es el formato regional por defecto. — fuente: biblia/requerimientos.md:1631; porque: criterio de aceptacion de US-070
  - [ ] 5.4 Cumplir AC-070.3: Quien use la librería puede añadir el formato de otro país desde un archivo de configuración, indicado con una propiedad del componente o precargado con un comando. — fuente: biblia/requerimientos.md:1632; porque: criterio de aceptacion de US-070
  - [ ] 5.5 Escenarios Gherkin con @cubre por criterio — gherkin-gen · fuente: plans/_TEMPLATE/example.feature; porque: etapa gherkin bloqueante del pipeline
  - [ ] 5.6 pruebas unitarias — generar/actualizar con test-gen (adversarial primero, happy path al final) en `packages/ui/tests/` con @vue/test-utils en happy-dom; cubren TODO el componente, presentacion incluida (decision del usuario: ningun componente sin probar, sin exencion de presentacion/UI; cobertura 80 % y mutacion 60 %, ADR 0012)
  - [ ] 5.7 doc-check — revisar/actualizar docs del flujo con docs-rewrite
- Conexiones: gherkin-gen, test-gen, docs-rewrite (cada una citada en el paso correspondiente)
- Pipeline del increment: `npm run typecheck`, theme-check, gherkin y Vitest acotado a lo cambiado (`bossdream.json > testing`, ADR 0012)
- Criterio de aceptacion: todos los AC de US-070 verificables y verdes; sin colores, radios ni sombras quemados
- Verificacion funcional: navegador (flujo feliz y validaciones rutinarias con Playwright sobre el catalogo o la demo)
- Revision de planeacion: PENDIENTE (borrador generado desde la biblia: cada paso trae fuente y porque, pero no paso document-explorer ni revision adversarial)

### Increment 6 (ultimo): QA Increment - cubre spec AC-051.1, AC-051.2, AC-051.3, AC-051.4, AC-052.1, AC-052.2, AC-053.1, AC-053.2, AC-053.3, AC-060.1, AC-060.2, AC-060.3, AC-070.1, AC-070.2, AC-070.3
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
