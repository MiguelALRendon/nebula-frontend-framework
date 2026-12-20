# Documentacion

Estructura Diataxis: cada archivo pertenece a **un solo** modo. No mezclar.

| Carpeta | Modo | Orientacion |
|---|---|---|
| `human-explanations/` | Human explanation | Aprender de la mano (onboarding) |
| `to-skills/` | To-skill | Resolver una tarea concreta |
| `catalog/` | Catalog | Descripcion sistematica (API, config, esquema) |
| `concepts/` | Concept | Por que, trade-offs, contexto |

Otras carpetas:
- `_inbox/` — buzon de notas informales; `/docs-rewrite` las procesa a los 4 modos.
- `adr/` — Architecture Decision Records (MADR), inmutables.
- `architecture/` — diagramas C4 (Mermaid).

Las plans ejecutables (`.feature` Gherkin) viven en `plans/`, no aqui.

## Guías para usar y ampliar la librería

Dirigidas a cualquier aplicación que consuma `@miguelalrendon/ui` y `@miguelalrendon/tokens`:

- [Primeros pasos con Nébula](human-explanations/primeros-pasos-con-nebula.md)
- [Usar Nébula en una aplicación Vue](to-skills/use-nebula-in-an-app.md)
- [Armar un componente propio o contribuir uno](to-skills/armar-un-componente.md)
- [Tema, densidad y movimiento](to-skills/customize-theme-and-motion.md)
- [Registrar iconos propios](to-skills/register-icons.md)
- [Publicar con Changesets](to-skills/publicar-con-changesets.md)
