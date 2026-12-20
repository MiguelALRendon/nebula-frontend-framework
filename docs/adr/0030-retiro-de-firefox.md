---
status: accepted
date: 2026-12-20
deciders: [Responsable del proyecto]
amends: 0011, 0012, 0022 (solo en lo relativo a Firefox)
---

# 0030. Retiro del soporte oficial de Firefox

## Context and Problem Statement

El [ADR 0011](0011-navegadores-evergreen.md) fijó como soportadas las últimas 2 versiones de Chrome, Edge, Firefox y Safari, y el [ADR 0012](0012-umbrales-de-calidad-y-pipeline.md) llevó el e2e en Firefox y WebKit a CI. La primera ejecución en CI mostró en Firefox fallos intermitentes y de recursos (tiempos agotados, esperas que dependían de la carga del ejecutor) que no correspondían a defectos del sistema y consumieron más esfuerzo de mantenimiento que el resto de los navegadores juntos.

## Considered Options

- Mantener Firefox con tiempos y recursos ampliados en CI
- Mantener Firefox como navegador sin compromiso (no bloquea el pipeline)
- Retirar Firefox del soporte oficial

## Decision Outcome

Elegida: **retirar el soporte oficial de Firefox**. Los navegadores soportados son las últimas 2 versiones de Chrome, Edge y Safari. Edge se cubre con Chromium y Safari con WebKit.

Aprobado expresamente por el responsable del proyecto el 2026-12-20.

### Consequences

- Los ADR 0011, 0012 y 0022 quedan enmendados en lo relativo a Firefox; su cuerpo histórico no se reescribe. La constitución (restricción «Navegadores» y definición de calidad) lleva la enmienda fechada.
- El e2e en CI corre en WebKit; Chromium es el único navegador local. Los proyectos de Firefox salen de `playwright.config.ts` de la librería y de la demo, y de los workflows.
- El código no añade ramas ni arreglos específicos de Firefox. Se retiran los arreglos que solo servían a Firefox; se conservan los que corrigen también a Chromium o WebKit o son mejoras genéricas.
- Un defecto que solo ocurra en Firefox no se considera defecto del sistema.
