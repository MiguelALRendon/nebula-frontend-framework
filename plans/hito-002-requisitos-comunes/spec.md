# Spec — HITO-002 Requisitos visuales y regionales comunes

> QUE y POR QUE. Sin codigo ni el «como». Origen: biblia del proyecto `sistema-diseno-nebula`; propuesta del planner para el agrupamiento.

## Problema

Todo componente nuevo (HITO-004 en adelante) hereda cinco capacidades transversales que hoy no existen o estan fijas en el codigo: densidad comoda/compacta con objetivo tactil de 24 px (US-051), textos desde un diccionario inyectable (US-052), cifras tabulares y estados de negocio sobre cuatro tonos con sub-estado (US-053), iconografia Lucide con AnimateIcons opcional (US-060) y los formatos regionales Mexico/EE. UU./Canada (US-070). Estado actual verificado: `packages/tokens/css/tokens.css:42-45` fija `--h-control: 44px` y `--tap: 44px` sin modo compacto; `packages/ui/src/components/NDatePicker.vue:21-22` y `apps/demo/src/utils/format.ts:4-7` fijan `'es-MX'`; `packages/ui/src/components/NDatePicker.vue:60,67,69,71,74,80` y `NObjectPicker.vue:31,32,34,40,48,50,52` fijan textos en espanol; `packages/ui/src/icons/index.ts:32-33` ya expone `icons` y `registerIcons`; `packages/ui/package.json:34` depende de `lucide-vue-next` (obsoleto en npm, decision del usuario en `biblia/notas.md:8`).

## Dependencias de hitos previos

- HITO-001 (US-067, catalogo de sub-estados): precondicion comprobable para US-053 — existe `docs/catalog/catalogo-subestados.md` (AC-067.1 a AC-067.3); si el archivo no existe, US-053 se detiene. Si existe sin la aprobacion humana, US-053 se implementa contra el catalogo propuesto y AC-053.2 se reporta como pendiente de puerta humana, sin marcarse cumplido (supuesto — verificar, pregunta abierta 8 de design.md). Lo mismo aplica al checklist (AC-066.2).
- ADR 0019 (HITO-001) fija cuatro tonos y 24 px y reemplaza ADR 0006 y lo de 44 px en ADR 0004/0010. Precondicion: ADR 0019 redactado (status proposed como minimo).
- US-051, US-052, US-060 y US-070 no dependen de otras historias (biblia `requerimientos.md:1207,1231,1411,1626`; US-053 depende de US-067, `requerimientos.md:1253`).
- HITO-003 (infraestructura de pruebas) es POSTERIOR a este hito: este hito prueba con lo que hay hoy (`packages/ui/vitest.config.ts:9` usa `jsdom`; happy-dom no esta instalado). Las pruebas se escriben sin depender del entorno para que HITO-003 las migre a happy-dom sin cambios (supuesto — verificar).

## Comportamiento esperado

- **US-051 — Densidad comoda y compacta, y objetivo tactil minimo** (FEAT-012): la densidad se declara una vez por aplicacion o contenedor y todos los controles, espaciados y filas de tabla la siguen; todo objetivo tactil mide al menos 24x24 px CSS.
- **US-052 — Textos traducibles** (FEAT-013): los textos propios de la libreria salen de un diccionario inyectable (espanol por defecto, ingles incluido); los textos de dominio los aporta el generador.
- **US-053 — Cifras tabulares y estados sobre cuatro tonos** (FEAT-012): existe una clase/token para cifras tabulares alineadas a la derecha y una resolucion sub-estado a tono+icono+texto con solo cuatro tonos.
- **US-060 — Iconografia** (FEAT-012): Lucide (`@lucide/vue`) es el registro base; `registerIcons()` es el unico punto de extension para AnimateIcons.
- **US-070 — Formatos regionales** (FEAT-013): tres formatos base (Mexico por defecto, Estados Unidos, Canada) y una via para anadir otro pais desde un archivo de configuracion.

## Criterios de aceptacion

- [ ] AC-051.1 (US-051): El modo comodo es el predeterminado y el modo compacto reduce las alturas de los controles, los espaciados y las filas de tabla.
- [ ] AC-051.2 (US-051): Cada objetivo tactil mide al menos 24x24 px CSS, salvo la excepcion por espaciado de WCAG 2.2, criterio 2.5.8, nivel AA.
- [ ] AC-051.3 (US-051): Los componentes funcionan en las dos ultimas versiones de Chrome, Edge, Firefox y Safari.
- [ ] AC-051.4 (US-051): Los 44 px no son un requisito de aceptacion.
- [ ] AC-052.1 (US-052): Los textos propios salen de un diccionario inyectable, con espanol por defecto e ingles incluido.
- [ ] AC-052.2 (US-052): Los textos del dominio los aporta el generador de interfaces, no la libreria.
- [ ] AC-053.1 (US-053): Los importes, las cantidades y los porcentajes de los componentes nuevos usan numeros tabulares alineados a la derecha.
- [ ] AC-053.2 (US-053): Todo estado de negocio se asigna a uno de los cuatro tonos, exito, informacion, advertencia o error, mediante un sub-estado; por ejemplo, borrador es informacion y cancelado es error.
- [ ] AC-053.3 (US-053): Cada estado se distingue por icono y texto ademas del color, y la libreria no anade colores.
- [ ] AC-060.1 (US-060): Los componentes usan Lucide como registro base de iconos.
- [ ] AC-060.2 (US-060): AnimateIcons se integra de forma opcional mediante el registro de iconos (registerIcons()) donde aporta animacion.
- [ ] AC-060.3 (US-060): Sin AnimateIcons registrado, los iconos siguen funcionando con Lucide.
- [ ] AC-070.1 (US-070): Los tres formatos regionales base son Mexico, Estados Unidos y Canada, y se aplican a los componentes que tienen una diferencia por pais.
- [ ] AC-070.2 (US-070): Mexico es el formato regional por defecto.
- [ ] AC-070.3 (US-070): Quien use la libreria puede anadir el formato de otro pais desde un archivo de configuracion, indicado con una propiedad del componente o precargado con un comando.

Fuente de los AC: `bossdream_projects/sistema-diseno-nebula/biblia/requerimientos.md:1211-1214, 1235-1236, 1257-1259, 1415-1417, 1630-1632`. Alcance real de este hito respecto de los AC que hablan de "componentes": no hay componentes nuevos; el hito entrega tokens, servicios y utilidades y los pilota en `NebulaProvider`, `NDatePicker`, `NObjectPicker` e `NIcon` (existentes). La adopcion en los 26 existentes es US-048 (HITO-019) y en los nuevos es la AC de cada US de componente.

## Criterio de pruebas del hito

- [ ] Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.
- [ ] Cobertura 80 % y mutacion 60 % sobre todo el codigo nuevo o modificado (sin exencion de presentacion/UI; `bossdream.json > testing`, ADR 0012).
- [ ] Cierre: commit en `feature/sistema-diseno-nebula` sin push que incluye `plans/` y `bossdream_projects/`, y `.claude/.active-plan` apuntando a `hito-003-calidad-verificable` (`biblia/notas.md`).

## Fuera de alcance

Escritura de derecha a izquierda (RTL), motor del generador, backend, autenticacion y logica de negocio (epic EPIC-001). Migracion de los 26 componentes existentes a densidad, cifras, estados y textos (US-048, HITO-019) salvo los pilotos nombrados arriba. Instalacion de happy-dom, Histoire, Playwright y umbrales (HITO-003). Cualquier US de otro hito.
