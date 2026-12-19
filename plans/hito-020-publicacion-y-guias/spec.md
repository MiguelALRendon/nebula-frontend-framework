# Spec — HITO-020 Publicación y guías

> QUE y POR QUE. Origen: biblia del proyecto `sistema-diseno-nebula` (US-058 en `biblia/requerimientos.md:1356`, US-068 en `:1576`). Este hito lo ejecuta el usuario a mano.

## Problema

Los paquetes `@nebulafrw/tokens` y `@nebulafrw/ui` no se pueden publicar hoy: el repositorio no tiene `LICENSE`, ni campos `license`/`repository`/`publishConfig` en los `package.json`, ni `.changeset/`, ni workflow de publicación (solo existe `.github/workflows/quality-gate.yml`). Tampoco hay guías públicas para armar componentes con la librería publicada.

## Comportamiento esperado

- **US-058 — Empaquetado y publicación** (FEAT-016): que @nebulafrw/tokens y @nebulafrw/ui se publiquen en el registro npm público con licencia MIT, para actualizar la dependencia del generador con versiones controladas.
- **US-068 — Guías y manuales públicos** (FEAT-016): guías y manuales en este repositorio para armar componentes siguiendo un procedimiento, sin depender de quien construyó la librería.

## Criterios de aceptacion

- [ ] AC-058.1 (US-058): @nebulafrw/tokens y @nebulafrw/ui se publican en el registro npm público con licencia MIT desde la integración continua, solo tras aprobación.
- [ ] AC-058.2 (US-058): Cada cambio entra por pull request con commit convencional y un Changeset, con el pipeline en verde.
- [ ] AC-058.3 (US-058): Un cambio de props, eventos, slots, servicios, directivas o nombres de tokens se publica como cambio mayor; un ajuste solo de valores de tokens se publica como cambio menor.
- [ ] AC-058.4 (US-058): Si el scope @nebula está ocupado (resuelto: scope @nebulafrw, ADR 0027) en npm, se publica con otro nombre definido mediante un ADR antes de la primera publicación.
- [ ] AC-068.1 (US-068): El repositorio incluye guías y manuales públicos para armar componentes después de la publicación.
- [ ] AC-068.2 (US-068): Las guías están dirigidas a cualquier usuario de la librería publicada, y no solo al generador de interfaces del ERP.

## Dependencias de hitos previos (precondiciones comprobables; detener si no se cumplen)

- HITO-001 a HITO-019 cerrados (se publican los componentes entregados, entendimiento.md:157). En particular HITO-001, 002 y 003 (US-066 checklist aprobado, iconos migrados, umbrales y entorno de pruebas) y HITO-016 (entradas múltiples). Comprobable: existen `docs/catalog/checklist-validacion-componentes.md` y `docs/catalog/catalogo-subestados.md`; `packages/ui/vitest.config.ts` usa `happy-dom`; existe `docs/adr/0019-*.md`.
- HITO-019 cerrado: sin él los nombres de la API pública cambiarían después de publicar (un renombrado es cambio mayor, entendimiento.md §9 «Versionado semántico»). Comprobable: `grep -nE "\bN[A-Z][A-Za-z]*\b" packages/ui/src/index.ts` no devuelve resultados.
- Dependencias de la biblia: US-058 depende de US-056 y US-066 (`requerimientos.md:1366`); US-068 depende de US-058 (`:1586`).
- Dependencia interna: el Increment 2 (guías) va después del Increment 1; las guías mencionan `npm install` de la versión publicada.

## Fuera de alcance

Escritura de derecha a izquierda (RTL), motor del generador, backend, autenticación, lógica de negocio (EPIC-001), el primer consumo real por el generador (entendimiento.md:157) y cualquier US de otro hito.

## Criterio de pruebas del hito

- [ ] Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.
