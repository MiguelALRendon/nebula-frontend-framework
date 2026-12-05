---
status: superseded-by 0019
date: 2026-11-28
deciders: [Responsable del proyecto]
---

# 0006. Los estados de negocio se mapean a los cinco tonos existentes

## Context and Problem Statement

Un ERP maneja decenas de estados de documento (borrador, aprobado, pagado, vencido, anulado…). `DESIGN.md` §3.4 define cuatro estados semánticos y §3.3 prohíbe un segundo acento que compita; no hay una regla para representar más estados.

## Considered Options

- Mapear cada estado a uno de los cinco tonos (éxito, información, advertencia, error, neutro) con icono y texto
- Añadir una paleta categórica de ~8 tonos
- Color libre por estado definido por cada aplicación

## Decision Outcome

Elegida: **mapeo a cinco tonos + icono + texto**, porque respeta la regla de no depender solo del color y evita introducir colores fuera del sistema.

La librería ofrece el tono y el icono; **cada aplicación define el mapeo** estado→tono. El texto del estado es siempre obligatorio.

### Consequences

- Positiva: ningún color nuevo; contraste ya validado en los tonos existentes.
- Negativa: estados distintos con el mismo tono se distinguen solo por icono y texto, lo que obliga a elegir iconos con criterio.
- Neutral: una paleta categórica podría añadirse en el futuro mediante un ADR nuevo si surge una necesidad real.

## Enmienda propuesta a DESIGN.md

Añadir en §3.4 (Colores semánticos):

> Los estados de negocio de una aplicación se asignan a uno de los cinco tonos (éxito, información, advertencia, error, neutro) y se distinguen por icono y texto. El sistema no añade colores de estado.

Estado de la enmienda: **aplicada a `DESIGN.md` el 2026-11-28, aprobada por el responsable**.

## More Information

Relacionado: ADR 0010 (accesibilidad).
