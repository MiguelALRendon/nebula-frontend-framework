# Spec — HITO-009 Carcasa de aplicación

> QUE y POR QUE. Sin codigo ni el «como». Origen: biblia del proyecto `sistema-diseno-nebula`; propuesta del planner para el agrupamiento.

## Problema

Convierte la carcasa de la demo en componentes de la librería: barra lateral, barra superior, pestañas de trabajo y contenedor de aplicación.

## Comportamiento esperado

- **US-024 — Barra lateral** (FEAT-004): NebulaSidebar, una barra lateral de navegación, para navegar por los módulos de la aplicación desde una barra lateral reutilizable.
- **US-025 — Barra superior** (FEAT-004): NebulaTopbar, una barra superior, para mostrar la ubicación y las acciones de una pantalla en su parte superior.
- **US-026 — Pestañas de trabajo** (FEAT-004): NebulaTabStrip, unas pestañas de trabajo, para mantener abiertas varias vistas de trabajo y ligarlas a su lista madre.
- **US-027 — Contenedor de aplicación** (FEAT-004): NebulaAppContainer, antes llamado NWorkspace, como contenedor de aplicación, para armar la carcasa de la aplicación con solo juntar componentes de Vue.

## Criterios de aceptacion

- [ ] AC-024.1 (US-024): NebulaSidebar ofrece búsqueda, grupos y hasta tres niveles.
- [ ] AC-024.2 (US-024): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.
- [ ] AC-025.1 (US-025): NebulaTopbar ofrece migas, búsqueda contextual y acciones.
- [ ] AC-025.2 (US-025): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.
- [ ] AC-026.1 (US-026): NebulaTabStrip muestra pestañas de trabajo con grupos ligados a su lista madre.
- [ ] AC-026.2 (US-026): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.
- [ ] AC-027.1 (US-027): NebulaAppContainer une la barra lateral, la barra superior y las pestañas.
- [ ] AC-027.2 (US-027): NebulaAppContainer ofrece espacios propios para el título y para el contenedor de módulos, donde se muestran las listas, los dashboards y el resto de la aplicación.
- [ ] AC-027.3 (US-027): NebulaAppContainer viene preconfigurado: al juntar NebulaSidebar, NebulaTopbar y NebulaTabStrip dentro del contenedor, quedan conectados sin configuración adicional.
- [ ] AC-027.4 (US-027): NebulaAppContainer tiene versión móvil.
- [ ] AC-027.5 (US-027): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

## Criterio de pruebas del hito

- [ ] Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.

## Fuera de alcance

Escritura de derecha a izquierda (RTL), motor del generador, backend, autenticacion y logica de negocio (epic EPIC-001). Cualquier US de otro hito.

## Dependencias

- US-024: US-066 y los requisitos comunes de US-051 a US-057; AppSidebar y NavNode, piezas que hoy viven en la demo y que esta historia convierte en componente.
- US-025: US-066 y los requisitos comunes de US-051 a US-057; AppTopbar, pieza que hoy vive en la demo y que esta historia convierte en componente.
- US-026: US-066 y los requisitos comunes de US-051 a US-057; TabStrip, pieza que hoy vive en la demo y que esta historia convierte en componente.
- US-027: US-066 y los requisitos comunes de US-051 a US-057; US-024 (la barra lateral que une el contenedor); US-025 (la barra superior que une el contenedor); US-026 (las pestañas que une el contenedor); la carcasa que hoy vive en la demo y que esta historia convierte en componente.
