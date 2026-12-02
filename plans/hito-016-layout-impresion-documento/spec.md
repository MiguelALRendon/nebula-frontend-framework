# Spec — HITO-016 Layout, impresión y documento

> QUE y POR QUE. Sin codigo ni el «como». Origen: biblia del proyecto `sistema-diseno-nebula`; propuesta del planner para el agrupamiento.

## Problema

Separador, primitivos de disposición, zona desplazable y representación de atajos de teclado, más la vista de impresión y el visor de documentos.

## Comportamiento esperado

- **US-047 — Separador, disposición, zona desplazable y atajos** (FEAT-009): NebulaDivider, NebulaStack y NebulaGrid, NebulaScrollArea y NebulaKbd, para ordenar el contenido de una pantalla con piezas de disposición reutilizables.
- **US-065 — Vista de impresión y visor de documentos** (FEAT-018): NebulaPrintView y NebulaDocumentViewer, para imprimir y consultar documentos sin recurrir a NebulaLightbox.

## Criterios de aceptacion

- [ ] AC-047.1 (US-047): NebulaDivider muestra un separador discreto, horizontal o vertical, con etiqueta opcional.
- [ ] AC-047.2 (US-047): NebulaStack y NebulaGrid ofrecen primitivos de disposición con espaciado tomado de los tokens.
- [ ] AC-047.3 (US-047): NebulaScrollArea muestra una zona desplazable con sombras de desbordamiento y barra discreta.
- [ ] AC-047.4 (US-047): NebulaKbd muestra la representación de atajos de teclado, por ejemplo Ctrl K.
- [ ] AC-047.5 (US-047): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.
- [ ] AC-065.1 (US-065): NebulaPrintView aplica una hoja de estilo de impresión y llama a imprimir del navegador.
- [ ] AC-065.2 (US-065): NebulaDocumentViewer muestra documentos, por ejemplo PDF, con navegación de páginas.
- [ ] AC-065.3 (US-065): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

## Criterio de pruebas del hito

- [ ] Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.

## Fuera de alcance

Escritura de derecha a izquierda (RTL), motor del generador, backend, autenticacion y logica de negocio (epic EPIC-001). Cualquier US de otro hito.

## Dependencias

- US-047: US-066 y los requisitos comunes de US-051 a US-057.
- US-065: US-066 y los requisitos comunes de US-051 a US-057.
