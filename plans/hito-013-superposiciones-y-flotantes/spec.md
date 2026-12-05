# Spec — HITO-013 Superposiciones y flotantes

> QUE y POR QUE. Sin codigo ni el «como». Origen: biblia del proyecto `sistema-diseno-nebula` (`bossdream_projects/sistema-diseno-nebula/biblia/requerimientos.md`); agrupamiento propuesto por el planner.

## Problema

La libreria no tiene panel lateral, superficie anclada, menu contextual como componente, hoja inferior, vista ampliada de imagenes, ayuda de atajos, administrador de ventanas flotantes ni recorrido guiado. Las superposiciones que ya existen (NModal, GlassMenu, ToastHost, TooltipHost, NSelect, FloatingBar) fijan su `z-index` a mano (1100, 1000, 1300, 1200, 900, 800) y cada una resuelve por su cuenta posicion, cierre al clic fuera y trampa de foco (deuda TD-09), asi que apilar una superposicion nueva sobre otra puede dejar una tapada o sin foco.

## Comportamiento esperado

- **US-035 — Panel lateral, superficie anclada y menu contextual** (FEAT-006): NebulaDrawer, NebulaPopover y NebulaContextMenu, para mostrar detalle rapido o contenido anclado sin salir de la pantalla.
- **US-036 — Hoja inferior, vista ampliada y ayuda de atajos** (FEAT-006): NebulaBottomSheet, NebulaLightbox y NebulaHotkeysHelp, para ofrecer opciones tactiles en movil, ver imagenes ampliadas y consultar los atajos de teclado.
- **US-037 — Administrador de ventanas** (FEAT-006): NebulaWindowManager, un administrador de ventanas flotantes, para trabajar con varias ventanas a la vez dentro de una pantalla.
- **US-038 — Recorrido guiado** (FEAT-006): NebulaTour, una guia paso a paso, para guiar a la persona por la pantalla resaltando cada elemento.
- **Habilitador transversal (decision de design.md, ADR 0026):** un servicio de capas unico que ordena todas las superposiciones, nuevas y existentes. No es una US de la biblia; existe porque las cuatro US lo necesitan y la decision esta registrada en design.md.

## Criterios de aceptacion

Textos tal cual en la biblia (`requerimientos.md:860-863`, `882-886`, `905-907`, `926-928`).

- [ ] AC-035.1 (US-035): NebulaDrawer muestra un panel lateral de vidrio para detalle rapido, a la izquierda o a la derecha.
- [ ] AC-035.2 (US-035): NebulaPopover muestra una superficie flotante anclada con contenido libre.
- [ ] AC-035.3 (US-035): NebulaContextMenu es un envoltorio declarativo de clic derecho, la version como componente de la directiva v-ctx.
- [ ] AC-035.4 (US-035): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.
- [ ] AC-036.1 (US-036): NebulaBottomSheet muestra una hoja inferior tactil para movil que se cierra arrastrandola.
- [ ] AC-036.2 (US-036): NebulaLightbox muestra una vista ampliada de imagenes, con navegacion.
- [ ] AC-036.3 (US-036): NebulaLightbox admite solo imagenes; la impresion y el documento los cubren NebulaPrintView y NebulaDocumentViewer.
- [ ] AC-036.4 (US-036): NebulaHotkeysHelp muestra un panel con los atajos de teclado disponibles.
- [ ] AC-036.5 (US-036): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.
- [ ] AC-037.1 (US-037): NebulaWindowManager muestra varias ventanas flotantes con foco, arrastre y redimensionado.
- [ ] AC-037.2 (US-037): En movil, lo que no cabe en NebulaWindowManager se muestra a pantalla completa o, en contenedores pequenos, en una ventana emergente.
- [ ] AC-037.3 (US-037): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.
- [ ] AC-038.1 (US-038): NebulaTour muestra una guia paso a paso que resalta elementos de la pantalla.
- [ ] AC-038.2 (US-038): En movil, lo que no cabe en NebulaTour se muestra a pantalla completa o, en contenedores pequenos, en una ventana emergente.
- [ ] AC-038.3 (US-038): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

Criterios propios del habilitador (derivados de design.md, no de la biblia):

- [ ] HAB-1: el servicio de capas asigna el orden de apilado de toda superposicion (las barras persistentes, toast y tooltip usan tokens fijos de la misma escala); ninguna superposicion nueva ni migrada declara un `z-index` numerico propio.
- [ ] HAB-2: cerrar la superposicion superior con Escape devuelve el foco al elemento que la abrio y no cierra las de abajo.

## Criterio de pruebas del hito

- [ ] Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.

## Fuera de alcance

- Escritura de derecha a izquierda (RTL), motor del generador, backend, autenticacion y logica de negocio (epic EPIC-001). Cualquier US de otro hito.
- NebulaPrintView y NebulaDocumentViewer (HITO-016): NebulaLightbox solo admite imagenes (AC-036.3).
- Renombrado de los componentes existentes al prefijo Nebula (HITO-019): este hito los toca solo para integrarlos al servicio de capas y los llama por su nombre actual.
- Refactor interno de posicion y cierre de NSelect y NDatePicker hacia los composables nuevos (TD-09; aqui solo adoptan capas y Escape) y separacion `NebulaDialog`/`NebulaFloatingWindow` de NModal (TD-22). HITO-004 y HITO-005 no hacen ninguno de los dos y HITO-019 hoy solo renombra: quedan sin dueno (supuesto — verificar, design.md pregunta 14).

## Dependencias de hitos previos: HITO-001, HITO-002, HITO-003 — detener si no estan cerrados

- HITO-001 (US-066): existen `docs/catalog/checklist-validacion-componentes.md` y `docs/catalog/catalogo-subestados.md`, y el checklist esta aprobado (AC-066.2). Comprobable con `test -f docs/catalog/checklist-validacion-componentes.md` y el campo `estado` del encabezado. Si no esta aprobado, detener (supuesto — verificar).
- HITO-002 (US-051, US-052, US-053, US-060, US-070): existen el diccionario inyectable es/en, el mecanismo de densidad y el registro de iconos con Lucide. Comprobable con `grep -n "registerIcons" packages/ui/src/icons/index.ts` y la existencia del composable de textos (nombre fijado por HITO-002; supuesto — verificar).
- HITO-003 (US-054, US-055, US-056, US-057): happy-dom y `@vue/test-utils` instalados (hoy `packages/ui/vitest.config.ts:9` usa `jsdom` y happy-dom no esta instalado), Histoire 1.0.0-beta.2, `@playwright/test`, `@axe-core/playwright`, Stryker con `src/components/**`, umbrales 80 % / 60 %, y workflow de CI de capturas. Comprobable con `grep -n "happy-dom" packages/ui/package.json packages/ui/vitest.config.ts`.
- HITO-004 a HITO-012: la biblia no declara dependencia (`requerimientos.md:860,882,905,926`), pero el habilitador absorbe sus capas provisionales (design.md, «Pendientes de hitos previos»), asi que son precondicion tecnica del Increment 1. Si alguno no esta cerrado, detener (supuesto — verificar; recomendacion: ejecutar en orden).

Dependencias de la biblia por US: US-035, US-036, US-037 y US-038 dependen de US-066 y de los requisitos comunes de US-051 a US-057 (`requerimientos.md:856,878,901,922`).

## Dependencias internas entre increments

1. Servicio de capas y composables (habilitador) primero: lo usan las cuatro US.
2. US-035 antes de US-038: NebulaTour compone NebulaPopover para el globo del paso (supuesto — verificar en design.md).
3. US-036 y US-037 solo dependen del habilitador.
