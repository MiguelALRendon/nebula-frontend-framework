# Design — HITO-003 Calidad verificable

> Diseno del hito. Modulo: nuevo `calidad-verificable`. Cubre FEAT-014.

## Contexto

Infraestructura de calidad que todo hito posterior consume. No hay componentes nuevos; el unico componente que se toca es el piloto `NButton` (nombre actual, `packages/ui/src/index.ts:7`; se renombra en HITO-019). Estado verificado del repo: `packages/ui/vitest.config.ts:9` usa `environment: 'jsdom'`; `packages/ui/package.json` declara `jsdom ^31.0.1` y no hay happy-dom, Histoire, `@playwright/test` ni axe instalados; `stryker-config.json` solo muta `stores` y `utils`; `pipeline.json` tiene `e2e` con `enabled: false`; el workflow `.github/workflows/quality-gate.yml` solo corre typecheck y `npm test`; el repo usa Node 22.22.1.

## Decisiones (opcion elegida vs descartadas)

| Decision | Elegida | Descartadas + por que | ADR / fuente |
|---|---|---|---|
| Catalogo y regresion visual | Histoire 1.0.0-beta.2 (autorizada por el usuario) mas capturas con Playwright | Storybook (ADR 0013); solo la demo (no detecta cambios de sombra o radio) | ADR 0013; biblia/notas.md |
| Referencias de capturas | Navegador real, generadas solo en CI (Linux de GitHub) | Contenedor fijo (descartado por el usuario); referencias locales (dependen del SO). Nota: ADR 0013 dice «entorno fijo en CI» y «las capturas se versionan»; las notas del usuario mandan y se propone enmendar el ADR | notas.md; ADR 0013 |
| Entorno de pruebas de componentes | happy-dom con @vue/test-utils | jsdom 31 (exige Node >=22.22.2; el repo usa 22.22.1); modo navegador de Vitest (Stryker no lo soporta) | ADR 0012; notas.md |
| «Codigo nuevo o modificado» | Script `scripts/check-changed-thresholds.mjs`: archivos cambiados contra `main` (git diff), cobertura por archivo desde el reporte `json` de Vitest, mutacion con `stryker --mutate <archivos>` | Umbral global (bloquearia con 13 %/17 %); `break` de Stryker activo (ADR 0012 lo difiere) | ADR 0012; stryker-config.json |
| Activacion del `break` de Stryker | Queda en 0 en el archivo; el umbral de 60 % se aplica solo al conjunto cambiado | Activarlo ya | ADR 0012 |
| Auditoria automatica de a11y | `@axe-core/playwright` sobre las historias de Histoire | Lighthouse (mide paginas, no componentes); pa11y | supuesto — verificar que axe-core 4.x cubre WCAG 2.2 AA en `wcag22aa` (https://github.com/dequelabs/axe-core/blob/develop/doc/API.md) |
| Medicion de peso | Script propio con `vite build` por entrada y gzip de Node (`zlib`) | bundlesize/size-limit: dependencia nueva sin necesidad | ADR 0014:21-24 (reglas de peso y carga diferida) |
| Mutacion de componentes | Stryker vitest-runner 10.1.1 (ya en package.json) ampliando `mutate` a `src/components/**/*.vue` | Modo navegador | ADR 0012 |

## Requisitos comunes por componente

Este hito no entrega componentes; la tabla cubre el piloto `NButton` y fija el contrato que usan los hitos siguientes.

| Componente | US-051 densidad | US-052 textos | US-053 cifras/estados | US-054 catalogo | US-055 a11y | US-057 presupuesto | US-060 iconos | US-070 formato regional |
|---|---|---|---|---|---|---|---|---|
| NButton (piloto) | aplica: se captura en comodo y compacto (la regla de densidad la implementa HITO-002) | aplica: `label` accesible; el texto propio lo pasa quien consume | no aplica: no muestra cifras ni estados de negocio | aplica: historia y matriz | aplica: auditoria axe y revision manual | aplica: entrada `NButton` | aplica: usa NIcon | no aplica: no formatea fecha ni numero |
| Infraestructura (scripts, config) | no aplica: sin UI | no aplica | no aplica | no aplica | no aplica | no aplica | no aplica | no aplica |

## Lineamientos

- Estilos solo con variables de `@nebula/tokens`; las historias de Histoire no definen colores propios (solo los tokens). Aplica unicamente a los archivos de UI (historia, piloto); no a scripts ni config.
- Sin comentarios en el codigo (regla `.claude/rules/comentarios.md`).
- Tactil 24 px: fuente biblia US-051 AC-051.2 (requerimientos.md:1212; AC-051.4 en :1214 dice que 44 px no se exige) y biblia/notas.md; el ADR 0004 solo para el mecanismo `--density`: «superado en 44 px; lo reemplaza el ADR 0019 de HITO-001».
- Las rutas de gobierno son `docs/catalog/checklist-validacion-componentes.md` y `docs/catalog/catalogo-subestados.md`; el resultado de validar el piloto se registra en `docs/catalog/registro-validacion/NButton.md`.

## Preguntas abiertas para el usuario

1. Piloto: ¿es aceptable `NButton` como unico componente con historia, matriz y auditoria en este hito? (supuesto del planner; el resto se hace por hito y en HITO-019).
2. Herramienta de auditoria: ¿se aprueba `@axe-core/playwright` como dependencia nueva? (ADR 0013 pide plan antes de instalar `histoire` y `@playwright/test`; axe no tiene ADR). supuesto — verificar.
3. ¿Se enmienda el ADR 0013 («entorno fijo», «versionadas») para reflejar la decision de referencias solo en CI? Propuesta: el orquestador abre la enmienda; este plan no toca docs/adr.
4. Ruta de aprobacion de capturas: ¿actualizar referencias mediante workflow manual (`workflow_dispatch`) o mediante comentario en PR? Supuesto del plan: `workflow_dispatch`.
5. Lista de «bibliotecas pesadas» para AC-057.4: se toma de biblia/notas.md (pdfjs-dist, Tiptap, @vue-flow/core, frappe-gantt); ¿falta alguna?
6. Presupuesto de fluidez (60 fps, AC-057): la biblia no define el metodo de medicion; supuesto: 60 fps medidos con `requestAnimationFrame` en Playwright durante la animacion del piloto, con tolerancia de 55 fps por variacion de CI. Confirmar.

## Prueba simultanea

Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest (`fileParallelism`), Playwright (`workers`: accesibilidad y regresion visual en la misma tanda) y Stryker (`concurrency`). Se serializa con motivo escrito: la medicion de peso (cada build usa el mismo directorio temporal) y la medicion de 60 fps (compite por CPU con otros workers y falsea el resultado). El reporte declara paralelo / serial / motivo con tiempos.
