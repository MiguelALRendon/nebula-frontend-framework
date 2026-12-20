---
status: accepted
date: 2026-11-28
amended-by: 0030 (Firefox)
deciders: [Responsable del proyecto]
---

# 0011. Soporte de navegadores evergreen modernos

> Enmendado por [ADR 0030](0030-retiro-de-firefox.md) en lo relativo a Firefox.

## Context and Problem Statement

La identidad usa `backdrop-filter`, container queries, `color-mix()`, `:has()` y propiedades modernas de CSS. Cuanto más antiguo sea el navegador soportado, más fallbacks costosos hay que mantener, y `DESIGN.md` §6.3 ya indica degradar el efecto antes que la legibilidad.

## Considered Options

- Últimas 2 versiones de Chrome, Edge, Firefox y Safari
- Lo anterior más Safari/iOS 15
- Navegadores corporativos de 4-5 años

## Decision Outcome

Elegida: **últimas 2 versiones de Chrome, Edge, Firefox y Safari** (aproximadamente 2023 en adelante).

Si `backdrop-filter` no está disponible o el dispositivo no sostiene el efecto, el vidrio degrada a un fondo semitransparente más opaco (legibilidad primero).

### Consequences

- Positiva: CSS moderno sin fallbacks complejos; menos código y menos pruebas.
- Negativa: se excluyen navegadores corporativos antiguos.
- Neutral: se evaluará la compatibilidad con un linter de navegadores en CI.

## More Information

Constitución, Restricciones.
