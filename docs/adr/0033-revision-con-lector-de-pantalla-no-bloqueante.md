---
status: accepted
date: 2026-12-24
deciders: [Responsable del proyecto]
amends: 0010, 0027, 0031 (solo en lo relativo a la compuerta de la firma de accesibilidad)
---

# 0033. Revisión con lector de pantalla no bloqueante

## Context and Problem Statement

La constitución exigía «auditoría automática y revisión manual antes de cada versión publicada». El job `audit-signoff` de `release.yml` lo hacía cumplir: `publish` dependía de que las 141 fichas de `docs/catalog/registro-validacion/` dijeran `Auditoria WCAG 2.2 AA: pasada (fecha)`. Ninguna lo decía, así que ninguna versión podía publicarse por `release.yml`. La revisión con lector de pantalla exige una persona con el software y tiempo para recorrer cada componente, y hoy el trabajo se hace casi todo de forma remota.

## Considered Options

- Mantener la compuerta y hacer las 141 revisiones antes de publicar
- Exigir la firma solo en los componentes que cambian en cada versión
- Dejar la revisión como verificación pendiente que avisa y no bloquea

## Decision Outcome

Elegida: **la revisión con lector de pantalla pasa a ser una verificación pendiente que no bloquea la publicación**. `audit-signoff` queda como aviso (`continue-on-error`) y `publish` deja de depender de él. La auditoría automática (axe, contraste medido, teclado y movimiento reducido) sigue siendo obligatoria en CI. Aprobado expresamente por el responsable del proyecto el 2026-12-24, que cerrará la revisión manual más adelante.

### Consequences

- La constitución lleva la enmienda fechada en la definición de calidad. Los ADR 0010, 0027 y 0031 quedan enmendados en lo relativo a la compuerta; su cuerpo histórico no se reescribe.
- Las fichas conservan «revisión con lector de pantalla pendiente»; el aviso de CI lo recuerda en cada versión.
- Se publican versiones sin haber probado los componentes con un lector de pantalla. El riesgo es de accesibilidad real que axe no detecta; se acepta de forma temporal y consciente.
- Cerrar la revisión (141 fichas) o volver a exigirla, quizá solo para los componentes cambiados, requerirá otro ADR.
