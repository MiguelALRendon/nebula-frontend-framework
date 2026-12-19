---
id: concept-visual-language
title: El lenguaje visual en la práctica
type: concept
status: current
source: both
last_verified: 2026-11-28
symbols: [--elev-2, --inset, --card-shadow, .glass, NebulaButton, NebulaField, NebulaCard]
related: [ref-design-tokens, adr-0001, adr-0016]
---

# El lenguaje visual en la práctica

`DESIGN.md` define **qué** es la identidad; este documento explica **cómo se traduce** en el código y por qué. No duplica las reglas: ante la duda manda `DESIGN.md`.

## Una regla organiza todo: la forma comunica interactividad

- Lo que se puede pulsar o editar es **neumórfico**: elevado en reposo (`--elev-1`, `--elev-2`), más elevado al pasar el cursor (`--elev-2-hover`) y **hundido** al pulsar o al conservar contenido (`--inset`, `--inset-deep`). Lo implementan `NebulaButton`, `NebulaField`, `NebulaSelect`, `NebulaSwitch`, `NebulaCheckbox` y `NebulaSegmented`.
- Lo que solo contiene información es **plano**: `NebulaCard` usa `--card-shadow`, una sombra combinada que lo delimita sin borde.
- Lo que flota usa **vidrio** (`.glass`): menús, tooltips, notificaciones, selectores y modales. El vidrio no lleva relieve neumórfico.

## Por qué el fondo y las superficies coinciden

El neumorfismo necesita que el control y su fondo tengan el mismo color para que la sombra clara y la oscura «esculpan» la forma. Por eso `--surface` es igual a `--bg` en el tema claro; las tarjetas (`--card`) son algo más claras para separarse del fondo.

## Luz y profundidad

La luz viene siempre de arriba a la izquierda: `--hl` (resplandor claro) se proyecta arriba-izquierda y `--sh` (sombra) abajo-derecha. Cada nivel (0 a 4) añade distancia y difusión; las sombras combinan una difusa y otra más definida.

## Botones: tres geometrías, dos tratamientos

Un botón sin texto es círculo; con texto es cápsula. `filled` usa `--filled-bg`; `bordered` es el **único** componente con borde estructural (1,5 px), permitido por `DESIGN.md` §10.1, y ese borde no se replica en otros componentes.

## El vidrio prioriza la legibilidad

En el tema claro el vidrio incoloro casi no se distingue del fondo, así que se compensa con borde luminoso y sombra ambiental y se subió su opacidad (`--glass-bg`). Si `backdrop-filter` no está disponible, degrada a un fondo semitransparente.

## Tema oscuro con identidad propia

No es una inversión de colores: usa grafito, sombras recalculadas, un vidrio más oscuro y luces de aurora (`--aurora-1` a `--aurora-3`) en un fondo con movimiento lento. Los tonos cian y violeta de la aurora solo aparecen en ese fondo, nunca como acento de componentes.

## Qué no se hace

Bordes convencionales por todas partes, gradientes arbitrarios, radios distintos por importancia, y un segundo acento que compita con el principal.
