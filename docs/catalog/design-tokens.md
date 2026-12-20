---
id: ref-design-tokens
title: Tokens de @miguelalrendon/tokens
type: reference
status: current
source: code
last_verified: 2026-12-05
symbols: [--hue, --elev-1, --inset, --glass-bg, --r-card, --density, data-density, --h-row, --tap, .n-num]
related: [concept-visual-language, concept-calibration, adr-0016, adr-0009]
---

# Tokens de @miguelalrendon/tokens

Fuente: `packages/tokens/css/tokens.css`. Los **nombres** son API pública (ADR 0009); los valores pueden ajustarse. Tema claro por defecto y `[data-theme='dark']`.

| Familia | Tokens | Notas |
|---|---|---|
| Color principal | `--hue`, `--p-50` … `--p-500` | Se deriva del matiz `--hue` (158 por defecto). |
| Color secundario | `--s-600`, `--s-700`, `--s-800` | Versión más oscura del principal; no se configura aparte. |
| Superficies y texto | `--bg`, `--surface`, `--card`, `--card-sunken`, `--text`, `--text-2`, `--text-3`, `--text-on-primary`, `--divider`, `--focus` | |
| Semánticos | `--success-*`, `--info-*`, `--warning-*`, `--error-*` con sufijos `-bg`, `-fg`, `-ic`, `-em` | Fondo, texto, icono, énfasis. |
| Tipografía | `--font-display`, `--font-ui`, `--font-mono`, `--fs-2xs`, `--fs-xs` … `--fs-3xl`, `--lh-tight`, `--lh-ui` | |
| Geometría | `--r-card`, `--r-lg`, `--r-md`, `--r-sm`, `--r-pill`, `--tap`, `--focus-w`, `--focus-off`, `--z-*`, `--ring-control` | `--tap` es el objetivo táctil mínimo: 24px en ambas densidades. `--focus-w` y `--focus-off` son el grosor y la separación del anillo de foco; la escala de capas es, de abajo arriba, `--z-sticky` (apilado local en flujo), `--z-dropdown`, `--z-bar`, `--z-layer-base` (primera capa del servicio de capas, igual a `--z-modal`), `--z-pinned` (`--z-toast`) y `--z-tooltip`. `--z-form-actions` (barra fija de `NebulaFormActions`) comparte el nivel de `--z-bar`.  `--ring-control` es un contorno interior de 2 px con el color del elemento (`currentColor`) que da 3:1 a riel, perilla y control de radio. |
| Carcasa | `--shell-sidebar-w`, `--shell-sidebar-collapsed-w`, `--shell-search-w`, `--shell-search-w-focus`, `--shell-search-min`, `--shell-title-min`, `--shell-line`, `--shell-tab-max`, `--shell-drawer-w` | Anchos de la barra lateral (abierta y contraída), anchos del buscador y del título de la barra superior, grosor de línea divisoria, ancho máximo de pestaña y ancho del panel móvil (capa asignada por el servicio de capas). |
| Tablas | `--table-col-min` (128 px) | Ancho mínimo de columna de `NebulaVirtualTable` y base de `NebulaEditableLineGrid` (×1.5); con más columnas de las que caben, la tabla se desplaza de lado. No cambia con la densidad. |
| Trazo y planeación | `--stroke-hair` (0,4 px), `--stroke-fine` (0,7 px), `--stroke-base` (1,5 px), `--stroke-strong` (2 px), `--node-w` (224 px), `--gantt-header-gap` (10 px) | Grosores de trazo de gráficas SVG (Gantt y editor de flujos), ancho de la tarjeta de nodo del organigrama y holgura que el motor del Gantt suma a sus cabeceras (debe coincidir con la constante interna de `frappe-gantt`). No cambian con la densidad. |
| Densidad | `--density`, `--h-control`, `--h-control-sm`, `--h-control-lg`, `--h-row`, `--pad-window`, `--h-badge`, `--h-badge-sm`, `--h-bar`, `--h-bar-thick`, `--h-option`, `--h-seg`, `--avatar-size`, `--loader-size`, `--sw-w`, `--sw-h`, `--check-size`, `--day-size`, `--spark-w`, `--spark-h`, `--chart-h`, `--chart-area-h`, `--donut-size` | Cambian con `data-density`; ver abajo. `--density` es informativo y no se usa en cálculos. |
| Avatar | `--avatar-from`, `--avatar-to`, `--avatar-ink` | Saturación y luminosidad (`S% L%`) del degradado y la tinta de `NebulaAvatar`; el matiz lo pone cada avatar con `--h`. Cambian con el tema. |
| Espaciado | `--sp-0` (2 px), `--sp-1` … `--sp-9` | `--sp-2` a `--sp-6` cambian con `data-density`. |
| Profundidad | `--elev-1`, `--elev-2`, `--elev-2-hover`, `--inset`, `--inset-deep`, `--card-shadow`, `--float-shadow`, `--modal-shadow`, `--hl`, `--sh`, `--sh-def` | Luz diagonal desde arriba a la izquierda. |
| Botón relleno | `--filled-bg`, `--filled-shadow`, `--filled-shadow-hover`, `--filled-inset` | |
| Botón peligro y anillos | `--filled-danger-bg`, `--text-on-danger`, `--link-strong`, `--danger-text`, `--ring-primary`, `--ring-error` | Texto >= 4,5:1 en claro y oscuro (HITO-003, US-055) |
| Contorno de controles | `--ring-primary` (sombra inset de 1.5 px: `--link` en claro, `--primary-lo` en oscuro) | Límite de campos, disparadores, botones internos, casillas y estados elegidos o activos >= 3:1 contra la superficie exterior: 4,25 a 4,40 en claro y 6,67 a 7,36 en oscuro (CL-04, 2026-12-07) |
| Vidrio | `--glass-bg`, `--glass-bg-strong`, `--glass-blur`, `--glass-edge`, `--glass-hover`, `--scrim`, `--scrim-blur` | |
| Selección | `--selected-bg`, `--selected-glow`, `--primary-tint`, `--row-hover` | `--row-hover` tinta la fila bajo el puntero en `NebulaTable` y `NebulaVirtualTable` |
| Ambiente | `--aurora-1`, `--aurora-2`, `--aurora-3` | Fondo ambiental. |
| Opacidad de estado | `--op-disabled`, `--op-disabled-cell`, `--op-disabled-item`, `--op-disabled-control`, `--op-disabled-input` | Deshabilitado general, celdas de calendario y horas, opción de menú, campo de selección y campo de texto. |
| Opacidad, relieve y gestos | `--op-faint` (0,3), `--op-soft` (0,7), `--fill-top` (0,38), `--press-scale-soft` (0,975), `--lift` (-2 px), `--lift-sm` (-1 px), `--sink` (1 px), `--tilt` (-4°), `--gray-disabled` (0,6), `--float-offset` (40 px), `--float-scale` (0,9) | Opacidad de trazos tenues, del temporizador de avisos y del relleno superior de `NebulaAreaChart`; desplazamientos y escalas de reposo, hover, presionado y entrada de `NebulaButton`, `NebulaCheckbox`, `NebulaFloatingBar` y las transiciones de la demo. |
| Trazo de gráficas | `--stroke-thick` (3 px), `--stroke-line` (3,5 px), `--donut-stroke` (15), `--donut-stroke-hover` (18), `--dash-grid` (`3 5`), `--dash-cursor` (`3 3`) | Grosor de la minigráfica, de las líneas de `NebulaAreaChart` y de los segmentos de `NebulaDonutChart` (unidades del `viewBox`), y patrones de guion de la rejilla y el cursor. |
| Menús | `--menu-min-w` (220 px), `--menu-max-w` (300 px), `--menu-label-max` (260 px), `--menu-margin` (12 px), `--h-textarea` (96 px) | Anchos y margen de `NebulaGlassMenu` (el margen coincide con `POINT_MARGIN` de `popoverLayer`) y alto mínimo del área de texto de `NebulaField`. |
| Ventanas | `--window-min-w`, `--window-min-h`, `--window-w-sm`, `--window-w-md`, `--window-w-lg`, `--toast-w` | Mínimos de la ventana flotante y anchos (460, 560 y 620 px) de `NebulaDialog` y `NebulaFloatingWindow`; ancho de los avisos de `NebulaToastHost` (400 px). |
| Movimiento | `--dur-fast`, `--dur`, `--dur-press`, `--dur-shake`, `--dur-spring`, `--dur-lift`, `--dur-settle`, `--dur-swing`, `--dur-pop`, `--dur-organic`, `--dur-quick` (200 ms), `--dur-slow` (600 ms), `--dur-grow` (800 ms), `--dur-reveal` (900 ms), `--dur-draw` (1,2 s), `--dur-pulse` (1,6 s), `--dur-loop` (2,2 s), `--dur-ambient`, `--ease-out`, `--ease-spring`, `--ease-soft` | |

## Densidad

El atributo `data-density="comfortable|compact"` se pone en `<html>` o en cualquier contenedor. Sin atributo rige el modo cómodo.

| Token | Cómodo | Compacto |
|---|---|---|
| `--h-control` | 44px | 36px |
| `--h-control-sm` | 36px | 28px |
| `--h-control-lg` | 52px | 44px |
| `--h-row` | 52px | 36px |
| `--pad-window` | `--sp-7` (32px) | `--sp-6` (18px) |
| `--h-badge`, `--h-badge-sm` | 28, 24px | 24, 20px |
| `--h-bar`, `--h-bar-thick` | 8, 12px | 6, 10px |
| `--h-option` | 40px | 32px |
| `--h-seg` | 34px | 28px |
| `--avatar-size` | 34px | 28px |
| `--loader-size` | 48px | 36px |
| `--sw-w`, `--sw-h` | 56, 32px | 44, 24px |
| `--check-size` | 26px | 24px |
| `--day-size` | 38px | 28px |
| `--spark-w`, `--spark-h` | 88, 32px | 72, 26px |
| `--chart-h`, `--chart-area-h`, `--donut-size` | 190, 220, 170px | 150, 170, 140px |
| `--sp-2` … `--sp-6` | 8, 12, 16, 20, 24px | 6, 9, 12, 15, 18px |

Los objetivos que se pulsan (`--h-option`, `--h-seg`, `--sw-w`, `--sw-h`, `--check-size`, `--day-size`) no bajan de 24px en compacto. En la librería, `density`, `initDensity` y `applyDensity`, la opción `density` de `NebulaUI` y la prop `density` de `NebulaProvider` controlan el atributo.

## Reglas base y clases globales

- `base.css`: `.glass`, `.surface-0`, `.surface-1`, `.surface-2`, `.surface-card`, `.ambient`, `.mono`, `.muted`, `.faint`, `.n-num`, `.sr-only`; transición de tema `html.theme-anim`; movimiento reducido por `prefers-reduced-motion` o `data-motion='reduce'`.
- `.n-num` (`base.css`): cifras tabulares (`font-variant-numeric: tabular-nums`) alineadas a la derecha, para importes, cantidades y porcentajes ([ADR 0005](../adr/0005-cifras-tabulares.md)).
- `layout.css`: `.page`, `.page-head`, `.grid` con `.s3` … `.s12`, `.stack`, `.inline`, `.kv`, `.list-row`, `.empty-state`.
- `motion.css`: transiciones Vue `pop`, `fade`, `view`, `slide`; clase `.enter`; animaciones `shimmer`, `draw`, `pop`, `shake` y de aurora.
