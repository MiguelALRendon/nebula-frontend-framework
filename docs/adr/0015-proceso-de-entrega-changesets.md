---
status: accepted
date: 2026-11-28
deciders: [Responsable del proyecto]
---

# 0015. Entrega con commits convencionales, Changesets y publicación desde CI

## Context and Problem Statement

Con publicación abierta en npm y un consumidor externo, las versiones deben generarse de forma reproducible y con changelog fiable.

## Considered Options

- Commits convencionales + Changesets con publicación desde CI
- Publicación manual con `npm publish`
- Trunk-based sin pull requests

## Decision Outcome

Elegida: **commits convencionales, Changesets y publicación desde CI tras aprobación**.

- La rama `main` está protegida; todo cambio entra por pull request con el pipeline en verde.
- Cada cambio relevante incluye un *changeset* que declara el tipo de versión (patch/minor/major) por paquete.
- Una acción de CI genera el changelog y publica en npm tras la aprobación del responsable.
- Los mensajes de commit siguen la convención (`feat`, `fix`, `chore`, `docs`…).

### Consequences

- Positiva: versionado y changelog automáticos y auditables.
- Negativa: añade herramientas y un flujo de revisión para un equipo pequeño.
- Neutral: los paquetes `@miguelalrendon/tokens` y `@miguelalrendon/ui` se versionan de forma independiente.

## More Information

Pendiente: reservar el scope npm (ADR 0003), configurar `@changesets/cli` y proteger `main`. Requieren plan.
