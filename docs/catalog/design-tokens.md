---
id: ref-design-tokens
title: Tokens de @nebula/tokens
type: reference
status: current
source: code
last_verified: 2026-11-28
symbols: [--hue, --elev-1, --inset, --glass-bg, --r-card]
related: [concept-visual-language, concept-calibration, adr-0016, adr-0009]
---

# Tokens de @nebula/tokens

Fuente: `packages/tokens/css/tokens.css`. Los **nombres** son API pública (ADR 0009); los valores pueden ajustarse. Tema claro por defecto y `[data-theme='dark']`.

| Familia | Tokens | Notas |
|---|---|---|
| Color principal | `--hue`, `--p-50` … `--p-500` | Se deriva del matiz `--hue` (158 por defecto). |
| Color secundario | `--s-600`, `--s-700`, `--s-800` | Versión más oscura del principal; no se configura aparte. |
| Superficies y texto | `--bg`, `--surface`, `--card`, `--card-sunken`, `--text`, `--text-2`, `--text-3`, `--text-on-primary`, `--divider`, `--focus` | |
| Semánticos | `--success-*`, `--info-*`, `--warning-*`, `--error-*` con sufijos `-bg`, `-fg`, `-ic`, `-em` | Fondo, texto, icono, énfasis. |
| Tipografía | `--font-display`, `--font-ui`, `--font-mono`, `--fs-xs` … `--fs-3xl`, `--lh-tight`, `--lh-ui` | |
| Geometría | `--r-card`, `--r-lg`, `--r-md`, `--r-sm`, `--r-pill`, `--h-control`, `--h-control-sm`, `--h-control-lg`, `--tap` | |
| Espaciado | `--sp-1` … `--sp-9` | |
| Profundidad | `--elev-1`, `--elev-2`, `--elev-2-hover`, `--inset`, `--inset-deep`, `--card-shadow`, `--float-shadow`, `--modal-shadow`, `--hl`, `--sh`, `--sh-def` | Luz diagonal desde arriba a la izquierda. |
| Botón relleno | `--filled-bg`, `--filled-shadow`, `--filled-shadow-hover`, `--filled-inset` | |
| Vidrio | `--glass-bg`, `--glass-bg-strong`, `--glass-blur`, `--glass-edge`, `--glass-hover`, `--scrim` | |
| Selección | `--selected-bg`, `--selected-glow`, `--primary-tint` | |
| Ambiente | `--aurora-1`, `--aurora-2`, `--aurora-3` | Fondo ambiental. |
| Movimiento | `--dur-fast`, `--dur`, `--dur-organic`, `--dur-ambient`, `--ease-out`, `--ease-spring`, `--ease-soft` | |

## Reglas base y clases globales

- `base.css`: `.glass`, `.surface-0`, `.surface-1`, `.surface-2`, `.surface-card`, `.ambient`, `.mono`, `.muted`, `.faint`, `.sr-only`; transición de tema `html.theme-anim`; movimiento reducido por `prefers-reduced-motion` o `data-motion='reduce'`.
- `layout.css`: `.page`, `.page-head`, `.grid` con `.s3` … `.s12`, `.stack`, `.inline`, `.kv`, `.list-row`, `.empty-state`.
- `motion.css`: transiciones Vue `pop`, `fade`, `view`, `slide`; clase `.enter`; animaciones `shimmer`, `draw`, `pop`, `shake` y de aurora.
