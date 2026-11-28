---
id: ref-ui-services
title: Servicios, directivas y utilidades de @nebula/ui
type: reference
status: current
source: code
last_verified: 2026-11-28
symbols: [notify, dismiss, openMenu, closeMenu, theme, initTheme, applyTheme, toggleTheme, vTooltip, vCtx, registerIcons, icons, useMedia, BP, lastPointer, NebulaUI]
related: [ref-ui-components, skill-theme-motion, skill-register-icons, skill-v-ctx]
---

# Servicios, directivas y utilidades

Todos se exportan desde `packages/ui/src/index.ts`.

## Plugin

`NebulaUI` (`app.use(NebulaUI, { theme })`): registra las directivas `v-tooltip` y `v-ctx` e inicializa el tema con `initTheme`.

## Notificaciones

- `notify(tone, title, text?, ttl = 5200)`: `tone` ∈ `success` | `info` | `warning` | `error`. Máximo 4 simultáneas (se descarta la más antigua).
- `dismiss(id)`, `toasts` (estado reactivo).

## Menús

- `openMenu(items, x, y, { title?, align? })` y `closeMenu()`. `align` ∈ `left` | `right`.
- `MenuItem`: `label`, `icon`, `danger`, `hint`, `divider`, `disabled`, `checked`, `action`.
- El menú se abre escalando desde `(x, y)`, se recoloca dentro del viewport y se navega con flechas, Enter y Esc.

## Tema

- `theme.mode` (`light`\|`dark`), `theme.hue` (matiz del color principal), `theme.motion` (`system`\|`full`\|`reduce`).
- `initTheme({ storageKey?, mode?, hue?, motion? })`: prioridad *preferencia guardada > opciones > preferencia del sistema*. Guarda con claves `<storageKey>-theme`, `-hue` y `-motion`.
- `applyTheme(animated?)` escribe `data-theme`, `data-motion` y `--hue` en `<html>`; `toggleTheme()` alterna el modo.

## Directivas

- `v-tooltip="'texto'"`: tooltip de vidrio al pasar el cursor o enfocar con teclado.
- `v-ctx="() => ({ title, items })"` (o directamente un arreglo de `MenuItem`): abre el menú con clic derecho. El elemento más interno gana y los campos de texto conservan su menú nativo.

## Iconos

- `icons`: registro (basado en Lucide). `registerIcons({ nombre: Componente })` lo amplía; `NIcon` acepta cualquier nombre registrado. `IconName` tipa los nombres base.

## Utilidades

- `useMedia(consulta)` devuelve un `ref` booleano. `BP` = `{ mobile: '(max-width: 720px)', tablet: '(max-width: 1100px)' }`.
- `lastPointer`: último punto de interacción (ratón o foco por teclado); de ahí escalan menús y modales.
