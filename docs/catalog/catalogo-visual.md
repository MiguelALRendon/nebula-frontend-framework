---
id: ref-catalogo-visual
title: Catálogo visual y regresión de capturas
type: reference
status: current
source: code
last_verified: 2026-12-12
symbols: [packages/ui/histoire.config.ts, packages/ui/playwright.config.ts, packages/ui/e2e/matrix.ts, packages/ui/src/utils/quality/matrix.ts]
related: [adr-0013, adr-0029]
---

# Catálogo visual y regresión de capturas

El catálogo usa Histoire 1.0.0-beta.2; la regresión visual usa capturas de Playwright sobre las historias compiladas.

## Añadir una historia

1. Crear `packages/ui/src/components/<Nombre>.story.vue` (gráficas: `src/charts/`) con `<Story id="<nombre en minúsculas>">` y un `<Variant id="<storyId>-<estado>">` por estado: `reposo`, `hover`, `presionado`, `foco`, `deshabilitado`, `cargando`.
2. Dentro de cada variante, un contenedor con `data-testid="story-root"`. Los estilos de la historia usan solo variables de `@miguelalrendon/tokens`.
3. Crear `packages/ui/e2e/<Nombre>.visual.spec.ts` (títulos con `@visual`) que recorra `buildMatrix()` de `./matrix` y llame a `applyCombo`. La prueba `tests/matrix.test.ts` falla si una historia no tiene su spec o este no usa la matriz.
4. Las historias nunca entran en `dist/` (`tsconfig.build.json` las excluye) ni en cobertura o mutación.

## Matriz

`buildMatrix()` produce 8 combinaciones: tema (`light`, `dark`) × densidad (`comfortable`, `compact`) × movimiento (`normal`, `reduce`). `applyCombo(page, combo)` fija `data-theme`, `data-density`, `data-motion` y `emulateMedia({ reducedMotion })`. En movimiento reducido el spec comprueba además que la duración de transición computada sea 0,01 ms o menos, porque la captura por sí sola no distingue ambos modos.

## URL de las historias

`http://localhost:6006/__sandbox.html?storyId=<storyId>&variantId=<variantId>`, sobre `story:build` más `story:preview`.

## Aprobar capturas

- Local: la comparación visual no corre (`ignoreSnapshots` fuera de CI); `npm run test:visual -w @miguelalrendon/ui` recorre las variantes sin comparar ni escribir capturas.
- Referencias oficiales: el job `update-baseline` de `visual-baseline.yml` corre por `workflow_dispatch` y también en cada `push` a `feature/sistema-diseno-nebula` que toque `packages/ui/src`, `packages/ui/e2e` o `packages/tokens` (GitHub solo permite lanzar `workflow_dispatch` desde la rama por defecto; el `push` es el disparo viable mientras el trabajo vive en la rama de la feature). Instala solo chromium y sube el artefacto; para usarlo: descargar el artefacto `visual-references`, copiarlo a `packages/ui/e2e/__screenshots__/` y commitearlo: ese commit revisado es la aprobación. Nunca se versionan capturas generadas en local ([ADR 0029](../adr/0029-referencias-de-capturas-versionadas-y-comparacion-en-ci.md)).
- En los `pull_request`, el job `verify` de `visual-baseline.yml` detecta si existen PNG en `packages/ui/e2e/__screenshots__/`: si no existen, omite `test:visual` y emite un aviso `Regresion visual omitida` en el log (accesibilidad y navegadores sí corren). Mientras no se versionen las referencias oficiales la regresión visual no bloquea la PR; en cuanto existen, `test:visual` es obligatorio y una referencia ausente falla.
- Un cambio visual intencional falla `test:visual` hasta que se regeneran y aprueban las referencias.
