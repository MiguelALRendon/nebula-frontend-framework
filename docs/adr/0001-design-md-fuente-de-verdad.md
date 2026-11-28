---
status: accepted
date: 2026-11-28
deciders: [Responsable del proyecto]
---

# 0001. DESIGN.md es la fuente de verdad visual y cambia solo por ADR

## Context and Problem Statement

Nébula nació de un documento de diseño (`DESIGN.md`) y la implementación necesita tomar decisiones que ese documento no cubre (densidad, cifras, estados de negocio). Sin una regla de gobierno, la implementación tendería a modificar el documento para justificarse, o a divergir de él en silencio.

## Considered Options

- DESIGN.md intacto y ampliaciones solo en ADR (el documento queda congelado)
- Editar DESIGN.md directamente, con git como único registro
- ADR primero y, tras aprobación del responsable, enmienda de DESIGN.md

## Decision Outcome

Elegida: **ADR primero y enmienda posterior**, porque deja el porqué de cada cambio registrado y mantiene `DESIGN.md` como documento vivo y único de referencia visual.

Reglas:
1. La implementación nunca modifica `DESIGN.md` para justificarse.
2. Una necesidad no cubierta se documenta en un ADR (`proposed`).
3. Solo el responsable aprueba el ADR (`accepted`) y autoriza la enmienda de `DESIGN.md`.
4. Las ambigüedades menores se resuelven de forma conservadora y se anotan en `DEMO-NOTES.md`.

### Consequences

- Positiva: trazabilidad completa de cada decisión de diseño; `DESIGN.md` no se contamina con decisiones improvisadas.
- Negativa: añade un paso formal antes de implementar algo no previsto.
- Neutral: los ADR `accepted` son inmutables; un cambio posterior se registra con un ADR que lo sustituye (`superseded-by`).

## More Information

Constitución, Core Tenets 1 y 2 (`docs/constitution.md`).
