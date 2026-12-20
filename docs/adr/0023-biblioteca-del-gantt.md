---
status: accepted
date: 2026-12-18
deciders: [responsable del proyecto]
---

# 0023. `frappe-gantt` para el diagrama de Gantt

## Context and Problem Statement

`NebulaGanttChart` (US-061, HITO-017) debe mostrar tareas con dependencias y permitir moverlas y redimensionarlas. La [constitución](../constitution.md) admite una biblioteca externa si se envuelve, se viste con los tokens y se carga de forma diferida, y el [ADR 0014](0014-rendimiento-y-dependencias-externas.md) exige un ADR con alternativa, peso y licencia. El responsable aprobó el 2026-12-18 un criterio medible (la puerta G1 a G5, un día de spike sobre `frappe-gantt` 1.2.2) y, si fallaba, un Gantt propio.

## Considered Options

- `frappe-gantt` 1.2.2 (MIT), envuelta y cargada con `import()`.
- Gantt propio en HTML/CSS y SVG (rama B, solo si la puerta fallaba).
- Un Gantt comercial (descartado por licencia).

## Decision Outcome

Elegida: **`frappe-gantt` 1.2.2, exacta y en `dependencies`**, porque pasa los cinco criterios de la puerta.

### Resultado de la puerta (spike del 2026-12-18, Chromium 159 sin ventana)

| Criterio | Resultado | Evidencia |
|---|---|---|
| G1 sin violaciones serias o críticas (`wcag2a`, `wcag2aa`, `wcag22aa`) en claro y oscuro | PASA | axe sin violaciones en ambos temas; la única violación inicial (contraste del día actual) era del mapeo de colores del spike y se corrigió con tokens |
| G2 teclado alcanzable sin tocar el código de la biblioteca | PASA | cada barra (`g.bar-wrapper`) admite `tabindex`, `role` y `aria-label` desde el envoltorio; la flecha derecha cambió `start` un día |
| G3 peso del fragmento diferido, hasta 100 kB de JS y 15 kB de CSS gzip | PASA | JS 13.04 kB en el spike y 14.58 kB en `npm run perf`; el CSS del paquete (1.8 kB gzip) no se importa (ver abajo) |
| G4 se viste solo con tokens | PASA | con las variables `--g-*` apuntando a tokens, relleno, fila, texto y flecha salieron de `--card`, `--primary-tint`, `--text` y `--text-2` en ambos temas |
| G5 dependencias y arrastre | PASA | la versión 1.2.2 dibuja flechas desde `dependencies` y emite `on_date_change` al mover o redimensionar |

Con 3 000 tareas la biblioteca pintó en 0.79 s (37 714 nodos DOM). El envoltorio acota a 5 000 tareas y a un rango de 3 650 días.

### Cómo se envuelve

- Subruta propia `@miguelalrendon/ui/gantt-chart`; la raíz exporta el componente, pero ningún archivo estático importa la biblioteca: solo `utils/lazy/gantt.ts` la referencia, con `import('frappe-gantt')`. La entrada la declara `packages/ui/lib-entries.ts` y `exports["./gantt-chart"]`; `vite.config.ts` deriva los externos de `dependencies`.
- **No se importa el CSS del paquete.** No está en `exports` y trae colores en hexadecimal que `theme-check` prohíbe; el componente escribe sus propias reglas, solo con tokens, para las clases que pinta la biblioteca. Eso evita además medir un CSS diferido.
- Se pasan copias (la biblioteca muta las tareas), con ids internos `t<índice>`; los nombres se escapan (los inserta con `innerHTML`); `popup`, el botón de hoy y el selector de vista se apagan; tras cada pintado se retiran los `<animate>` (SMIL ignora `prefers-reduced-motion`) y los elementos propios de la biblioteca (`.extras`).
- La escala (día, semana, mes) se define con modos propios: el texto de cabecera sale de `formatDate` con la región y la semana comienza donde indica `firstDayOfWeek` (la semana avanza por columnas de un día; los modos nativos alinean por la tarea más temprana). Alturas, anchos y relleno salen de `--h-control`, `--h-control-sm`, `--tap` y `--sp-3`, y se releen al cambiar `data-density`.
- La biblioteca solo reconoce el ratón. El teclado (flechas), el panel de botones y el asa de dependencia (con `pointer`) los aporta el envoltorio; mover y redimensionar con el ratón sigue siendo de la biblioteca y se emite al soltar.
- Crear y borrar dependencias no existe en la biblioteca: lo aporta el envoltorio (asa de arrastre, selector y botones) y el componente solo emite `dependency-add` y `dependency-remove`; el padre decide.

### Limitaciones conocidas de `frappe-gantt` 1.2.2

- No tiene método de destrucción y deja una escucha `mouseup` en `document` por instancia; el componente crea una sola y la vacía al desmontar.
- El arrastre usa eventos de ratón (no táctiles); en táctil se usa el panel de botones.
- Los asideros de redimensionado miden 3 px de ancho; la función tiene alternativa equivalente (flechas y botones) que sí mide al menos 24 px.

### Peso

Medido el 2026-12-18 con `npm run perf` (gzip):

| Parte | JS | CSS |
|---|---|---|
| Entrada estática `NebulaGanttChart` (con `NSelect`, `NSegmented`, `NButton`) | 34.82 kB | 4.12 kB |
| Fragmento diferido `frappe-gantt` | 14.58 kB | 0 |

La entrada estática cumple los límites de siempre (60 kB y 10 kB) y el fragmento diferido queda por debajo del tope de 100 kB y 15 kB.

### Consequences

- Positiva: dependencias y arrastre sin escribir un Gantt; quien no monta el componente no paga la biblioteca.
- Negativa: hay que neutralizar partes de la biblioteca (SMIL, `innerHTML`, popup) y su CSS se sustituye por reglas propias.
- Neutral: AC-061.4 se cumple literalmente (envuelve la biblioteca, la viste con tokens, la mantiene en `@miguelalrendon/ui` y la carga de forma diferida).

## More Information

[plans/hito-017-componentes-complejos-1](../../plans/hito-017-componentes-complejos-1/plan.md), [ADR 0014](0014-rendimiento-y-dependencias-externas.md), [ADR 0022](0022-pdfjs-dist-visor-de-documentos.md) y `docs/catalog/registro-validacion/NebulaGanttChart.md`.
