# Spec — HITO-016 Layout, impresión y documento

> QUE y POR QUE. Sin codigo ni el «como». Origen: biblia del proyecto `sistema-diseno-nebula`; agrupamiento propuesto por el planner y confirmado por el usuario.

## Problema

El generador de interfaces del ERP necesita piezas de disposición reutilizables (separador, pila, rejilla, zona desplazable y representación de atajos de teclado) y dos piezas propias para documentos: una vista de impresión y un visor de documentos. Hoy la librería no tiene ninguna de las siete.

## Comportamiento esperado

- **US-047 — Separador, disposición, zona desplazable y atajos** (FEAT-009; biblia requerimientos.md:1113-1130): NebulaDivider, NebulaStack, NebulaGrid, NebulaScrollArea y NebulaKbd, para ordenar el contenido de una pantalla con piezas de disposición reutilizables.
- **US-065 — Vista de impresión y visor de documentos** (FEAT-018; requerimientos.md:1511-1527): NebulaPrintView y NebulaDocumentViewer, para imprimir y consultar documentos. NebulaLightbox no forma parte de este hito: pertenece a US-036 (HITO-013, requerimientos.md:874,883-884) y queda solo para imágenes.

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
- [ ] Cobertura 80 % y mutación 60 % sobre todo el código nuevo (AC-056.1, requerimientos.md:1311-1330), sin exención de presentación/UI.
- [ ] Presupuesto de peso por punto de entrada medido para cada componente y para el punto de entrada del visor (AC-057.1 a AC-057.4, requerimientos.md:1334-1350).

## Fuera de alcance

Escritura de derecha a izquierda (RTL), motor del generador, backend, autenticación y lógica de negocio (epic EPIC-001). NebulaLightbox (US-036, HITO-013). Renombrado de los componentes existentes (HITO-019). Cualquier US de otro hito.

## Dependencias de hitos previos

HITO-001, HITO-002, HITO-003 — detener si no están cerrados. Precondiciones comprobables:

- HITO-001 cerrado: existen `docs/catalog/checklist-validacion-componentes.md` y `docs/catalog/catalogo-subestados.md`, y el checklist está aprobado (AC-066.2). Supuesto — verificar: HITO-001 cerrado y checklist aprobado (AC-066.2); si no, detener.
- HITO-002 cerrado: diccionario inyectable (US-052), iconografía @lucide/vue (US-060) y formatos regionales (US-070) disponibles.
- HITO-003 cerrado: happy-dom y @vue/test-utils instalados (hoy `packages/ui/vitest.config.ts:9` usa jsdom), Histoire 1.0.0-beta.2, @playwright/test, @axe-core/playwright, Stryker apuntando a `src/components/**`, umbrales, concurrencia y workflow de CI para capturas.

Dependencias internas: el increment 1 (US-047) y el increment 2 (US-065) son independientes entre sí; ambos dependen de los hitos previos y de US-066. El increment 2 modifica `packages/ui/vite.config.ts` y `packages/ui/package.json` (entrada del visor), de modo que no debe ejecutarse a la vez que otro hito que toque esos archivos.
