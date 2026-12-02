# Spec — HITO-013 Superposiciones y flotantes

> QUE y POR QUE. Sin codigo ni el «como». Origen: biblia del proyecto `sistema-diseno-nebula`; propuesta del planner para el agrupamiento.

## Problema

Panel lateral, superficie anclada y menú contextual; hoja inferior, vista ampliada y ayuda de atajos; administrador de ventanas; recorrido guiado.

## Comportamiento esperado

- **US-035 — Panel lateral, superficie anclada y menú contextual** (FEAT-006): NebulaDrawer, NebulaPopover y NebulaContextMenu, para mostrar detalle rápido o contenido anclado sin salir de la pantalla.
- **US-036 — Hoja inferior, vista ampliada y ayuda de atajos** (FEAT-006): NebulaBottomSheet, NebulaLightbox y NebulaHotkeysHelp, para ofrecer opciones táctiles en móvil, ver imágenes ampliadas y consultar los atajos de teclado.
- **US-037 — Administrador de ventanas** (FEAT-006): NebulaWindowManager, un administrador de ventanas flotantes, para trabajar con varias ventanas a la vez dentro de una pantalla.
- **US-038 — Recorrido guiado** (FEAT-006): NebulaTour, una guía paso a paso, para guiar a la persona por la pantalla resaltando cada elemento.

## Criterios de aceptacion

- [ ] AC-035.1 (US-035): NebulaDrawer muestra un panel lateral de vidrio para detalle rápido, a la izquierda o a la derecha.
- [ ] AC-035.2 (US-035): NebulaPopover muestra una superficie flotante anclada con contenido libre.
- [ ] AC-035.3 (US-035): NebulaContextMenu es un envoltorio declarativo de clic derecho, la versión como componente de la directiva v-ctx.
- [ ] AC-035.4 (US-035): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.
- [ ] AC-036.1 (US-036): NebulaBottomSheet muestra una hoja inferior táctil para móvil que se cierra arrastrándola.
- [ ] AC-036.2 (US-036): NebulaLightbox muestra una vista ampliada de imágenes, con navegación.
- [ ] AC-036.3 (US-036): NebulaLightbox admite solo imágenes; la impresión y el documento los cubren NebulaPrintView y NebulaDocumentViewer.
- [ ] AC-036.4 (US-036): NebulaHotkeysHelp muestra un panel con los atajos de teclado disponibles.
- [ ] AC-036.5 (US-036): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.
- [ ] AC-037.1 (US-037): NebulaWindowManager muestra varias ventanas flotantes con foco, arrastre y redimensionado.
- [ ] AC-037.2 (US-037): En móvil, lo que no cabe en NebulaWindowManager se muestra a pantalla completa o, en contenedores pequeños, en una ventana emergente.
- [ ] AC-037.3 (US-037): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.
- [ ] AC-038.1 (US-038): NebulaTour muestra una guía paso a paso que resalta elementos de la pantalla.
- [ ] AC-038.2 (US-038): En móvil, lo que no cabe en NebulaTour se muestra a pantalla completa o, en contenedores pequeños, en una ventana emergente.
- [ ] AC-038.3 (US-038): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

## Criterio de pruebas del hito

- [ ] Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.

## Fuera de alcance

Escritura de derecha a izquierda (RTL), motor del generador, backend, autenticacion y logica de negocio (epic EPIC-001). Cualquier US de otro hito.

## Dependencias

- US-035: US-066 y los requisitos comunes de US-051 a US-057.
- US-036: US-066 y los requisitos comunes de US-051 a US-057.
- US-037: US-066 y los requisitos comunes de US-051 a US-057.
- US-038: US-066 y los requisitos comunes de US-051 a US-057.
