# Spec — HITO-010 Navegación y menús

> QUE y POR QUE. Sin codigo ni el «como». Origen: biblia del proyecto `sistema-diseno-nebula` (`biblia/requerimientos.md`); agrupamiento propuesto por el planner y confirmado por el usuario.

## Problema

La familia FEAT-004 (requerimientos.md:38-39) tiene nueve componentes de navegacion y estructura de pantalla que hoy no existen en `@nebulafrw/ui`: el desarrollador del generador de interfaces del ERP no puede organizar el contenido de una pantalla en pestañas, ruta, pasos o secciones plegables (US-023), ni ofrecer menus, acciones alternativas y enlaces con el estilo del sistema (US-028), ni dar contexto a una pantalla larga con encabezado e indice lateral (US-029). Sin ellos el generador tendria que inventar cada pieza en cada pantalla, con foco, teclado, idioma y densidad distintos.

## Comportamiento esperado

- **US-023 — Pestañas internas, migas, pasos y acordeón**: NebulaTabs, NebulaBreadcrumb, NebulaSteps y NebulaAccordion (requerimientos.md:588-607).
- **US-028 — Menú desplegable, botón dividido y enlace**: NebulaDropdown, NebulaSplitButton y NebulaLink (requerimientos.md:694-712).
- **US-029 — Encabezado de página y navegación por anclas**: NebulaPageHeader y NebulaAnchorNav (requerimientos.md:716-733).

## Criterios de aceptacion

Cada AC se verifica con los pasos del plan que se indican; el texto es el de la biblia (los numeros de linea apuntan a `biblia/requerimientos.md`).

- [ ] AC-023.1 (req.md:601): NebulaTabs muestra pestañas internas con indicador líquido y paneles. Pasos 1.3, 1.4.
- [ ] AC-023.2 (req.md:602): NebulaBreadcrumb muestra la ruta de navegación y se colapsa en móvil. Pasos 1.5, 1.6.
- [ ] AC-023.3 (req.md:603): NebulaSteps muestra un asistente por pasos con los estados completado, actual y con error. Pasos 1.7, 1.8.
- [ ] AC-023.4 (req.md:604): NebulaAccordion muestra secciones plegables con apertura elástica. Pasos 1.9, 1.10.
- [ ] AC-023.5 (req.md:605): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066. Pasos 1.11 a 1.22.
- [ ] AC-028.1 (req.md:707): NebulaDropdown muestra un botón que abre un menú de vidrio anclado. Pasos 2.2, 2.3.
- [ ] AC-028.2 (req.md:708): NebulaSplitButton muestra una acción principal y un menú de alternativas. Pasos 2.4, 2.5.
- [ ] AC-028.3 (req.md:709): NebulaLink muestra un enlace con el estilo del sistema, foco visible e indicador de enlace externo. Pasos 2.6, 2.7.
- [ ] AC-028.4 (req.md:710): requisitos comunes US-051 a US-057 y checklist US-066. Pasos 2.8 a 2.19.
- [ ] AC-029.1 (req.md:729): NebulaPageHeader muestra el título, el estado, las acciones y las migas de una pantalla. Pasos 3.2, 3.3.
- [ ] AC-029.2 (req.md:730): NebulaAnchorNav muestra un índice lateral que sigue las secciones de una página larga. Pasos 3.4, 3.5.
- [ ] AC-029.3 (req.md:731): requisitos comunes US-051 a US-057 y checklist US-066. Pasos 3.6 a 3.17.

## Criterio de pruebas del hito

- [ ] Los nueve componentes tienen pruebas en `packages/ui/tests/<Componente>.test.ts` con happy-dom y @vue/test-utils, que cubren TODO el componente incluida la presentacion (sin exencion de presentacion/UI), con 80 % de cobertura y 60 % de mutacion sobre el codigo nuevo (AC-056.1, req.md:1324; decision del usuario en notas.md linea 2).
- [ ] Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` recorre los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.

## Fuera de alcance

Escritura de derecha a izquierda (RTL), motor del generador, backend, autenticacion y logica de negocio (epic EPIC-001). La carcasa NebulaSidebar, NebulaTopbar, NebulaTabStrip y NebulaAppContainer (HITO-009, US-024 a US-027). Migrar la demo a los componentes nuevos (HITO-011). Renombrar los componentes existentes (HITO-019). Cualquier US de otro hito.

## Dependencias de hitos previos

HITO-001, HITO-002, HITO-003 — detener si no estan cerrados. Precondiciones comprobables antes del paso 1.1:

- HITO-001 cerrado y checklist aprobado (AC-066.2): existen `docs/catalog/checklist-validacion-componentes.md` y `docs/catalog/catalogo-subestados.md`, y el ADR 0019 (cuatro tonos y 24 px) esta aprobado. Comprobacion: `ls docs/catalog/ docs/adr/0019-*`.
- HITO-002 cerrado: existe el diccionario inyectable de textos (US-052) y el formato regional (US-070), y los iconos usan @lucide/vue (ADR 0020). Comprobacion: `grep -rn "registerIcons" packages/ui/src/icons/index.ts` y `grep -n "lucide" packages/ui/package.json`.
- HITO-003 cerrado: `packages/ui/vitest.config.ts` usa `environment: 'happy-dom'` (hoy usa jsdom en la linea 9), estan instalados @vue/test-utils, Histoire 1.0.0-beta.2, @playwright/test y @axe-core/playwright, existe `stryker-config.json` y el workflow de CI de capturas. Comprobacion: `grep -n "environment" packages/ui/vitest.config.ts` y `ls stryker-config.json`.
- HITO-009 cerrado: NebulaTabStrip, NebulaTopbar y `utils/useLiquidIndicator.ts` existen; NebulaTabs reutiliza el composable (paso 1.2).

## Dependencias internas entre increments

- Increment 1 (US-023) antes del 3: NebulaPageHeader (AC-029.1, «las migas») consume NebulaBreadcrumb.
- Increment 2 (US-028): NebulaSplitButton compone NButton (nombre actual, se renombra en HITO-019) y el menu de NebulaDropdown; ambos componen el servicio `stores/menu.ts` mediante `utils/useAnchoredMenu.ts`, que se crea en el increment 1 (paso 1.6, migas en movil).
- Increment 4 (QA) al final.
