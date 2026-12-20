# Instrucciones del agente

Este proyecto usa el framework **BossDream**. El flujo detallado y las reglas viven en skills; aqui solo lo esencial.

## Contexto

Core Tenets en @docs/constitution.md. Mapa del sistema en @docs/ARCHITECTURE.md.
Reglas de trabajo del responsable (verificación, auditorías, cierre) en @docs/reglas-de-trabajo.md.
Especificación visual (fuente de verdad de la identidad de diseño, parte de la biblia): @DESIGN.md. No se modifica para justificar decisiones de implementación; las ambigüedades se documentan en @DEMO-NOTES.md.

## Required Cycle

Tarea no trivial (>1 archivo o >15 lineas netas, decision de arquitectura, ambiguedad, o algo nuevo) → invocar la skill `bossdream` antes de tocar nada. "Done" = gates del `completion.json` en verde con evidencia mostrada, no la palabra "listo" (lo verifica el Stop hook).

## Comentarios

Tolerancia cero. Regla en @.claude/rules/comentarios.md, aplicada de forma determinista por el hook `comment-check`.

## Stack

- **Lenguaje/runtime:** Node 22 / TypeScript 6
- **Framework de UI:** Vue 3 (SFC con `<script setup lang="ts">`)
- **Bundler:** Vite 8 (la librería `@miguelalrendon/ui` en modo lib; la demo como app)
- **Gestor de paquetes:** npm workspaces (`packages/tokens`, `packages/ui`, `apps/demo`)
- **Test runner:** Vitest + Stryker JS (mutación) — pendiente de configurar
- **Convenciones propias del equipo:** estilos solo con variables CSS de `@miguelalrendon/tokens` (sin colores, radios ni sombras quemados); `DESIGN.md` es la fuente de verdad visual
