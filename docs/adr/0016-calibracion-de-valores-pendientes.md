---
status: accepted
date: 2026-11-28
deciders: [Responsable del proyecto]
---

# 0016. Calibración inicial de los valores pendientes de DESIGN.md §17

## Context and Problem Statement

`DESIGN.md` §17 deja sin definir valores concretos (tonos, escala tipográfica, sombras, blur, curvas, puntos de quiebre). La demo necesitó fijarlos para funcionar. Este ADR los registra como **valores iniciales** para que sean trazables y ajustables.

## Considered Options

- Dejar los valores solo en el código
- Registrarlos en un ADR como valores iniciales ajustables

## Decision Outcome

Elegida: **registrar los valores iniciales** vigentes en `packages/tokens/css/tokens.css`:

- **Jade:** se deriva de un único matiz `--hue: 158`; la muestra `#80C9B1` es solo referencia. El secundario es la misma tonalidad más oscura (`--s-600` a `--s-800`). El color principal es personalizable; el secundario no.
- **Semánticos:** éxito 150°, información 214°, advertencia 36°, error 6°, con variantes de fondo, texto, icono y énfasis por tema.
- **Tipografía:** monoespaciada JetBrains Mono; escala 12, 13, 15, 17, 22, 28 y 36 px; Sora solo en encabezados y cifras destacadas.
- **Profundidad:** sombras neumórficas con par claro/oscuro y sombra definida (`--elev-1`, `--elev-2`, `--inset`), sombra perimetral en tarjetas, y sombras de flotante y modal.
- **Vidrio:** blur 26 px (claro) y 30 px (oscuro); 10 px en el fondo del modal.
- **Movimiento:** 100-150 ms en interfaz; 260-560 ms en orgánico; curvas `--ease-spring`, `--ease-out`, `--ease-soft`.
- **Puntos de quiebre:** móvil ≤ 720 px, tableta ≤ 1100 px.
- **Tabla y lista:** paginación simple (5/8/12), selección múltiple con barra flotante, constructor de consultas con condiciones Y/O (interpretación conservadora, no decisión visual aprobada).

### Consequences

- Positiva: valores trazables y revisables; no se presentan como definitivos.
- Negativa: pueden cambiar con la auditoría de contraste (ADR 0010).
- Neutral: los valores son ajustables en versiones menores (ADR 0009).

## More Information

Detalle y supuestos: `DEMO-NOTES.md`. Los HEX definitivos requieren una auditoría de contraste previa.
