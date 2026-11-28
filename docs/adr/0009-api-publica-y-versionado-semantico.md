---
status: accepted
date: 2026-11-28
deciders: [Responsable del proyecto]
---

# 0009. API pública y versionado semántico

## Context and Problem Statement

La librería se publica en npm abierto y su consumidor principal es otro repositorio. Cambiar un nombre o una propiedad sin un contrato claro rompería al framework generador y a terceros.

## Considered Options

- Solo componentes y servicios son API pública
- Props, eventos, slots, servicios, directivas y nombres de tokens CSS son API pública
- Todo, incluidos los valores de los tokens

## Decision Outcome

Elegida: **props, eventos, slots, servicios, directivas y nombres de tokens CSS** son API pública sujeta a versionado semántico.

- Renombrar o eliminar cualquiera de ellos es un cambio mayor (*major*).
- Añadir componentes, props opcionales o tokens es menor (*minor*).
- Los **valores** de los tokens (colores, sombras, duraciones) pueden ajustarse en un menor o parche, porque el diseño evoluciona, salvo que rompan la accesibilidad o la geometría descrita en `DESIGN.md`.
- Antes de la 1.0.0 (`0.x`) los cambios incompatibles se admiten en versiones menores, con aviso en el changelog.

### Consequences

- Positiva: contrato claro para el generador y terceros; el diseño puede afinarse sin romper.
- Negativa: obliga a una disciplina de nombres y a deprecar antes de eliminar.
- Neutral: la clasificación de cada cambio la declara el autor mediante Changesets (ADR 0015).

## More Information

Relacionado: ADR 0015.
