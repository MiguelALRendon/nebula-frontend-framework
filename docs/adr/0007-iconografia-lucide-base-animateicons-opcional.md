---
status: accepted
date: 2026-11-28
deciders: [Responsable del proyecto]
---

# 0007. Lucide como registro base y AnimateIcons como integración opcional

## Context and Problem Statement

`DESIGN.md` §7.1 establece AnimateIcons como fuente principal y Lucide como alternativa. En la implementación actual AnimateIcons no estuvo disponible como recurso y se usó Lucide. Hay que fijar una política estable.

## Considered Options

- Migrar a AnimateIcons como fuente principal
- Lucide como base y AnimateIcons opcional mediante un registro de iconos extensible
- Solo Lucide

## Decision Outcome

Elegida: **Lucide como registro base (trazo 2.5 px) y AnimateIcons como integración opcional** mediante `registerIcons()`, porque la librería no queda atada a un recurso externo que puede no estar disponible y aun así permite animación significativa donde aporte.

`NIcon` acepta cualquier nombre registrado. Dash/stroke animation sigue reservado a cargas e indicadores de actividad.

### Consequences

- Positiva: sin dependencia dura de un recurso externo; ruta clara hacia iconos animados.
- Negativa: la librería base no trae los iconos animados de AnimateIcons por defecto.
- Neutral: los iconos «rellenos» se logran hoy con un relleno translúcido del color actual.

## Enmienda propuesta a DESIGN.md

Matizar §7.1:

> La librería base usa Lucide (trazo 2.5 px). AnimateIcons se integra de forma opcional mediante el registro de iconos cuando aporte animación significativa.

Estado de la enmienda: **aplicada a `DESIGN.md` el 2026-11-28, aprobada por el responsable**.

## More Information

Pendiente: comprobar licencia y disponibilidad del recurso de AnimateIcons antes de publicarlo como integración oficial.
