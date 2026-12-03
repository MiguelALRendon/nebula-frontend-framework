# Plan — HITO-020 Publicación y guías

> Referencia: `spec.md` (QUE), `design.md` (diseño y lista de archivos). Agrupamiento: propuesta del planner confirmada por el usuario.

## Rama
- Rama de origen: main · rama actual y de trabajo: feature/sistema-diseno-nebula
- Decision: main es intocable; una sola rama de trabajo compartida por los 20 hitos

## Commitear al finalizar
- Commitear al finalizar: si (sin push; decision del usuario: dejar rastro por hito). Mensaje con commit convencional (`feat:`/`docs:`/`chore:`).

## Modulo
- tipo: existente
- nombre: packages/ui y packages/tokens (solo metadatos de empaquetado), raiz del repo, `.github/`, `.changeset/` y `docs/`

## Razon de ser

Dejar los dos paquetes listos para publicarse con licencia MIT mediante Changesets y CI con aprobacion, y escribir las guias publicas para armar componentes con la libreria publicada.

## EJECUCION MANUAL (decision del usuario, notas.md)

Este hito lo ejecuta el usuario a mano: los pasos de abajo son una guia de trabajo. No se ejecuta con `/bossdream-implement` ni lo toca ningun agente. Los bloqueantes reales quedan diferidos hasta llegar aqui y se resuelven en este orden (B1 primero porque puede cambiar los nombres):

- B1. Scope `@nebula` en npm: comprobar si esta libre y reservarlo (entendimiento.md:121 y :137). Si esta ocupado, ADR antes de cualquier otro paso (AC-058.4).
- B2. Cuenta y organizacion npm `@nebula`; acceso publico explicito en ambos paquetes (los paquetes con scope son privados por defecto; supuesto — verificar: https://docs.npmjs.com/creating-and-publishing-scoped-public-packages).
- B3. Remoto de GitHub inexistente (`git remote -v` vacio): crearlo; `repository.url` debe coincidir exacto con el para OIDC.
- B4. Autenticacion de CI, decision diferida: publicacion de confianza OIDC o token granular con Bypass 2FA. Supuesto — verificar: https://docs.npmjs.com/trusted-publishers (OIDC requiere npm CLI >=11.5.1, Node >=22.14, `id-token: write`); token clasico revocado y granulares con caducidad maxima de 90 dias (verificar en https://docs.npmjs.com/about-access-tokens). Hoy Node es 22.22.1.
- B5. Aprobacion de la publicacion: entorno de GitHub con revisores o aprobacion del PR de versiones de Changesets. Decision diferida.
- B6. Ajuste del repo en GitHub «Allow GitHub Actions to create and approve pull requests» y proteccion de `main` (supuesto — verificar: https://github.com/changesets/action).

## Decisiones del usuario aplicables a este plan

- Pruebas: ningun componente sin probar; cobertura 80 % y mutacion 60 % sobre todo el codigo nuevo o modificado (este hito no cambia codigo de componentes).
- qa.mode = costoso.
- Commit por hito, sin push.

## Pruebas simultaneas (directiva del usuario)

Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.

## Flujo (que / por que)

Un increment por US (US-058, US-068) y un QA Increment final. Orden obligatorio: Increment 1 antes que el 2 (las guias citan la version publicada).

## Clasificacion

tipo: add-to-flow   ·   complejidad: large

## Investigacion (research-log)
| Pregunta | Tool/agente | Hallazgo | Como informo el plan |
|---|---|---|---|
| Que existe para publicar | Bash `ls`, `git remote -v`, Read package.json | Sin `LICENSE`, `.changeset/`, remoto; solo `.github/workflows/quality-gate.yml`; `packages/*/package.json` sin `license`/`repository`/`publishConfig` | Lista de archivos en design.md y pasos 1.2-1.9 |
| Conflicto de versionado en 0.x | Read docs/adr/0009:25 y requerimientos.md:1371 | ADR 0009 admite incompatibles en minor antes de 1.0.0; AC-058.3 exige mayor | Decision en design.md (la biblia manda) y pregunta abierta 1; paso 1.6 |
| Acoplamiento entre paquetes | Read packages/ui/package.json | `peerDependencies["@nebula/tokens"]: "^0.1.0"` y la demo usa `"*"`; en 0.x un minor de tokens saldria del rango | Paso 1.7 |
| Cierre del hito y publicacion irreversible | Read entendimiento.md:157 | Exito = CI publica primera version tras aprobacion; el primer consumo por el generador queda fuera | Paso 1.12 (publicar solo con aprobacion) y spec "Fuera de alcance" |
| Que se empaqueta hoy | Read packages/ui/package.json, apps/demo/vite.config.ts:7-8 | `files` y `exports` definidos; la demo valida `dist` con `NEBULA_DIST=1` | Pasos de verificacion 1.9-1.10 |
| Pipeline que valida docs | Read pipeline.json | La etapa `docdrift` esta `enabled: false`; no hay etapa de docs activa | Increment 2 verifica con comandos propios (grep, enlaces), no con una etapa |

## Impacto cross-flow
| Flujo afectado | Verificado con | ¿Choca? | Mitigacion |
|---|---|---|---|
| package.json de los dos paquetes | Read | Si: campos de publicacion y dependencias internas | `npm pack --dry-run` y tarball instalado en carpeta temporal antes de publicar |
| `quality-gate.yml` | Read .github/workflows/quality-gate.yml | Si: se anade verificacion de Changeset | Probar en un PR de prueba |
| Renombrado de HITO-019 | Read spec.md dependencias | Si: publicar antes congela nombres | Prerrequisito: HITO-019 cerrado |

## Deuda tecnica (docs/TECH_DEBT.md, filas cuya columna Hito incluye HITO-020)
| Fila | Decision |
|---|---|
| TD-03 (stryker `break: 0`, `mutate` acotado, `bdd` sin features) | No se paga: la paga HITO-003 (y 011). Aqui solo se comprueba en 1.10 que `npx stryker run stryker-config.json` y el pipeline corren antes de publicar |
| TD-04 (tres convenciones de nombres en `index.ts`) | No se paga: la paga HITO-019; prerrequisito de este hito |
| TD-13 (singletons `stores/menu.ts`, `stores/toasts.ts`) | No se paga: la pagan HITO-012/013; afecta solo la serializacion en el QA (paso 3.2) |
| TD-14 (`lucide-vue-next`, `vite.config.ts:9`) | No se paga: la paga HITO-002; en 1.9 se verifica que `packages/ui/package.json` ya no depende de `lucide-vue-next` |
| TD-19 (`any` en API publica) | No se paga: la paga HITO-019 |
| TD-25 (una sola entrada, `sideEffects`, `--coverage` forzado) | Parcial: no se cambia la configuracion de entradas (la pagan HITO-014/017/018); el paso 1.9 revisa `sideEffects` y `files` del tarball final |
| TD-26 (`body { overflow: hidden }`, radios duplicados en tokens) | No se paga: la paga HITO-001/009/016; solo se verifica que el tarball de tokens contenga el CSS vigente |

## Decisiones (opcion elegida vs descartadas)
Ver tabla de decisiones en `design.md` (ADR 0015, ADR 0009, notas.md).

## Increments

### Increment 1: Empaquetado y publicacion (US-058) — cubre spec AC-058.1, AC-058.2, AC-058.3, AC-058.4
- Justificacion / fuentes: US-058 en `bossdream_projects/sistema-diseno-nebula/biblia/requerimientos.md:1356`; ADR 0003 y 0015; entendimiento.md:115-116 (entrega y nombre de publicacion).
- Precondicion (supuesto — verificar): HITO-001, 002, 003 y 019 cerrados (spec.md "Dependencias de hitos previos"); si no, detener.
- Pasos (los hace el usuario, en este orden):
  - [ ] 1.1 Comprobar el scope `@nebula`: `npm view @nebula/ui` y `npm view @nebula/tokens` (404 = paquete libre) y abrir https://www.npmjs.com/org/nebula para ver si la organizacion existe (supuesto — verificar). Si esta libre, crear la organizacion `nebula` en npm; si esta ocupado, redactar `docs/adr/0027-nombre-de-publicacion.md` con `docs/adr/0000-template.md` (status proposed hasta aprobacion; supuesto — verificar numero) que sustituye a ADR 0003 y renombrar paquetes, `peerDependencies` y los imports de `apps/demo` antes de seguir. — AC-058.4 · fuente: entendimiento.md:116 y :121; docs/adr/0003 "More Information"; porque: el nombre manda sobre todo lo demas. Verificacion: salida de los comandos pegada en el registro del hito; si hubo cambio, el ADR existe antes de 1.12.
  - [ ] 1.2 Crear `LICENSE` en la raiz con el texto MIT y titular definido por el usuario (supuesto — verificar titular). — AC-058.1 · fuente: docs/adr/0003 «licencia MIT»; porque: MIT es obligatoria. Verificacion: `head -3 LICENSE` muestra «MIT License».
  - [ ] 1.3 Editar `packages/tokens/package.json`: anadir `"license": "MIT"`, `"repository": {"type":"git","url":"<url exacta del remoto>","directory":"packages/tokens"}`, `"publishConfig": {"access":"public"}`, `homepage`, `keywords`; mantener `files: ["css","README.md"]`. — AC-058.1 · fuente: packages/tokens/package.json (hoy sin esos campos); porque: acceso publico explicito y OIDC exige `repository.url`. Verificacion: `node -e "const p=require('./packages/tokens/package.json');console.log(p.license,p.publishConfig)"` imprime `MIT { access: 'public' }`.
  - [ ] 1.4 Editar `packages/ui/package.json` con los mismos campos (`directory: "packages/ui"`); comprobar `files: ["dist","README.md"]`. — AC-058.1 · fuente: packages/ui/package.json; porque: igual que 1.3. Verificacion: mismo comando sobre `packages/ui`.
  - [ ] 1.5 Actualizar `packages/tokens/README.md` y `packages/ui/README.md` con instalacion (`npm install @nebula/ui @nebula/tokens vue`), importacion de `@nebula/tokens/index.css` y `@nebula/ui/style.css`, y un ejemplo minimo de uso con `NebulaProvider`; enlazar a las guias (Increment 2). — AC-058.1 · fuente: packages/ui/package.json `exports`; packages/tokens/package.json `exports`; porque: es la portada del paquete en npm. Verificacion: `npm pack --dry-run` lista el README en cada tarball.
  - [ ] 1.6 Resolver AC-058.3 en 0.x: documentar en `docs/to-skills/publicar-con-changesets.md` (guia, ver 2.3) la tabla de clasificacion: renombrar/eliminar props, eventos, slots, servicios, directivas o nombres de tokens = `major`; anadir componentes, props opcionales o tokens = `minor`; solo valores de tokens = `minor`; correccion sin cambio de API = `patch`. Registrar la decision sobre 0.x (pregunta abierta 1 de design.md; supuesto — verificar: la biblia manda sobre ADR 0009:25). — AC-058.3 · fuente: requerimientos.md:1371-1374 (incluye el ejemplo «renombra un token CSS ⇒ mayor»); docs/adr/0009:18-25; porque: sin una regla escrita cada autor clasifica distinto. Verificacion: la tabla existe y el ejemplo del token renombrado esta marcado `major`.
  - [ ] 1.7 Dependencia interna: en `.changeset/config.json` (paso 1.8) fijar `updateInternalDependencies: "patch"`; comprobar que `peerDependencies["@nebula/tokens"]` de `@nebula/ui` se actualiza al versionar (`npx changeset version` en una rama de prueba y revisar el diff, supuesto — verificar el comportamiento con peers en 0.x). — AC-058.3 · fuente: packages/ui/package.json (`"@nebula/tokens": "^0.1.0"`); docs/adr/0015 «versionan de forma independiente»; porque: en 0.x un minor de tokens saldria del rango `^0.1.0` y el peer quedaria roto. Verificacion: tras versionar, el peer cubre la version nueva de tokens.
  - [ ] 1.8 Instalar y configurar Changesets: `npm install -D @changesets/cli -w .` y `npx changeset init`; en `.changeset/config.json` poner `"access": "public"`, `"baseBranch": "main"`, `"ignore": ["@nebula/demo"]`; anadir en el `package.json` raiz los scripts `"changeset": "changeset"`, `"version-packages": "changeset version"`, `"release": "npm run build:lib && changeset publish"`. — AC-058.2 · fuente: docs/adr/0015 «Decision Outcome»; package.json raiz (scripts actuales: dev, build:lib, build, typecheck); https://github.com/changesets/changesets (supuesto — verificar claves); porque: sin esto no hay changelog ni publicacion reproducible. Verificacion: `npx changeset status` no falla y `npm run release -- --help` no se usa sin aprobacion (no ejecutar `release`).
  - [ ] 1.9 Verificar el empaquetado sin publicar: `npm run build:lib`, luego `npm pack --dry-run -w @nebula/tokens` y `npm pack --dry-run -w @nebula/ui`; revisar que el tarball de ui incluye `dist/nebula-ui.js`, `dist/style.css`, `dist/index.d.ts`, README y LICENSE, que no incluye `src/`, tests ni `apps/`, y que `dependencies` no contiene `lucide-vue-next` (HITO-002). — AC-058.1 · fuente: packages/ui/package.json `main`/`types`/`exports`; apps/demo/vite.config.ts:7-8; TD-14, TD-25; porque: un tarball incompleto es irreversible una vez publicado. Verificacion: salida de `--dry-run` guardada; `NEBULA_DIST=1 npm run build -w @nebula/demo` termina sin errores.
  - [ ] 1.10 Instalar los tarballs en una carpeta temporal fuera del repo: `npm pack -w @nebula/tokens -w @nebula/ui --pack-destination /tmp/nebula-pack`, luego `mkdir /tmp/nebula-consumer && cd /tmp/nebula-consumer && npm init -y && npm install vue /tmp/nebula-pack/*.tgz` y comprobar con `node --input-type=module -e "import('@nebula/ui').then(m=>console.log(Object.keys(m).length))"` que el import resuelve y exporta simbolos; anadir `import '@nebula/tokens/index.css'` en un build minimo de Vite. Antes correr `npm run typecheck`, `npm test -w @nebula/ui` y `npx stryker run stryker-config.json` en verde. — AC-058.1 · fuente: pipeline.json (etapas build, unit, mutation); porque: prueba lo que vera un consumidor externo, incluido el generador. Verificacion: el import funciona y el CSS se resuelve.
  - [ ] 1.11 Crear `.github/workflows/release.yml` (disparo `push` a `main`, `concurrency`, `permissions: contents: write, pull-requests: write, id-token: write`, `environment: npm-publish` con revisores, `actions/setup-node` Node 22.x con `registry-url`, `npm ci`, `npm run typecheck`, `npm test -w @nebula/ui`, `changesets/action` con `version: npm run version-packages` y `publish: npm run release`); autenticacion segun B4. Anadir en `quality-gate.yml` (hoy sin ese paso, lineas 1-18) un paso `npx changeset status --since=origin/main` en pull request y un paso de validacion de commit convencional (supuesto — verificar herramienta, p. ej. `@commitlint/cli`). — AC-058.1, AC-058.2 · fuente: .github/workflows/quality-gate.yml; docs/adr/0015 «Una accion de CI genera el changelog y publica en npm tras la aprobacion»; https://github.com/changesets/action (supuesto — verificar entradas); porque: AC-058.1 exige publicar desde CI solo tras aprobacion y AC-058.2 exige Changeset y pipeline en verde en cada PR. Verificacion: un PR de prueba sin changeset falla el chequeo; con changeset pasa; el job de publicacion queda en espera de revisor.
  - [ ] 1.12 Proteger `main` en GitHub (PR obligatorio y `quality-gate` requerido), activar «Allow GitHub Actions to create and approve pull requests» y, con aprobacion explicita del solicitante, aprobar el entorno `npm-publish` para publicar la primera version; confirmar con `npm view @nebula/ui version` y `npm view @nebula/tokens license`. — AC-058.1, AC-058.2 · fuente: entendimiento.md:115 y :157; design.md "Riesgos"; porque: sin aprobacion no hay publicacion y no se puede deshacer. Verificacion: ambos paquetes aparecen en npm con `license MIT`. Si la aprobacion no se da, el hito queda sin cerrar.
  - [ ] 1.13 Gherkin: crear `tests/features/hito-020-us-058.feature` con 4 escenarios @cubre: (a) un Changeset que renombra un token CSS clasifica `major` (AC-058.3, ejemplo de requerimientos.md:1374); (b) un cambio solo de valor de token clasifica `minor` (AC-058.3); (c) un PR sin Changeset es rechazado por el chequeo (AC-058.2); (d) ambos `package.json` declaran `license` MIT y `publishConfig.access` public (AC-058.1). Steps en `tests/steps/hito-020-us-058.steps.ts` (cucumber.js:1) que leen los archivos del repo. Adversarial primero, un happy path al final. — gherkin-gen (bossdream-core:gherkin-gen) · fuente: cucumber.js:1; plans/_TEMPLATE/example.feature; porque: etapa `gherkin` del pipeline.
  - [ ] 1.14 Prueba automatica de metadatos: `packages/ui/tests/publicacion.test.ts` (happy-dom, test-gen) que lee `packages/ui/package.json` y `packages/tokens/package.json` y afirma `license === 'MIT'`, `publishConfig.access === 'public'`, `repository.url` presente, `files` existentes en disco tras `build:lib` y ausencia de `lucide-vue-next` en `dependencies`; casos adversariales primero (campo ausente, `files` apuntando a ruta inexistente). — AC-058.1 · fuente: decisiones del usuario (ningun codigo sin probar); porque: evita que una regresion de metadatos llegue a publicarse. Verificacion: `npm test -w @nebula/ui`. Nota: no hay logica de componente; la mutacion 60 % no aplica a JSON, se declara en el QA.
  - [ ] 1.15 doc-check: actualizar `docs/catalog/quality-pipeline.md` (workflow de release y gate de Changeset) y `docs/ARCHITECTURE.md` (seccion de publicacion) con `bossdream-core:docs-rewrite`; mover a ADR 0015 «Pendiente» solo por nuevo ADR, no editar ADR aceptado. — fuente: docs/README.md (Diataxis; catalog = descripcion sistematica); porque: la documentacion no debe derivar del pipeline.
- Pipeline del increment: `npm run typecheck`, theme-check, gherkin, `npm test -w @nebula/ui`, `npx cucumber-js`, `npx stryker run stryker-config.json` (pipeline.json; el e2e esta deshabilitado).
- Criterio de aceptacion: los cuatro AC-058.x verificados con las salidas de 1.1, 1.9-1.12 y los escenarios 1.13.
- Verificacion funcional (sin Playwright; no hay UI nueva): (1) tarball instalado en carpeta temporal resuelve `@nebula/ui` y el CSS (1.10); (2) `NEBULA_DIST=1 npm run build -w @nebula/demo` compila; (3) PR de prueba sin changeset falla el chequeo y con changeset pasa (1.11); (4) tras aprobacion, `npm view @nebula/ui` devuelve la version publicada (1.12).
- Revision de planeacion: PENDIENTE (reescrito tras revision adversarial 2026-12-02; falta segunda pasada independiente)

### Increment 2: Guias y manuales publicos (US-068) — cubre spec AC-068.1, AC-068.2
- Justificacion / fuentes: US-068 en `requerimientos.md:1576`; dependencia US-058 (`:1586`). Rutas segun Diataxis (docs/README.md): procedimientos en `docs/to-skills/`, aprendizaje en `docs/human-explanations/`.
- Precondicion: Increment 1 cerrado (la guia de consumo cita la version publicada).
- Pasos:
  - [ ] 2.1 Crear `docs/human-explanations/primeros-pasos-con-nebula.md`: instalar `@nebula/ui` y `@nebula/tokens`, importar CSS, montar `NebulaProvider` y renderizar un primer componente; ejemplo ejecutable en un proyecto Vite+Vue vacio. — AC-068.1 · fuente: packages/ui/src/index.ts (grep del nombre real `NebulaProvider`); docs/README.md; porque: es el recorrido de aprendizaje. Verificacion: reproducir los comandos en una carpeta temporal y capturar el resultado.
  - [ ] 2.2 Crear `docs/to-skills/armar-un-componente.md`: procedimiento paso a paso para componer una interfaz con los componentes (elegir componente en `docs/catalog/ui-components.md`, props/eventos/slots, estilos solo con variables CSS de `@nebula/tokens`, textos con i18n inyectable, iconos con `registerIcons`), con la lista de verificacion del checklist de `docs/catalog/checklist-validacion-componentes.md` (supuesto — verificar: HITO-001 cerrado y checklist aprobado, AC-066.2; si no, detener). — AC-068.1 · fuente: docs/catalog/ui-components.md; docs/adr/0008 y 0007; porque: es el procedimiento que pide la US. Verificacion: cada enlace interno resuelve (`grep -o "](\.\./[^)]*)" docs/to-skills/armar-un-componente.md` y comprobar rutas con `ls`).
  - [ ] 2.3 Crear `docs/to-skills/publicar-con-changesets.md` (contribuir): como crear un Changeset (`npx changeset`), tabla major/minor/patch de 1.6, flujo PR → CI → aprobacion → publicacion. — AC-068.1 · fuente: docs/adr/0009 y 0015; porque: un tercero que contribuye necesita el procedimiento.
  - [ ] 2.4 Crear `docs/to-skills/personalizar-tokens-y-tema.md`: sobrescribir variables CSS de `@nebula/tokens` (claro/oscuro, densidad) sin tocar la libreria. — AC-068.1 · fuente: docs/catalog/design-tokens.md; porque: segunda tarea habitual de un consumidor.
  - [ ] 2.5 Redaccion para cualquier usuario: las guias no asumen el ERP ni el generador; los ejemplos usan datos genericos. Verificacion: `grep -nEi "ERP|generador de interfaces" docs/human-explanations/primeros-pasos-con-nebula.md docs/to-skills/armar-un-componente.md docs/to-skills/publicar-con-changesets.md docs/to-skills/personalizar-tokens-y-tema.md` no devuelve resultados salvo una nota que diga que la libreria es agnostica del dominio. — AC-068.2 · fuente: requerimientos.md:1590; entendimiento.md §9 «componentes agnosticos del dominio»; porque: el publico es cualquier usuario.
  - [ ] 2.6 Enlazar las cuatro guias desde `docs/ARCHITECTURE.md`, `docs/README.md` y los README de ambos paquetes (1.5); reglas Diataxis: una sola modalidad por archivo. — AC-068.1 · fuente: docs/README.md; porque: una guia sin enlace no se encuentra. Verificacion: `grep -n "primeros-pasos-con-nebula\|armar-un-componente" docs/ARCHITECTURE.md docs/README.md packages/ui/README.md`.
  - [ ] 2.7 Pruebas unitarias: no aplica (entregable solo documental). Se comprueba con las verificaciones de 2.1-2.6 y `bossdream-core:docs-rewrite --check` sin hallazgos.
  - [ ] 2.8 doc-check: ejecutar `bossdream-core:docs-rewrite --check` sobre `docs/`. — fuente: docs/README.md; porque: la etapa `docdrift` de pipeline.json esta desactivada, la comprobacion es manual.
- Pipeline del increment: `docs-rewrite --check` sin hallazgos, comandos de verificacion de 2.2 y 2.5, `npm run typecheck`.
- Criterio de aceptacion: AC-068.1 (cuatro guias con ruta y enlace) y AC-068.2 (grep sin referencias al ERP) verificables.
- Verificacion funcional: no aplica: entregable solo documental; el recorrido de 2.1 se reproduce a mano en carpeta temporal.
- Revision de planeacion: PENDIENTE (reescrito tras revision adversarial 2026-12-02; falta segunda pasada independiente)

### Increment 3 (ultimo): QA Increment — cubre spec AC-058.1, AC-058.2, AC-058.3, AC-058.4, AC-068.1, AC-068.2
- Justificacion / fuentes: ultimo increment obligatorio; QA profundo en `bossdream.json > qa.mode` = costoso. Como el hito es manual, el usuario ejecuta los comandos o invoca a mano las skills `bossdream-core:qa-increment` y `bossdream-core:qa-run`.
- Casos reales del inventario: tests/features/hito-020-us-058.feature (4 escenarios), `packages/ui/tests/publicacion.test.ts`, tarball en carpeta temporal, verificacion de enlaces y grep de las guias. No hay componentes ni flujos multi-componente: no se invoca flow-test-gen.
- Pasos:
  - [ ] 3.1 Ejecutar `bossdream-core:qa-increment`: inventario de pruebas, QA Manager, `qa-run` en el modo de `bossdream.json > qa.mode`, Test Critic, re-verificacion. — fuente: skill bossdream-core:qa-increment; porque: cierre de calidad del hito.
  - [ ] 3.2 PRUEBAS SIMULTANEAS OBLIGATORIAS: el Test Inventory marca por caso si es paralelizable. Se ejecutan en simultaneo, dentro de cada ejecutor, las paralelizables: Vitest (archivos en paralelo, `fileParallelism`), Cucumber (escenarios que solo leen archivos) y Stryker (`concurrency`); Playwright no aplica (sin UI). `qa-run` en modo costoso recorre los casos obligatorios uno por uno y ninguno se omite. Se serializan con motivo escrito: el tarball instalado en carpeta temporal (comparte `/tmp/nebula-pack`) y el PR de prueba en GitHub (estado externo). — fuente: instruccion del usuario en `/bossdream-plan`; skill bossdream-core:qa-run; porque: se prueba la capacidad de multitesting simultaneo.
  - [ ] 3.3 El Reporte de Desarrollo incluye la tabla «paralelo / serial / motivo» con tiempos de cada tanda. — fuente: misma instruccion; porque: es la evidencia del multitesting.
- Conexiones: `bossdream-core:qa-increment`, `bossdream-core:qa-run`, agentes `bossdream-qa-planner` y `bossdream-qa-auditor`.
- Pipeline del increment: `test-checks` en verde con veredicto `QA VERDICT: ACCEPTED`.
- Criterio de aceptacion: veredicto ACCEPTED sin razones abiertas y reporte con la tabla paralelo/serial; ninguna prueba paralelizable corrida en serie sin justificacion.
- Verificacion funcional: la ejecuta `qa-run` sobre los casos del inventario (sin UI, sin datos: no hay Playwright ni dbhub).
- Revision de planeacion: PENDIENTE (reescrito tras revision adversarial 2026-12-02; falta segunda pasada independiente)
