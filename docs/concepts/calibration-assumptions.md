---
id: concept-calibration
title: Supuestos y desviaciones de la implementación
type: concept
status: current
source: both
last_verified: 2026-11-28
symbols: [--hue, --ease-spring, BP, NebulaDialog, NebulaFloatingWindow, NebulaObjectPicker]
related: [ref-design-tokens, adr-0016, adr-0001]
---

# Supuestos y desviaciones de la implementación

Decisiones de implementación que `DESIGN.md` no fijaba o que se resolvieron de forma conservadora. Los valores numéricos están en el ADR 0016; las bitácoras recientes en `DEMO-NOTES.md`.

## Resueltas por decisión del responsable (ADR)

- Modo compacto, cifras tabulares, estados de negocio sobre cuatro tonos e iconografía: ADR 0004, 0005, 0007 y 0019 (que reemplaza al 0006).
- Calibración inicial de tonos, tipografía, sombras, blur, curvas y puntos de quiebre: ADR 0016.

## Supuestos vigentes de la implementación

- **Datos de la demo:** fecha «actual» fija en 2026-11-20 para que los vencimientos sean coherentes. Los cambios viven en memoria y se pierden al recargar; tema y color principal sí se guardan.
- **Arrastre HTML5 en el tablero:** no funciona en táctil; el menú de cada tarjeta es la alternativa.
- **Ventanas flotantes:** solo el selector de objetos es arrastrable y redimensionable (`NebulaFloatingWindow`); los demás diálogos usan `NebulaDialog`.
- **Sidebar colapsado:** los agrupadores abren un menú de vidrio con sus subelementos, de modo que sigue siendo navegable.
- **Selección múltiple, paginación y acciones por fila:** interpretaciones conservadoras (5/8/12 por página, barra flotante, menú por fila); no son decisiones visuales aprobadas.
- **Aurora:** los tonos cian y violeta existen solo en el fondo ambiental del tema oscuro.

## Deuda declarada (sin respaldo medido)

- No hay auditoría formal de contraste ni pruebas con lector de pantalla (ADR 0010).
- Solo se probó en Chromium y sin dispositivos táctiles reales.

Se retiró la afirmación de que el contraste de los tonos de estado cumple 4.5:1 «por construcción»: no tiene respaldo medido y queda pendiente de la auditoría.
