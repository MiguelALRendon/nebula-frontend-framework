---
id: concept-library-demo-boundary
title: Frontera entre la librería y la demo
type: concept
status: current
source: both
last_verified: 2026-11-28
symbols: [NebulaAvatar, UserAvatar, NebulaProvider, initTheme]
related: [adr-0002, adr-0003, ref-ui-components]
---

# Frontera entre la librería y la demo

## Por qué existe la frontera

`@miguelalrendon/ui` debe poder consumirla otro repositorio (el framework generador) sin saber nada de Nébula la aplicación. Por eso la librería **no importa datos ni modelos de negocio**: todo llega por props, slots o servicios (ADR 0002).

## Qué se desacopló

- `NebulaAvatar` recibe `name` y `hue`; la demo lo adapta con `UserAvatar` y `UserAvatarStack`, que resuelven un id de usuario ficticio.
- `NebulaObjectPicker` recibe `avatar: { name, hue }` en cada ítem.
- El tema es un estado de la librería (`theme`) con `storageKey` configurable, no un store de la demo.
- Los servicios flotantes se montan una vez con `NebulaProvider`.
- `NebulaDatePicker` acepta `today` en vez de una fecha fija.

## Estado actual y destino

| Pieza | Hoy | Destino (ADR 0002) |
|---|---|---|
| Primitivos, flotantes, gráficas | `@miguelalrendon/ui` | `@miguelalrendon/ui` |
| Carcasa (sidebar, pestañas, barra superior) | `apps/demo/src/components/layout/` | `@miguelalrendon/ui`, genérica |
| Tabla de proyectos, constructor de consultas | `apps/demo/src/views/ProjectsView.vue` | `@miguelalrendon/ui`: tabla genérica y constructor |
| Formularios | `apps/demo/src/views/ProjectFormView.vue` | `@miguelalrendon/ui`: formulario declarativo por props |
| Datos y vistas | `apps/demo/src/data`, `views/` | permanecen en la demo |

El criterio para subir una pieza a la librería es que se controle solo por props, slots y servicios.
