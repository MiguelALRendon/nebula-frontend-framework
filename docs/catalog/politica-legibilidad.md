---
id: ref-politica-legibilidad
title: Política de legibilidad
type: reference
status: current
source: code
last_verified: 2026-12-05
symbols: [packages/ui/e2e/a11y.ts, packages/ui/e2e/fixtures/BotonSobreBlur.story.vue, packages/ui/src/utils/quality/contrast.ts]
related: [adr-0010]
---

# Política de legibilidad

Si el blur, la sombra o la transparencia bajan el contraste bajo 4,5:1 (texto) o 3:1 (iconos, controles y anillo de foco), se reduce el efecto, no el contraste. La legibilidad prevalece sobre el efecto visual (AC-055.4).

## Cómo se comprueba

- La fixture `packages/ui/e2e/fixtures/BotonSobreBlur.story.vue` pone un botón y un texto sobre una superficie translúcida con `backdrop-filter`, usando solo valores de tokens.
- `measureContrast` compara el color de primer plano con el peor píxel del fondo ya difuminado, en claro y oscuro.
- La variante `excesiva` (superficie sin opacidad) debe incumplir en claro; es el control negativo que prueba que la medición detecta el problema.
- Si una superficie de vidrio real incumple, se sube su opacidad (`--glass-bg-strong`) o se baja el blur; nunca se aclara el texto por debajo del umbral.
