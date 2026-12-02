# Spec — HITO-011 Extracción y adopción por la demo

> QUE y POR QUE. Sin codigo ni el «como». Origen: biblia del proyecto `sistema-diseno-nebula`; propuesta del planner para el agrupamiento.

## Problema

Verifica la extracción de la carcasa y la tabla y hace que la demo use los componentes nuevos sin alias. La demo conserva sus datos de ejemplo, vistas y estado propio.

## Comportamiento esperado

- **US-050 — Extraer la carcasa y la tabla de la demo** (FEAT-011): que NebulaSidebar, NebulaTopbar, NebulaTabStrip, NebulaAppContainer y NebulaTable vivan en la librería, sin datos de ejemplo ni estado compartido de la demo, para que la librería no dependa de la demo y los componentes se controlen solo con props, slots y servicios.
- **US-069 — Adopción de los componentes por la demo** (FEAT-011): que la demostración use los nuevos componentes en lugar de sus copias locales, para que la demo valide visualmente los componentes reales de la librería.

## Criterios de aceptacion

- [ ] AC-050.1 (US-050): NebulaSidebar, NebulaTopbar, NebulaTabStrip, NebulaAppContainer y NebulaTable están en @nebula/ui.
- [ ] AC-050.2 (US-050): Estos cinco componentes se controlan por props, slots y servicios, sin importar datos de ejemplo ni el estado compartido de la demo.
- [ ] AC-069.1 (US-069): La demo elimina sus copias locales de la barra lateral, las pestañas, la barra superior, la tabla y el formulario.
- [ ] AC-069.2 (US-069): La demo usa los nuevos componentes con sus nombres reales, sin alias.
- [ ] AC-069.3 (US-069): Los adaptadores de datos ficticios, las vistas, los datos de ejemplo y el estado propio de la demo se quedan en la demo y no se convierten en componentes.

## Criterio de pruebas del hito

- [ ] Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.

## Fuera de alcance

Escritura de derecha a izquierda (RTL), motor del generador, backend, autenticacion y logica de negocio (epic EPIC-001). Cualquier US de otro hito.

## Dependencias

- US-050: US-015 (NebulaTable); US-024 (NebulaSidebar); US-025 (NebulaTopbar); US-026 (NebulaTabStrip); US-027 (NebulaAppContainer).
- US-069: US-012 (NebulaForm); US-015 (NebulaTable); US-024 (NebulaSidebar); US-025 (NebulaTopbar); US-026 (NebulaTabStrip); US-050 (la extracción de la carcasa y la tabla).
