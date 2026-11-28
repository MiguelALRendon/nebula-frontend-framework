---
status: accepted
date: 2026-11-28
deciders: [Responsable del proyecto]
---

# 0017. Tablero de widgets arrastrables dentro de un modo de edición acotado

## Context and Problem Statement

La v1 incluye un tablero de widgets reorganizable para paneles de control. `DESIGN.md` §9.5 establece que, fuera de las ventanas flotantes, la disposición de la aplicación es estática y estructurada, y que no se permite mover libremente los paneles principales. Hay una tensión directa.

## Considered Options

- No construirlo
- Construirlo con arrastre libre en toda la aplicación
- Construirlo solo dentro de un panel de control, en un **modo de edición explícito**, con rejilla y sin afectar la carcasa

## Decision Outcome

Elegida: **tercera opción**. El arrastre y el redimensionado de widgets solo existen dentro del área de un panel de control, tras activar un modo de edición explícito («Editar disposición»), con ajuste a rejilla y un solo gesto de confirmación o cancelación. La carcasa (sidebar, barra superior, pestañas) y las demás vistas permanecen estáticas.

Teclado: cada widget se mueve y redimensiona con teclado en el modo de edición (requisito WCAG 2.2, arrastre con alternativa).

### Consequences

- Positiva: cubre una necesidad real de personalización sin romper la estructura general.
- Negativa: requiere enmendar `DESIGN.md` §9.5 y diseñar un modo de edición con accesibilidad completa.
- Neutral: se construye con un plan aprobado.

## Enmienda propuesta a DESIGN.md

Añadir a §9.5:

> Excepción: dentro de un panel de control, los widgets pueden reorganizarse y redimensionarse únicamente en un modo de edición explícito, con ajuste a rejilla y alternativa por teclado. La carcasa y las demás vistas permanecen estáticas.

Estado de la enmienda: **aplicada a `DESIGN.md` el 2026-11-28, aprobada por el responsable**.

## More Information

Estado: **aceptado el 2026-11-28 por el responsable; aún sin plan de implementación.** Relacionado: ADR 0001, ADR 0010.
