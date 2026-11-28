---
status: accepted
date: 2026-11-28
deciders: [Responsable del proyecto]
---

# 0004. Modo de densidad compacto además del cómodo

## Context and Problem Statement

`DESIGN.md` §2.1 fija una densidad cómoda. Las aplicaciones empresariales con tablas y formularios extensos necesitan ver más información por pantalla sin sacrificar la identidad visual.

## Considered Options

- Solo cómodo (fiel al documento)
- Cómodo y compacto mediante un token de densidad
- Compacto solo en tablas

## Decision Outcome

Elegida: **cómodo por defecto + compacto** controlado por un token `--density` (valores `comfortable` y `compact`) aplicado a alturas de control, espaciados y filas de tabla.

- El radio de 32 px y la jerarquía visual no cambian; en compacto los radios se reducen proporcionalmente solo cuando el tamaño no permite el valor de referencia (regla ya existente en §4).
- Los objetivos táctiles mantienen un mínimo de 44 px en móvil, también en compacto.

### Consequences

- Positiva: una sola librería sirve a pantallas de lectura y de trabajo intensivo.
- Negativa: duplica los estados a probar (cómodo y compacto) en cada componente.
- Neutral: la densidad es una propiedad de la aplicación, no del componente individual.

## Enmienda propuesta a DESIGN.md

Añadir en §2.1 (Reglas tipográficas) o en una nueva §2.2:

> **Densidad.** La densidad predeterminada es cómoda. Existe un modo compacto, activado por el token `--density`, que reduce alturas de control, espaciados y filas de tabla. Los objetivos táctiles en móvil conservan un mínimo de 44 px.

Estado de la enmienda: **aplicada a `DESIGN.md` el 2026-11-28, aprobada por el responsable**.

## More Information

Constitución, sección «Decisiones de diseño que amplían DESIGN.md». Implementación pendiente de plan.
