---
status: accepted
date: 2026-11-28
deciders: [Responsable del proyecto]
---

# 0005. Cifras tabulares y alineadas a la derecha

## Context and Problem Statement

`DESIGN.md` §2.1 indica «no se establece por ahora un tratamiento especial para números». En tablas con importes, cantidades y porcentajes, las cifras con anchos variables impiden comparar columnas.

## Considered Options

- Sin tratamiento (Onest normal)
- Cifras tabulares (`tabular-nums`) y alineación a la derecha
- Familia monoespaciada para las cifras

## Decision Outcome

Elegida: **números tabulares y alineados a la derecha**, porque conservan la coherencia tipográfica con Onest y resuelven la alineación.

Reglas: `font-variant-numeric: tabular-nums` en celdas numéricas; alineación a la derecha en columnas de cifras; los negativos llevan signo explícito y pueden reforzarse con tono semántico, nunca solo con color; las unidades y monedas se muestran de forma consistente.

### Consequences

- Positiva: columnas de importes legibles sin cambiar de familia tipográfica.
- Negativa: Onest debe soportar la característica `tnum`; si no, se requiere un respaldo.
- Neutral: afecta solo a datos numéricos en tablas, totales y KPI.

## Enmienda propuesta a DESIGN.md

Sustituir en §2.1 la línea «No se establece por ahora un tratamiento especial para números» por:

> Las cifras en tablas, totales e indicadores usan números tabulares y se alinean a la derecha; los negativos llevan signo explícito y el color nunca es el único canal.

Estado de la enmienda: **aplicada a `DESIGN.md` el 2026-11-28, aprobada por el responsable**.

## More Information

Verificar el soporte de `tnum` en la variante de Onest empaquetada antes de implementar.
