---
status: accepted
date: 2026-12-18
deciders: [responsable del proyecto]
---

# 0024. Tiptap para el editor de texto enriquecido

## Context and Problem Statement

`NebulaRichTextEditor` (US-062, HITO-017) ofrece negrita, cursiva, subrayado, encabezados 2 y 3, listas, enlace, deshacer y rehacer. Un editor propio sobre `contenteditable` tiene costo y riesgo de accesibilidad altos. La [constitución](../constitution.md) admite una biblioteca envuelta, vestida con tokens y cargada de forma diferida, y el [ADR 0014](0014-rendimiento-y-dependencias-externas.md) exige un ADR por biblioteca.

## Considered Options

- Tiptap: `@tiptap/vue-3`, `@tiptap/starter-kit` y `@tiptap/pm` 3.35.1 (MIT), con `import()`.
- Editor propio sobre `contenteditable` (descartado: costo y riesgo de accesibilidad).

## Decision Outcome

Elegida: **Tiptap 3.35.1, exacta y en `dependencies`**.

- Subruta propia `@miguelalrendon/ui/rich-text-editor`; la raíz no importa la biblioteca de forma estática.
- El `v-model` es HTML saneado (decisión del responsable, 2026-12-18).
- `@tiptap/starter-kit` incluye `extension-link` y `extension-underline`.
- Peso medido con `npm run perf -w @miguelalrendon/ui -- NebulaRichTextEditor` (2026-12-18): entrada estática de 31.6 kB de JS y 3.35 kB de CSS gzip (dentro de 60 y 10); lo diferido suma 152.6 kB de JS gzip (`@tiptap/vue-3` y `@tiptap/starter-kit` con ProseMirror, en tres fragmentos de 113.64, 33.37 y 5.57 kB), por encima de 100 kB; el exceso se registra con motivo (el editor completo no se parte y la biblioteca no aporta CSS). Sin CSS diferido: los estilos del contenido son reglas propias con tokens.

### Consequences

- Positiva: edición enriquecida accesible sin construir el editor.
- Negativa: fragmento diferido de más de 100 kB.
- Neutral: el editor se viste con tokens en lugar de la identidad de la biblioteca.

## More Information

[plans/hito-017-componentes-complejos-1](../../plans/hito-017-componentes-complejos-1/plan.md), [ADR 0014](0014-rendimiento-y-dependencias-externas.md) y [ADR 0023](0023-biblioteca-del-gantt.md).
