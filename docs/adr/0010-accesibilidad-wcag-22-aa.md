---
status: accepted
date: 2026-11-28
deciders: [Responsable del proyecto]
---

# 0010. La accesibilidad se verifica contra WCAG 2.2 nivel AA

## Context and Problem Statement

`DESIGN.md` §13 declara la accesibilidad obligatoria pero no fija un estándar contra el cual medirla. El neumorfismo y el vidrio son técnicas con riesgo conocido de bajo contraste, por lo que hace falta un criterio objetivo.

## Considered Options

- WCAG 2.2 AA
- WCAG 2.2 AAA donde sea posible
- Buenas prácticas sin nivel formal

## Decision Outcome

Elegida: **WCAG 2.2 nivel AA** como criterio de aceptación verificable.

Reglas concretas: contraste 4.5:1 en texto y 3:1 en controles e iconos; foco visible; teclado completo; objetivos táctiles de al menos 24×24 px (44 px en móvil como objetivo de diseño); etiquetas accesibles en controles de solo icono; estados con icono + texto + color; `prefers-reduced-motion` respetado. Ante un conflicto entre un efecto visual y la legibilidad, prevalece la legibilidad (`DESIGN.md` §1.1).

Verificación: auditoría automática en CI más revisión manual con lector de pantalla antes de cada versión publicada.

### Consequences

- Positiva: criterio medible y auditable; protege contra la deriva estética.
- Negativa: puede obligar a ajustar sombras y opacidades del vidrio en el tema claro.
- Neutral: AAA queda como aspiración en textos largos, no como requisito.

## More Information

Hoy no se ha ejecutado una auditoría formal: es una deuda registrada en `DEMO-NOTES.md`.
