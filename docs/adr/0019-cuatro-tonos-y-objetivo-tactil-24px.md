---
status: accepted
date: 2026-12-05
deciders: [Gestión de proyecto]
---

# 0019. Cuatro tonos de estado y objetivo táctil de 24 px

## Context and Problem Statement

La biblia del proyecto y la decisión del usuario del 2026-12-02 fijan cuatro tonos de estado y un objetivo táctil mínimo de 24×24 px CSS. Contradicen textos aceptados:

| Documento | Texto afectado |
|---|---|
| `DESIGN.md:101` | estados asignados a cinco tonos |
| `DESIGN.md:53` | objetivos táctiles de 44 px en móvil |
| `docs/constitution.md:36` | cinco tonos |
| ADR 0006 | mapeo a cinco tonos |
| ADR 0004, líneas 24 y 36 | mínimo de 44 px en móvil |
| ADR 0010, línea 23 | 44 px en móvil como objetivo de diseño |

## Considered Options

- Mantener cinco tonos y 44 px
- Cuatro tonos y 24×24 px CSS

## Decision Outcome

Elegida: **cuatro tonos (éxito, información, advertencia y error) y objetivo táctil mínimo de 24×24 px CSS**, porque la biblia (`requerimientos.md:1198-1215` y `requerimientos.md:1258-1259`) y la decisión del usuario (`notas.md:6`) lo exigen. Los 44 px no son un requisito. El objetivo admite la excepción por espaciado de WCAG 2.2, criterio 2.5.8.

Reemplaza el ADR 0006 completo y solo lo relativo a 44 px de los ADR 0004 y 0010. El mecanismo `--density` del ADR 0004 sigue vigente.

Del ADR 0006 se conservan: icono y texto obligatorios, ningún color nuevo y mapeo definido por cada aplicación.

### Consequences

- Positiva: una sola regla coherente con la biblia y medible.
- Negativa: los estados que hoy usan el tono neutro deben reasignarse.
- Neutral: una aplicación puede seguir usando objetivos mayores de 24 px.

## Enmiendas aplicadas

Aplicadas el 2026-12-05 tras la aprobación explícita del usuario.

| Cambio | Estado |
|---|---|
| `DESIGN.md:53` (objetivo táctil) | aplicada |
| `DESIGN.md:101` (cuatro tonos) | aplicada |
| Fila nueva al final de «Historial de enmiendas» de `DESIGN.md` | aplicada |
| Preámbulo de «Historial de enmiendas»: se retira la fecha única, porque las filas ya no comparten fecha | aplicada |
| `docs/constitution.md:36` | aplicada |
| Estado del ADR 0006 a `superseded-by` 0019 y su fila en el índice | aplicada |
| Anotación en el índice sobre el reemplazo parcial de 44 px en los ADR 0004 y 0010 | aplicada |

El texto de los ADR aceptados 0004 y 0010 no se reescribe: son inmutables.

## Registro de aprobación

| Campo | Valor |
|---|---|
| Aprobado por | Gestión de proyecto (usuario de la sesión) |
| Fecha | 2026-12-05 |
| Estado | aprobado |

## More Information

Fuentes: `bossdream_projects/sistema-diseno-nebula/biblia/requerimientos.md` (US-051 y US-053) y `notas.md`.
