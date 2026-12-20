---
status: accepted
date: 2026-11-28
deciders: [Responsable del proyecto]
---

# 0014. Presupuesto de rendimiento y política de dependencias externas

## Context and Problem Statement

La v1 incluye piezas que normalmente requieren bibliotecas pesadas (editor de texto enriquecido, Gantt, editor de flujos) y `DESIGN.md` §14 pide proteger el rendimiento. Se decidió además mantener todo dentro de `@miguelalrendon/ui`, lo que podría inflar el peso para todos los consumidores.

## Considered Options

- Paquetes opcionales separados con carga diferida
- Todo en `@miguelalrendon/ui`, con importación por componente y carga diferida de lo pesado
- Construir todo desde cero

## Decision Outcome

Elegida: **todo dentro de `@miguelalrendon/ui`**, con estas reglas para que el peso no crezca para quien no lo usa:

1. Importación por componente (árbol de dependencias sacudible) y exportaciones sin efectos secundarios, salvo CSS.
2. Las bibliotecas pesadas se cargan **de forma diferida** (`import()`) solo al montar el componente que las necesita.
3. Cada biblioteca externa se **envuelve y se viste con los tokens** de Nébula para no importar una identidad visual ajena.
4. El presupuesto se **mide por punto de entrada**, no sobre el paquete completo. Valores de referencia: base JS ≤ 60 kB gzip y CSS ≤ 10 kB gzip; piezas pesadas con presupuesto propio. Se calibran con una línea base y se fijan en CI.
5. Fluidez: 60 fps en las interacciones comunes en un equipo de gama media; el blur se limita a elementos flotantes.

Una biblioteca nueva requiere un ADR corto con alternativa, peso y licencia.

### Consequences

- Positiva: un solo paquete para el consumidor y peso controlado por punto de entrada.
- Negativa: el paquete publicado crece y su instalación es mayor aunque no se use todo.
- Neutral: si el peso total del paquete se vuelve un problema, un ADR posterior puede separar piezas pesadas sin romper las importaciones públicas.

## More Information

El CSS de la librería base mide hoy ≈ 30 kB (6 kB gzip) y el JS ≈ 54 kB (15 kB gzip), antes de incluir Gantt o editores.
