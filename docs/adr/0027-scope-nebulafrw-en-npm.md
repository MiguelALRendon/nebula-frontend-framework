---
status: accepted
date: 2026-12-19
deciders: [Responsable del proyecto]
supersedes: 0003 (solo el nombre del scope)
---

> Enmendado por ADR 0031 en lo relativo al registro y al scope.

# 0027. Scope `@nebulafrw` para los paquetes publicados en npm

## Context and Problem Statement

El ADR 0003 fijó los nombres `@nebula/tokens` y `@nebula/ui` y dejó como acción pendiente reservar el scope `@nebula`. El responsable creó la organización de npm `nebulafrw`, así que el scope disponible es `@nebulafrw` (AC-058.4: si el scope no es el previsto, otro nombre definido por ADR antes de la primera publicación).

## Considered Options

- Renombrar los paquetes a `@nebulafrw/tokens` y `@nebulafrw/ui` sin alias
- Mantener `@nebula` y buscar otra organización
- Publicar sin scope

## Decision Outcome

Elegida: **renombrar a `@nebulafrw/tokens` y `@nebulafrw/ui` sin alias**. Los paquetes aún no se habían publicado, por lo que no hay consumidores que migrar. La estructura de monorepo, la licencia MIT y el registro público de ADR 0003 siguen vigentes. Los prefijos de componentes (`Nebula*`), las clases y los tokens CSS no cambian.

Aprobado por el responsable del proyecto el 2026-12-19.

### Consequences

- Positiva: el nombre existe y está bajo control del responsable antes de publicar.
- Negativa: toda referencia a `@nebula/` en código, configuración y documentación se reescribe.
- Neutral: la primera publicación (0.1.1) es manual desde la máquina del responsable y no pasa por la compuerta de firma de la auditoría con lector de pantalla (job `audit-signoff` de `release.yml`, requisito solo de `publish`); desde la siguiente, toda publicación por CI exige esa revisión humana.
- Neutral: el repositorio de GitHub es `MiguelALRendon/nebula-frontend-framework` y el publicador de confianza se configura con ese repositorio.

## More Information

Ver ADR 0003 (estructura) y ADR 0015 (publicación con Changesets).
