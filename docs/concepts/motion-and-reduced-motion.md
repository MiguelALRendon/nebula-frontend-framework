---
id: concept-motion
title: Movimiento y movimiento reducido
type: concept
status: current
source: both
last_verified: 2026-11-28
symbols: [theme.motion, --dur, --ease-spring, NebulaLoader, NebulaDialog, NebulaFloatingWindow, TabStrip]
related: [ref-ui-services, skill-theme-motion, adr-0010]
---

# Movimiento y movimiento reducido

## Para qué se mueve algo

El movimiento refuerza una respuesta: un botón se **eleva** al pasar el cursor y se **hunde** al pulsar; un menú o modal **escala desde el punto donde se hizo clic** (`lastPointer`); una pestaña activa se desliza con un **indicador líquido** que estira primero el borde delantero y luego el trasero; las notificaciones **entran por la esquina superior derecha**; el isotipo `NebulaLoader` separa y fusiona gotas mientras carga.

Nada se anima solo por demostrar capacidad técnica, y la información nunca depende de una animación.

## Tiempos

Interfaz: 100–150 ms (`--dur-fast`, `--dur`). Animaciones orgánicas, ambientales o de carga pueden durar más (`--dur-organic`, `--dur-ambient`). Las curvas elásticas viven en `--ease-spring`.

## Movimiento reducido

Hay tres modos en `theme.motion`:

| Modo | Comportamiento |
|---|---|
| `system` | Respeta `prefers-reduced-motion` del sistema operativo. |
| `full` | Fuerza las animaciones completas aunque el sistema pida reducirlas. |
| `reduce` | Elimina rebotes, morfología y aurora; el isotipo pasa a un pulso de opacidad. |

La preferencia se guarda con `initTheme` (clave `<storageKey>-motion`). La regla vive en `base.css` (`html[data-motion='reduce']` y la consulta `prefers-reduced-motion`).

## Rendimiento

El blur intenso se limita a flotantes; los iconos de navegación no se animan de forma permanente; el movimiento ambiental ocupa tres capas y se pausa en el tema claro.
