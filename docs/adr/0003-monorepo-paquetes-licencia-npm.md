---
status: accepted
date: 2026-11-28
deciders: [Responsable del proyecto]
---

# 0003. Monorepo con tokens y ui separados, licencia MIT y publicación en npm público

## Context and Problem Statement

La librería debe consumirse desde otro repositorio y publicarse. Hay que fijar la estructura de paquetes, la licencia y el canal de distribución.

## Considered Options

- Un único paquete con CSS y componentes
- Monorepo con `@nebula/tokens` (CSS) y `@nebula/ui` (componentes), más la demo como app
- Dependencia por git o enlace local, sin registro

## Decision Outcome

Elegida: **monorepo con npm workspaces y dos paquetes publicables**, licencia **MIT**, publicado en el **registro npm público**.

- `@nebula/tokens`: tokens, estilos base, fuentes.
- `@nebula/ui`: componentes, gráficas, servicios, directivas; construido con Vite en modo librería, `vue` y `lucide-vue-next` como externos.
- `apps/demo`: aplicación de validación, no publicable.

Separar tokens permite que otros consumidores usen solo el lenguaje visual.

### Consequences

- Positiva: tokens reutilizables sin Vue; versionado independiente de cada paquete; adopción abierta.
- Negativa: un nombre de scope npm propio es obligatorio y puede estar ocupado.
- Neutral: la demo puede consumir el código fuente o el paquete construido (`NEBULA_DIST=1`) para validar el empaquetado.

## More Information

Acción pendiente del responsable: comprobar y reservar el scope `@nebula` en npm. Si está ocupado se elegirá otro nombre mediante un ADR que sustituya a este antes de la primera publicación. Ver también ADR 0015 (publicación).
