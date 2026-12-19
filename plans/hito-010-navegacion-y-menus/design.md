# Design — HITO-010 Navegación y menús

> Diseno del hito. Modulo: existente `packages/ui`. Cubre los nueve componentes restantes de FEAT-004 que no son de la carcasa (la carcasa es HITO-009).

## Contexto

Nueve componentes nuevos, todos `packages/ui/src/components/Nebula<Nombre>.vue` (SFC `<script setup lang="ts">`), con nombre Nebula* desde el inicio. Hoy el repo no tiene ninguno: `packages/ui/src/components/` contiene solo NButton, NIcon, GlassMenu, etc. (verificado con `ls`). El unico antecedente funcional es el indicador liquido de `apps/demo/src/components/layout/TabStrip.vue:29-49,64` (medicion del tab activo y `liquidStyle` con `transform: translateX`), que pertenece a la demo y no se importa desde la libreria.

Los existentes que este hito usa conservan su nombre actual hasta HITO-019: NButton (patron de estructura: `defineProps` con `withDefaults`, `NIcon` interno, etiqueta accesible `label` para solo-icono; NButton.vue:8-20), NIcon, GlassMenu y el servicio `stores/menu.ts`. Los exports reales se localizan con `grep -n "NButton\|GlassMenu\|openMenu" packages/ui/src/index.ts`, no por rango de lineas.

## Decisiones (opcion elegida vs descartadas)

| Decision | Elegida | Descartadas + por que | ADR |
|---|---|---|---|
| Menu de NebulaDropdown y NebulaSplitButton | COMPONER: ambos llaman a `openMenu(items, x, y, { align, title })` de `stores/menu.ts:8` con la esquina inferior del boton disparador (`getBoundingClientRect`) y reutilizan `GlassMenu.vue` (ya implementa teclado ArrowUp/Down/Enter/Escape/Tab, retorno de foco via `menu.returnFocus` y limite de viewport, GlassMenu.vue:26-31 teclado y :11-22 posicion con limite de viewport). `MenuItem` se reexporta como tipo del Dropdown. | Segundo sistema de menus propio (descartado: duplica `stores/menu.ts` y `GlassMenu.vue`). Sustituir GlassMenu (descartado: lo usan `vCtx` y la demo; la sustitucion por el servicio de capas es HITO-013). | sin ADR |
| Limite del singleton | COEXISTIR: `menu` es un unico objeto reactivo (stores/menu.ts:6), asi que solo un menu esta abierto a la vez; abrir otro reemplaza al primero. Es el comportamiento esperado de un menu desplegable; se prueba y se documenta. | Un store por instancia (descartado: Teleport unico en GlassMenu, mas peso y sin necesidad en la biblia). | sin ADR |
| Anclaje | `openMenu` recibe coordenadas fijas; NebulaDropdown calcula x,y al abrir y CIERRA el menu con `closeMenu()` ante `scroll` y `resize` de la ventana (supuesto — verificar: la biblia dice «anclado» sin exigir seguimiento continuo). | Reposicionar en vivo (descartado: exige cambiar GlassMenu, que HITO-013 integra al servicio de capas). | sin ADR |
| Indicador liquido | Reutilizar `packages/ui/src/utils/useLiquidIndicator.ts`, creado por HITO-009 (paso 3.3) a partir de TabStrip.vue:29-49 (TD-28). | Crear otro o copiar TabStrip (descartado: TD-28 senala la duplicacion). | sin ADR |
| Anclaje compartido y GlassMenu | `utils/useAnchoredMenu.ts` (propiedad del menu, retorno de foco, segundo clic, cierre en scroll/resize) para Breadcrumb, Dropdown y SplitButton; en GlassMenu solo `aria-label` traducido, foco DOM en el item activo y literales a tokens (plan 1.6). HITO-013 debe conservar ambos comportamientos. | Repetir la logica en tres componentes; dejar GlassMenu sin anunciar el item activo (no pasa US-055). | sin ADR |
| Migas | `items` solo ancestros (criterio de `crumbs` de HITO-009); `current` opcional para uso suelto; PageHeader no lo pasa. El Topbar pinta sus migas con NebulaBreadcrumb (decision del responsable 2026-12-13). | Incluir la pagina actual en `items` (la duplica con el `h1`). | sin ADR |
| Colapso de migas en movil | `useMedia(BP.mobile)` (useMedia.ts:3-4, movil ≤ 720 px, calibrado en DEMO-NOTES.md). En movil se muestran el primer y el ultimo elemento y un boton «…» que abre la ruta completa con `openMenu`. | Ocultar la ruta (descartado: pierde la informacion que AC-023.2 pide conservar). | sin ADR |
| Seguimiento de secciones | NebulaAnchorNav usa `IntersectionObserver` sobre los ids de las secciones; en las pruebas se sustituye por un doble (el de happy-dom no calcula intersecciones). | Escuchar `scroll` con calculos de `getBoundingClientRect` (descartado: mas costoso y peor rendimiento, US-057). | sin ADR |
| Estado de PageHeader | Slot `status` mas prop `status` con `{ id, label? }`: `id` es un sub-estado del catalogo (32, HITO-001) resuelto con `resolveStatus` (HITO-002); tono, icono y texto salen de ahi (AC-053.2). | Colores propios del componente (descartado: AC-053.3 «la libreria no añade colores»). | ADR 0019 (propuesto, HITO-001) |

## Estados y tonos

Aplican solo a NebulaSteps y NebulaPageHeader. NebulaSteps: sub-estados `completado` (exito), `en-proceso` (informacion) y `fallido` (error) via `resolveStatus`; «pendiente» no es un estado de negocio y se muestra neutro sin tono (supuesto — verificar). Cada uno se distingue por icono y texto ademas del color (AC-053.3, req.md:1259). Fuente de cuatro tonos: biblia US-053 (req.md:1258) y `biblia/notas.md`; el ADR 0006 (cinco tonos) esta superado por el ADR 0019 de HITO-001.

## Requisitos comunes por componente (US-051 a US-057, US-060, US-070)

Leyenda: «si» = aplica y tiene paso; «no: motivo» = no aplica. Los pasos citados estan en plan.md.

| Componente | US-051 densidad y 24 px | US-052 textos | US-053 cifras/estados | US-054 catalogo y matriz | US-055 a11y | US-057 peso | US-060 iconos | US-070 formato regional |
|---|---|---|---|---|---|---|---|---|
| NebulaTabs | si (1.11) | si: etiqueta del tablist (1.12) | no: sin cifras ni estados de negocio | si (1.16) | si (1.14, 1.15) | si (1.17) | si: icono opcional por pestaña (1.13) | no: no formatea fechas, importes ni numeros |
| NebulaBreadcrumb | si (1.11) | si: «Ruta de navegacion», «Mostrar ruta completa» (1.12) | no: sin cifras ni estados | si (1.16) | si (1.14, 1.15) | si (1.17) | si: separador y «…» (1.13) | no: idem |
| NebulaSteps | si (1.11) | si: «Paso n de m», etiquetas de estado (1.12) | si: numero de paso tabular y tres estados con tono, icono y texto (1.13) | si (1.16) | si (1.14, 1.15) | si (1.17) | si: check y error (1.13) | no: el numero de paso es un entero sin variante por pais |
| NebulaAccordion | si (1.11) | no: sin textos propios, los titulos los aporta el consumidor (AC-052.2) | no: sin cifras ni estados | si (1.16) | si (1.14, 1.15) | si (1.17) | si: chevron (1.13) | no: idem |
| NebulaDropdown | si: disparador (2.8) | si: etiqueta del menu (2.9) | no: sin cifras ni estados | si (2.13) | si (2.11, 2.12) | si (2.14) | si: chevron e iconos de items (2.10) | no: no formatea fechas, importes ni numeros |
| NebulaSplitButton | si (2.8) | si: etiqueta del segmento de menu (2.9) | no: idem | si (2.13) | si (2.11, 2.12) | si (2.14) | si: chevron (2.10) | no |
| NebulaLink | si: objetivo de 24 px, excepcion de espaciado en texto corrido (2.8) | si: texto «(abre en una pestaña nueva)» (2.9) | no | si (2.13) | si (2.11, 2.12) | si (2.14) | si: icono externo (2.10) | no |
| NebulaPageHeader | si (3.6) | si: etiquetas de region y de acciones (3.7) | si: estado con tono, icono y texto (3.8) | si (3.12) | si (3.10, 3.11) | si (3.13) | si: icono de estado (3.8) | no: no formatea fechas ni importes; los aporta el consumidor |
| NebulaAnchorNav | si (3.6) | si: «En esta pagina» (3.7) | no: sin cifras ni estados | si (3.12) | si (3.10, 3.11) | si (3.13) | no: solo texto, sin iconos | no |

La densidad de la lista del menu (items de GlassMenu) la pagan los existentes en HITO-019 (AC-056.3 y requisito nuevo afectan a los 26 existentes, entendimiento.md:143); aqui solo se verifica el disparador y que cada item mida al menos 24 px de alto (paso 2.8).

## Lineamientos comunes

- Estilos solo con variables CSS de `@nebulafrw/tokens` (sin colores, radios ni sombras quemados); DESIGN.md es la fuente de verdad visual y no se modifica (CLAUDE.md). Movimiento: DESIGN.md:226 (elastico, organico), 8.2 (100-150 ms para transiciones de interfaz) y 8.3 «Cambio de pestaña: transformacion organica/liquida» (DESIGN.md:238). Tokens de movimiento existentes: `--dur`, `--dur-fast`, `--ease-out`, `--ease-spring` (packages/tokens/css/motion.css:14-26).
- Con movimiento reducido el indicador liquido y la apertura elastica pasan a cambio inmediato (AC-055.3, req.md:1303).
- Sin comentarios en el codigo (regla `.claude/rules/comentarios.md`).
- 24 px tactil: fuente biblia US-051 AC-051.2 (requerimientos.md:1198-1215; AC-051.4 dice que 44 px no se exige) y `biblia/notas.md`. El ADR 0004 se cita SOLO para el mecanismo `--density`; su valor de 44 px esta superado, lo reemplaza el ADR 0019 de HITO-001.
- Validacion: cada componente se registra en `docs/catalog/registro-validacion/<componente>.md` contra `docs/catalog/checklist-validacion-componentes.md` (supuesto — verificar: HITO-001 cerrado y checklist aprobado (AC-066.2); si no, detener).

## Pruebas

- Componentes: `packages/ui/tests/<Componente>.test.ts`, happy-dom + @vue/test-utils, todo el componente. Layout, alturas, foco visible y reglas CSS van en `packages/ui/e2e/<Nombre>.{visual,a11y,browsers,density}.spec.ts`. Contratos heredados K1 a K6 en plan.md.
- Gherkin: `tests/features/hito-010-us-023.feature`, `hito-010-us-028.feature`, `hito-010-us-029.feature`, con steps en `tests/steps/hito-010-us-0NN.steps.ts` (cucumber.js:1 toma `tests/features/**/*.feature` y `tests/steps/**/*.ts`).
- Verificacion funcional en navegador: Playwright via Histoire (HITO-003); la etapa e2e de `pipeline.json` esta deshabilitada.

## Prueba simultanea

Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` recorre los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.

Casos que se esperan serializados: las pruebas de NebulaDropdown y NebulaSplitButton que abren el menu, porque comparten el singleton `menu` de `stores/menu.ts:6` (estado compartido a nivel de modulo); y las de NebulaAnchorNav que montan un `IntersectionObserver` global de prueba.

## Preguntas abiertas para el usuario

1. (supuesto — verificar) ¿El menu desplegable debe seguir al boton cuando la pagina hace scroll, o basta con cerrarse? El plan asume cerrarse (la biblia solo dice «anclado»).
2. (supuesto — verificar) ¿«Pendiente» en NebulaSteps es un estado neutro sin tono, o debe mapearse a uno de los cuatro tonos?
3. (supuesto — verificar) Nombres de props y eventos de los nueve componentes: la biblia no los fija; el plan propone `v-model` (`modelValue`, Tabs), `items` (Breadcrumb, Dropdown, AnchorNav), `current` y `navigate` (Breadcrumb), `steps` y `current` (Steps), `v-model` de ids abiertos (Accordion), slot `actions`, `status {id,label?}` y `headingLevel` (PageHeader). Recomendacion: aceptarlos.
4. (supuesto — verificar) ¿NebulaAccordion admite varias secciones abiertas a la vez (`multiple`) o solo una? El plan asume una sola por defecto y `multiple` opcional.
5. (supuesto — verificar) Punto de colapso de migas: se usa el movil ≤ 720 px de `BP.mobile`; ¿es el correcto para el generador?
6. (supuesto — verificar) ¿NebulaLink debe integrarse con vue-router (`RouterLink`) o solo renderiza `<a href>`? El plan asume solo `<a>` con slot de reemplazo para que el generador inyecte su router.
7. (supuesto — verificar) Objetivo de peso por punto de entrada de cada componente: se asume la base de AC-057.2 (60 kB JS y 10 kB CSS gzip).
8. (supuesto — verificar) ¿Las migas de NebulaTopbar (US-025, HITO-009) deben pasar a usar NebulaBreadcrumb? HITO-009 crea `crumbs: string[]` propias; recomendacion: coexistir y evaluar la migracion en HITO-011.
9. (supuesto — verificar) Sub-estados de NebulaSteps: se recomienda `completado`, `en-proceso` y `fallido`.
10. (supuesto — verificar) Un PageHeader dentro de la carcasa de HITO-009 duplicaria el `h1` del Topbar; se recomienda `headingLevel: 2` en ese caso.
