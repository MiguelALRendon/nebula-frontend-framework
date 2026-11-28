---
status: accepted
date: 2026-11-28
deciders: [Responsable del proyecto]
---

# 0018. Paleta de comandos limitada a módulos y acciones

## Context and Problem Statement

La v1 incluye una paleta de comandos. `DESIGN.md` §9.2 indica que el sidebar tiene búsqueda propia de módulos y que no se requiere una búsqueda global de toda la aplicación. No lo prohíbe, pero define la intención: no construir un buscador universal.

## Considered Options

- No construirla
- Paleta que busca módulos, acciones y registros de toda la aplicación
- Paleta limitada a **navegación y acciones**, sin búsqueda de registros

## Decision Outcome

Elegida: **tercera opción**. La paleta se abre con un atajo de teclado como superficie de vidrio de nivel 3, escala desde el punto de interacción y muestra módulos (los mismos del sidebar) y acciones registradas por la aplicación. **No busca registros de negocio**; esa búsqueda es contextual a cada lista. Es totalmente utilizable con teclado y se anuncia a tecnologías de apoyo.

### Consequences

- Positiva: acelera el trabajo con teclado sin convertirse en el buscador global que el documento evita.
- Negativa: puede percibirse como incompleta si los usuarios esperan encontrar registros.
- Neutral: se construye con un plan aprobado.

## Enmienda propuesta a DESIGN.md

Añadir a §9.2:

> Puede existir una paleta de comandos de navegación y acciones, accesible por teclado. No sustituye a la búsqueda contextual de cada lista ni busca registros de negocio.

Estado de la enmienda: **aplicada a `DESIGN.md` el 2026-11-28, aprobada por el responsable**.

## More Information

Estado: **aceptado el 2026-11-28 por el responsable; aún sin plan de implementación.** Relacionado: ADR 0001, ADR 0010.
