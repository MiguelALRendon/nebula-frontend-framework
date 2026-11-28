---
status: accepted
date: 2026-11-28
deciders: [Responsable del proyecto]
---

# 0013. Catálogo con Histoire y pruebas de capturas visuales

## Context and Problem Statement

Una librería visual puede cambiar de aspecto por accidente (una sombra, un radio, una variable) sin que fallen las pruebas unitarias. Además, los consumidores necesitan documentación viva de cada componente y estado.

## Considered Options

- Histoire más capturas visuales con Playwright
- Solo la vista «Catálogo visual» de la demo
- Storybook más capturas

## Decision Outcome

Elegida: **Histoire (catálogo) + pruebas de capturas con Playwright**.

- Cada componente documenta todos sus estados en claro y oscuro, cómodo y compacto, y movimiento reducido.
- Las capturas de referencia se versionan; un cambio visual sin aprobación hace fallar el pipeline.
- La vista «Catálogo visual» de `apps/demo` se sustituye gradualmente por Histoire y permanece como demostración integrada.

### Consequences

- Positiva: los cambios visuales son siempre intencionales y revisables.
- Negativa: las capturas dependen del renderizado del navegador y requieren un entorno fijo en CI.
- Neutral: Histoire se elige por su integración nativa con Vue y Vite y su menor peso que Storybook.

## More Information

Dependencias nuevas: `histoire`, `@playwright/test`. Requieren plan antes de instalarse.
