---
id: skill-armar-un-componente
title: Armar un componente propio o contribuir uno a Nébula
type: to-skill
status: current
source: code
last_verified: 2026-12-19
symbols: [NebulaDivider, useId, NebulaProvider, registerIcons, libEntries]
related: [skill-use-nebula, skill-theme-motion, ref-checklist-validacion, ref-design-tokens]
---

# Armar un componente propio o contribuir uno a Nébula

Sirve para dos casos: componer un componente propio en tu aplicación con los tokens de Nébula, y proponer uno nuevo a `@miguelalrendon/ui`. En ambos aplica el mismo checklist.

## Componente propio en tu aplicación

1. Instala `@miguelalrendon/ui` y `@miguelalrendon/tokens` y sigue [usar Nébula en una aplicación](use-nebula-in-an-app.md).
2. Crea un SFC con `<script setup lang="ts">` y compón los componentes de la librería (`NebulaCard`, `NebulaButton`, `NebulaField`…) por props y slots.
3. Estiliza solo con variables CSS de `@miguelalrendon/tokens` (colores, radios, sombras, espaciado `--sp-*`, movimiento). Los tokens disponibles están en [tokens de diseño](../catalog/design-tokens.md); no escribas colores, radios ni sombras literales.
4. Declara el componente sin conocer tu modelo de negocio: datos por props, acciones por eventos, contenido variable por slots.
5. Textos internos por el diccionario inyectable y no fijos en el código (español por defecto, inglés incluido; el japonés lo aporta la aplicación con `extendDictionary('ja', …)`).

## Contribuir un componente a la librería

Parte de la carpeta `packages/ui/src/components/` y usa `NebulaDivider` como ejemplo mínimo.

1. **Archivo:** `NebulaNombre.vue` con prefijo `Nebula`, nombre en inglés, props tipadas con `defineProps` y estilos `scoped` solo con tokens.
2. **Exportación:** una línea en `packages/ui/src/index.ts`. Si usa una biblioteca pesada, crea una subruta: añade la clave en `packages/ui/lib-entries.ts`, un `src/entries/<clave>.ts`, el `exports["./<clave>"]` de `packages/ui/package.json` y su fila en `perf-entries.json` (las bibliotecas se cargan con `import()` y se listan en `perf-heavy.json`).
3. **Textos:** claves `nebula.<componente>.*` en `src/utils/i18n/es.ts` y `en.ts`.
4. **Estados:** reposo, hover, presionado, foco, deshabilitado y carga donde aplique; claro y oscuro; densidad cómoda y compacta; móvil; movimiento reducido. Todo objetivo táctil mide al menos 24×24 px.
5. **Accesibilidad (WCAG 2.2 AA):** teclado completo, foco visible, contraste 4.5:1 en texto y 3:1 en controles, etiqueta en controles de solo icono y estados con icono, texto y color.
6. **Pruebas:** `packages/ui/tests/NebulaNombre.test.ts` (Vitest con `@vue/test-utils`) con casos adversariales primero; 80 % de cobertura sobre lo nuevo (`npm run check:changed -w @miguelalrendon/ui -- --base main`).
7. **Catálogo:** `NebulaNombre.story.vue` (Histoire) con cada estado y los specs `*.a11y.spec.ts`, `*.density.spec.ts` y `*.visual.spec.ts` como en `NebulaDivider`.
8. **Registro de validación:** copia `docs/catalog/registro-validacion/_plantilla.md` a `NebulaNombre.md` y completa los criterios CL-01 a CL-25 del [checklist](../catalog/checklist-validacion-componentes.md). Un criterio incumplido bloquea el componente.
9. **Documentación:** añade el componente a [componentes de la librería](../catalog/ui-components.md).
10. **Entrega:** `npm run typecheck`, `npm test -w @miguelalrendon/ui`, `npm run build:lib` y `npm run perf -w @miguelalrendon/ui` en verde; un changeset `minor` (componente nuevo) y un commit `feat:`; pull request. Detalle en [publicar con Changesets](publicar-con-changesets.md).

## Reglas que no se negocian

- Sin comentarios que expliquen qué hace el código.
- Neumorfismo solo en lo interactivo, vidrio solo en lo flotante, contenedores planos.
- Si el sistema no cubre una necesidad visual, se propone un cambio de diseño con un ADR (`proponer-cambio-de-diseno-con-adr.md`) antes de inventar un valor.
