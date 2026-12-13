---
status: accepted
date: 2026-12-12
deciders: [Responsable del proyecto]
---

# 0029. Referencias de capturas versionadas y comparación visual solo en CI

## Context and Problem Statement

El [ADR 0013](0013-catalogo-histoire-y-regresion-visual.md) pide versionar las capturas de referencia y fallar el pipeline ante un cambio visual, con un entorno fijo en CI. No dice dónde se generan ni dónde se comparan. Las capturas dependen del sistema operativo y de sus fuentes, así que una referencia local no sirve en CI.

## Considered Options

- Referencias generadas en CI y versionadas; comparación solo en CI
- Contenedor fijo para generar y comparar también en local
- Referencias locales sin versionar como compuerta

## Decision Outcome

Elegida: **referencias generadas en CI y versionadas en `packages/ui/e2e/__screenshots__/`; la comparación visual corre solo en CI**. Precisa el ADR 0013, que sigue vigente.

- `playwright.config.ts` declara `ignoreSnapshots` fuera de CI: en local los specs `@visual` recorren las variantes sin comparar ni escribir capturas.
- El job `update-baseline` de `visual-baseline.yml` genera las referencias; revisarlas y commitearlas es la aprobación del cambio visual.
- El job `verify` compara en cada pull request.

### Consequences

- Positiva: una sola fuente de referencias, en un entorno fijo.
- Negativa: un cambio visual no se detecta antes de la pull request.
- Neutral: hasta que se versionen las primeras referencias, `verify` omite la comparación con un aviso.

## More Information

[Catálogo visual](../catalog/catalogo-visual.md).
