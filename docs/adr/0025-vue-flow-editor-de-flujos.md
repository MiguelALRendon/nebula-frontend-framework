---
status: accepted
date: 2026-12-18
deciders: [responsable del proyecto]
---

# 0025. Vue Flow para el editor de flujos

## Context and Problem Statement

`NebulaFlowEditor` (US-062, HITO-017) ofrece nodos de una etiqueta, conexión entre nodos, zoom y ajustar vista. Un editor de flujos propio tiene un costo desproporcionado. La [constitución](../constitution.md) admite una biblioteca envuelta, vestida con tokens y cargada de forma diferida, y el [ADR 0014](0014-rendimiento-y-dependencias-externas.md) exige un ADR por biblioteca.

## Considered Options

- `@vue-flow/core` 1.48.2 (MIT), con `import()`.
- Editor propio (descartado: costo desproporcionado).

## Decision Outcome

Elegida: **`@vue-flow/core` 1.48.2, exacta y en `dependencies`**.

- Subruta propia `@miguelalrendon/ui/flow-editor`; la raíz no importa la biblioteca de forma estática.
- `v-model` de `{ nodes, edges }`; teclado para mover nodos y conectar (decisión del responsable, 2026-12-18).
- Peso medido con `npm run perf -w @miguelalrendon/ui -- NebulaFlowEditor` (2026-12-18): entrada estática de 30.98 kB de JS y 2.59 kB de CSS gzip (dentro de 60 y 10); lo diferido es un fragmento de 56.59 kB de JS gzip, dentro del tope de 100 kB, y 0 kB de CSS: no se importa la hoja de la biblioteca (tiene colores literales que `theme-check` prohíbe) y sus reglas estructurales se reescriben con tokens en el componente.
- Teclado: se desactiva el de Vue Flow (`disable-keyboard-a11y` y teclas en `null`) y el componente maneja flechas, Supr, Enter y `C` en el contenedor, sobre los nodos que la biblioteca ya vuelve enfocables; las aristas dejan de ser enfocables y llevan nombre traducido. No hizo falta bifurcar la biblioteca.

### Consequences

- Positiva: lienzo de nodos y aristas sin construirlo.
- Negativa: la biblioteca trae teclado propio y estilos que hay que neutralizar o vestir con tokens.
- Neutral: la entrada estática cumple 60 kB y 10 kB.

## More Information

[plans/hito-017-componentes-complejos-1](../../plans/hito-017-componentes-complejos-1/plan.md), [ADR 0014](0014-rendimiento-y-dependencias-externas.md) y [ADR 0023](0023-biblioteca-del-gantt.md).
