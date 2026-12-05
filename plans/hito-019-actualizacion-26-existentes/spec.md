# Spec — HITO-019 Actualización de los 26 existentes

> QUE y POR QUE. Sin codigo ni el «como». Origen: biblia del proyecto `sistema-diseno-nebula` (`bossdream_projects/sistema-diseno-nebula/biblia/requerimientos.md`, US-048 en :1136 y US-049 en :1157).

## Problema

La libreria tiene hoy 22 componentes y 4 graficas exportados en `packages/ui/src/index.ts` (grep `export { default as`), con tres convenciones de nombre (`N*`, sin prefijo y `NebulaProvider`), sin modo compacto, sin cifras tabulares, con textos fijos en español y `es-MX` (`NDatePicker.vue:21-22`), y con 3 componentes con prueba (`packages/ui/tests/components.test.ts`: NButton, NAvatar, NField; TD-02). Este hito lleva los 26 existentes a la misma definicion de terminado que los componentes nuevos: nombre con prefijo Nebula, densidad, cifras tabulares, sub-estados sobre cuatro tonos, textos del diccionario, cobertura 80 %, mutacion 60 % y documentacion en el catalogo.

Los 26 son: 21 componentes por renombrar (NButton, NIcon, NLoader, NBadge, NAvatar, NAvatarStack, NProgress, NSkeleton, NCard, NField, NSelect, NDatePicker, NObjectPicker, NSwitch, NCheckbox, NSegmented, NModal, FloatingBar, GlassMenu, ToastHost, TooltipHost), `NebulaProvider` (ya con prefijo) y 4 graficas (AreaChart, BarChart, DonutChart, Sparkline). Son 25 renombres.

## Dependencias de hitos previos

HITO-001 a HITO-018 — detener si no estan cerrados (este hito consume la infraestructura de 001-003, `useFloating`/`useDismiss` de HITO-013, `chartScale.ts`/`chartPalette.ts` de HITO-014, `NebulaStat` de HITO-015 y `NebulaKbd` de HITO-016). Precondiciones comprobables:

- HITO-001: existen `docs/catalog/checklist-validacion-componentes.md` y `docs/catalog/catalogo-subestados.md`, y el checklist esta aprobado (AC-066.2). Supuesto — verificar: si no esta aprobado, detener.
- HITO-002: existe lo publicado en la seccion «API publica que exporta este hito» de `plans/hito-002-requisitos-comunes/design.md` (densidad, `useI18n`, `formatDate`/`formatNumber`/`formatMoney`, `resolveStatus`, clase `.n-num`), `docs/adr/0020-*` (Lucide), `tsx` en `cucumber.js` y el cargador `tests/support/vue-sfc.cjs`.
- HITO-003: `packages/ui/vitest.config.ts` usa `happy-dom` (hoy `:9` usa `jsdom`), estan instalados `@vue/test-utils`, Histoire 1.0.0-beta.2, `@playwright/test`, `@axe-core/playwright`, Stryker con `mutate` que incluye `packages/ui/src/components/**` (hoy `stryker-config.json:4-7` solo cubre stores y utils) y los umbrales 80/60.
- HITO-004 a HITO-018: sus componentes nuevos ya existen como `Nebula*`; este hito corrige cualquier importacion de nombres `N*` o sin prefijo que hayan dejado.

Dependencias por US (biblia): US-048 depende de US-051, US-053, US-066. US-049 depende de US-052, US-054, US-056.

## Comportamiento esperado

- **US-048 — Densidad, cifras y estados en los 26 existentes** (FEAT-010): que los 26 funcionen en densidad comoda y compacta, usen cifras tabulares y asignen estados a los cuatro tonos con sub-estado, icono y texto.
- **US-049 — Textos, pruebas y documentacion de los 26 existentes** (FEAT-010): que los 26 pasen sus textos fijos al diccionario, alcancen 80 % de cobertura y 60 % de mutacion y queden documentados en el catalogo con la matriz de capturas.
- Renombrado al prefijo Nebula de los 25 existentes sin alias (decision del usuario en `biblia/notas.md:6`; AC-048.1 nombra `NebulaAreaChart`, `NebulaBarChart`, `NebulaDonutChart`, `NebulaSparkline`). Lo gobierna el ADR 0021.

## Criterios de aceptacion

- [ ] AC-048.1 (US-048): NebulaAreaChart, NebulaBarChart, NebulaDonutChart, NebulaSparkline y los 22 componentes existentes funcionan en modo comodo y en modo compacto.
- [ ] AC-048.2 (US-048): Los 26 componentes existentes muestran las cifras con numeros tabulares alineados a la derecha.
- [ ] AC-048.3 (US-048): Los 26 componentes existentes asignan los estados como sub-estados a los cuatro tonos, con icono y texto.
- [ ] AC-049.1 (US-049): Los textos fijos de los 26 componentes existentes salen del diccionario inyectable.
- [ ] AC-049.2 (US-049): Los 26 componentes existentes alcanzan 80 % de cobertura y 60 % de mutacion.
- [ ] AC-049.3 (US-049): Los 26 componentes existentes estan documentados en el catalogo con la matriz completa de capturas.

Criterios derivados del hito (no son AC de la biblia): ningun nombre `N*` ni sin prefijo queda exportado ni importado en `packages/ui`, `packages/ui/tests` ni `apps/demo`; el objetivo tactil minimo es 24x24 px (biblia AC-051.2; AC-051.4: los 44 px no se exigen); cada componente queda registrado en `docs/catalog/registro-validacion/<componente>.md` contra el checklist.

## Criterio de pruebas del hito

- [ ] Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` recorre los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.

## Fuera de alcance

Escritura de derecha a izquierda (RTL), motor del generador, backend, autenticacion y logica de negocio (epic EPIC-001). Sustituir NModal por NebulaDialog/NebulaFloatingWindow (TD-22, lo decide HITO-013). Publicacion en npm (HITO-020). Cualquier US de otro hito.
