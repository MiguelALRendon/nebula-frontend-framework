---
status: accepted
date: 2026-11-28
deciders: [Responsable del proyecto]
---

# 0002. El repositorio es solo el sistema de diseño; el framework generador vive aparte

## Context and Problem Statement

El proyecto nació como visión de un framework SaaS que genera interfaces desde metadatos (estilo XAF). Hay que decidir qué construye este repositorio y qué construye el framework generador, porque de eso depende la forma de la API, el nombre de los paquetes y el ritmo de publicación.

## Considered Options

- Este repo contiene el sistema de diseño y el motor generador
- Este repo contiene solo primitivos; tablas, formularios y carcasa los construye el generador
- Este repo contiene el sistema de diseño completo (primitivos y patrones de alto nivel genéricos); el generador vive en otro repositorio y los alimenta con configuración

## Decision Outcome

Elegida: **sistema de diseño completo y genérico aquí; generador en otro repositorio**, porque los patrones visuales (tabla, formulario, árbol, carcasa) forman parte de la identidad y deben ser idénticos con o sin generación, y porque el generador es el único consumidor directo y puede evolucionar a su propio ritmo.

Criterio de pertenencia: un componente vive aquí si se controla solo por props, slots y servicios y no conoce metadatos ni modelos de negocio.

### Consequences

- Positiva: la identidad visual queda en un solo lugar; la API se mantiene agnóstica del dominio.
- Negativa: los patrones de alto nivel (tabla, formulario) deben diseñarse para ser alimentados por configuración externa sin conocerla.
- Neutral: `apps/demo` permanece como aplicación ficticia de validación, nunca como producto.

## More Information

Constitución, Propósito y Core Tenet 7. Relacionado: ADR 0003, ADR 0009.
