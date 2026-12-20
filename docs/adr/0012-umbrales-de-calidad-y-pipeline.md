---
status: accepted
date: 2026-11-28
amended-by: 0030 (Firefox)
deciders: [Responsable del proyecto]
---

# 0012. Umbrales de calidad y pipeline local de BossDream

> Enmendado por [ADR 0030](0030-retiro-de-firefox.md) en lo relativo a Firefox.

## Context and Problem Statement

El proyecto usa BossDream con un pipeline local (compilación de tipos, `theme-check`, Gherkin, pruebas unitarias, mutación) y BDD en CI. Hay que fijar cuánta cobertura y mutación se exige para que el pipeline no sea decorativo ni paralice el avance.

## Considered Options

- Cobertura 80 % y mutación 60 % sobre el código cambiado
- Cobertura 90 % y mutación 75 %
- Solo línea base, sin bloqueo

## Decision Outcome

Elegida: **80 % de cobertura y 60 % de mutación sobre el código nuevo o modificado**. La línea base actual (≈13 % de cobertura y ≈17 % de mutación sobre `stores` y `utils`) se eleva de forma gradual y el bloqueo (`break`) de Stryker se activa cuando la línea base lo permita.

El pipeline local es: `build` (`npm run typecheck`), `theme-check` (muro de estilos sobre `packages/tokens/css`), `gherkin`, `unit` (Vitest) y `mutation` (Stryker); `bdd` (cucumber-js) corre en CI. La etapa `format` permanece desactivada hasta adoptar Prettier.

### Consequences

- Positiva: exigencia proporcional a lo que se toca, sin congelar el avance.
- Negativa: mientras la línea base sea baja, los umbrales son una meta y no un bloqueo efectivo para código antiguo.
- Neutral: los componentes puramente visuales se complementan con capturas (ADR 0013), no solo con pruebas unitarias.

## More Information

Archivos: `bossdream.json`, `pipeline.json`, `stryker-config.json`, `packages/ui/vitest.config.ts`.

## Enmienda 2026-12-12

Aprobada por el responsable: el pipeline local ya no ejecuta mutación y el e2e local corre solo en Chromium. La mutación y el e2e en Firefox y WebKit corren en CI. Los umbrales no cambian; `check:changed` mide en local solo cobertura y con `--mutation` añade mutación.
