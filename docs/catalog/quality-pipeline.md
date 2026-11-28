---
id: ref-quality-pipeline
title: Pipeline de calidad
type: reference
status: current
source: code
last_verified: 2026-11-28
symbols: [pipeline.json, bossdream.json, stryker-config.json, cucumber.js, vitest.config.ts]
related: [adr-0012, adr-0013]
---

# Pipeline de calidad

Definido en `pipeline.json` y ejecutado por `.claude/bossdream-hooks/pipeline.ps1`. Decisión: ADR 0012.

| Etapa | Estado | Comando / mecanismo |
|---|---|---|
| `build` | activa | `npm run typecheck` (`vue-tsc` en librería y demo) |
| `format` | desactivada | `npx prettier --check .` (Prettier no está instalado) |
| `theme-check` | activa | muro de estilos sobre `packages/tokens/css` (`bossdream.json` → `style`) |
| `gherkin` | activa | validación de escenarios `.feature` |
| `unit` | activa | `npm test -w @nebula/ui` (Vitest, jsdom, cobertura v8) |
| `mutation` | activa | `npx stryker run stryker-config.json` sobre `packages/ui/src/stores` y `utils` |
| `bdd` | CI | `npx cucumber-js` (`cucumber.js`: `tests/features/**/*.feature`) |
| `arch`, `integration`, `e2e`, `docdrift` | desactivadas | sin configurar |

## Línea base medida (2026-11-28)

- 12 pruebas, todas pasan (`packages/ui/tests/`).
- Cobertura sobre `stores`, `utils` y `components`: ≈ 13 %.
- Mutación: 16,92 % (umbral de bloqueo 0).

## Comandos útiles

- `npm test -w @nebula/ui`: pruebas con cobertura.
- `npx stryker run stryker-config.json`: mutación (Stryker no detecta `stryker-config.json` por sí solo).
- `plan-lock`: exige plan aprobado para editar `packages/**` y `apps/**`.
