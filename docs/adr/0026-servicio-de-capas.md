---
status: accepted
date: 2026-12-13
deciders: [responsable del proyecto]
---

# 0026. Servicio de capas para las superposiciones

## Context and Problem Statement

Cada superposición fijaba su apilado y su tecla Escape por su cuenta: marcos modales, menú de vidrio, desplegables, selectores, paneles de la carcasa y del centro de notificaciones, más capturas de Escape en `window` en `NebulaTreeSelect` y `NebulaSortableList`. Apilar una superposición nueva podía dejar otra tapada o cerrar la que no tocaba.

## Considered Options

- Un servicio de capas único que asigna el orden al abrir y atiende Escape.
- Un `z-index` por componente (descartado: es el estado que produce los choques).
- Números fijos más altos para lo nuevo (descartado: no escala ni resuelve el orden dinámico).

## Decision Outcome

Elegida: **servicio único** (`packages/ui/src/utils/layers.ts`) con composables compartidos (`useFocusTrap`, `useDismiss`, `useFloating`, `useDrag`).

Contrato:

- Toda superposición se registra con `useLayer` y entrega su cierre en `onEscape`.
- Un solo `keydown` de Escape en `window`, en fase de burbuja, respeta `defaultPrevented` y cierra la capa más alta que tenga `onEscape`.
- Un control interno que consume Escape sin ser capa llama `preventDefault()`.
- Cada capa toma `calc(var(--z-layer-base) + posición × 10 + desplazamiento)`.
- Los avisos, los tooltips y las barras persistentes no entran en la pila: usan tokens fijos.
- Solo la capa superior atiende el clic en su velo: se mide al presionar, antes de que cierre una capa que esté encima, de modo que un clic nunca cierra dos capas.
- Al cerrarse una capa con otra encima, la de encima hereda su origen del foco; al cerrarse esa, el foco vuelve al primer origen aunque el elemento intermedio ya no exista.
- `onEscape` se lee en vivo: una capa que pasa a ser descartable o a dejar de serlo cambia de comportamiento sin reabrirse.
- Un único criterio de elemento visible (`utils/visible.ts`) decide las paradas del foco en todas las capas.

Escala de tokens, de abajo arriba: `--z-sticky`, `--z-dropdown`, `--z-bar`, `--z-layer-base` (igual a `--z-modal`), `--z-pinned` (`--z-toast` y, un nivel más, `--z-tooltip`). Los tokens `--z-form-actions`, `--z-modal`, `--z-toast` y `--z-tooltip` se conservan. Los tres tokens de panel, barra lateral y selectores, que quedaron sin consumidor, se borran por decisión del responsable: el paquete todavía no está publicado, así que no hay consumidores a los que romper ([ADR 0009](0009-api-publica-y-versionado-semantico.md)).

`NebulaContextMenu` se compone sobre `openMenu` y `GlassMenu`. `NebulaWindowManager` coexiste con `NebulaFloatingWindow` y comparte su arrastre. El anfitrión de `NebulaWindowManager` no es una capa: queda en el flujo de la página con `isolation: isolate`, de modo que sus ventanas no tapan resultados de búsqueda, barras flotantes ni diálogos abiertos. Solo la ventana que pasa a emergente o a pantalla completa toma una capa del servicio. Mover y redimensionar disponen además de un menú en la cabecera (izquierda, centro, derecha; tamaños pequeño, mediano y grande) para cumplir WCAG 2.5.7 sin arrastrar.

### Consequences

- Positiva: el orden de apilado y el Escape tienen un solo dueño.
- Positiva: la escala solo contiene tokens con consumidor.
- Neutral: el aviso queda por debajo del tooltip, como antes.

## More Information

`plans/hito-013-superposiciones-y-flotantes/`.
