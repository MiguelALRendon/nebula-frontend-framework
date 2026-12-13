---
status: accepted
date: 2026-12-12
deciders: [Gestión de proyecto]
---

# 0028. Tokens de contraste de los tratamientos del botón

## Context and Problem Statement

`DESIGN.md` §10.1 define los tratamientos filled y bordered, pero no los colores de su texto, del botón de peligro ni de su contorno. Para cumplir WCAG 2.2 AA (ADR 0010), el piloto `NButton` introdujo tokens nuevos que no estaban cubiertos por `DESIGN.md`.

## Considered Options

- Mantener solo los colores del tema y aceptar contrastes por debajo de 4.5:1 en texto y 3:1 en controles
- Fijar tokens de contraste propios para el texto y el contorno de los tratamientos

## Decision Outcome

Elegida: **tokens de contraste propios**, porque el ADR 0010 hace obligatorio el nivel AA y la constitución prefiere la legibilidad ante un conflicto con el efecto visual.

| Token | Claro | Oscuro |
|---|---|---|
| `--filled-danger-bg` | degradado de `hsl(var(--error-h) 68% 38%)` a `--error-fg` | degradado de `--error-fg` a `--error-ic` |
| `--text-on-danger` | `#ffffff` | `--text-on-primary` |
| `--link-strong` | `--s-800` | `--link` |
| `--danger-text` | `--error-fg` | `--error-ic` |
| `--ring-primary` | contorno interior de 1.5 px con `--link` | contorno interior de 1.5 px con `--primary-lo` |
| `--ring-error` | contorno interior de 1.5 px con `--error-em` | contorno interior de 1.5 px con `--error-em` |

### Consequences

- Positiva: el texto y el contorno de los botones cumplen contraste en ambos temas, medido en las pruebas de accesibilidad.
- Negativa: el botón de peligro relleno cambia el color de su texto entre temas.
- Neutral: los nombres de los tokens son API pública (ADR 0009); sus valores pueden ajustarse en un cambio menor.

## Enmiendas aplicadas

| Cambio | Estado |
|---|---|
| `DESIGN.md` §10.1: colores de contraste de los tratamientos | aplicada |
| Fila nueva al final de «Historial de enmiendas» de `DESIGN.md` | aplicada |

## Registro de aprobación

| Campo | Valor |
|---|---|
| Aprobado por | Gestión de proyecto (usuario de la sesión), que aprobó los tokens tal como estaban implementados |
| Fecha | 2026-12-12 |
| Estado | aprobado |

## More Information

`packages/tokens/css/tokens.css`, ADR [0010](0010-accesibilidad-wcag-22-aa.md).
