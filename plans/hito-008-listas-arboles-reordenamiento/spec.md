# Spec — HITO-008 Listas, árboles y reordenamiento

> QUE y POR QUE. Sin codigo ni el «como». Origen: biblia del proyecto `sistema-diseno-nebula` (FEAT-003, US-019 a US-022); agrupamiento propuesto por el planner y confirmado por el usuario.

## Problema

El generador de interfaces del ERP necesita mostrar registros y detalles como listas, navegar jerarquias (plan de cuentas), elegir un nodo de un arbol, asignar elementos entre dos listas, dar un mensaje claro a las listas vacias y reordenar elementos con alternativa de teclado. Hoy `packages/ui` no tiene ninguno de los 8 componentes (`packages/ui/src/index.ts` exporta solo N*, GlassMenu, FloatingBar, ToastHost y TooltipHost).

## Dependencias de hitos previos

Detener el hito si alguna de estas precondiciones no se comprueba:

- HITO-001 cerrado: existen `docs/catalog/checklist-validacion-componentes.md` y `docs/catalog/catalogo-subestados.md`, y el checklist esta aprobado por Gestion de proyecto (AC-066.2). Comprobar con `ls docs/catalog/`.
- HITO-002 cerrado: existen el diccionario inyectable de textos (US-052), el mecanismo de densidad comodo/compacto con objetivo tactil de 24 px (US-051), los tres formatos regionales (US-070) la iconografia sobre `@lucide/vue` (US-060), la tabla de estados (`resolveStatus`) y el cargador de `.vue` para cucumber (paso 1.0).
- HITO-006 cerrado: existe `NebulaFormField` (NebulaTreeSelect lo compone). Comprobar con `grep -n "NebulaFormField" packages/ui/src/index.ts`.
- HITO-003 cerrado: happy-dom y `@vue/test-utils` instalados en `packages/ui`, Histoire 1.0.0-beta.2, `@playwright/test`, `@axe-core/playwright`, Stryker apuntando tambien a `src/components/**`, concurrencia configurada. Comprobar con `grep -n "happy-dom" packages/ui/vitest.config.ts` (hoy `vitest.config.ts:9` usa jsdom, por lo que esto es lo que HITO-003 debe haber cambiado).

## Comportamiento esperado

- **US-019 — Listas y lista de descripción** (FEAT-003): NebulaList, NebulaListItem y NebulaDescriptionList, para mostrar registros y detalles como listas.
- **US-020 — Árbol expandible** (FEAT-003): NebulaTree, un árbol expandible, para navegar jerarquías como un plan de cuentas.
- **US-021 — Selección en árbol y transferencia** (FEAT-003): NebulaTreeSelect y NebulaTransfer, para elegir un nodo de un árbol y asignar elementos entre dos listas.
- **US-022 — Estado vacío y lista reordenable** (FEAT-003): NebulaEmptyState y NebulaSortableList, para dar un mensaje claro a las listas vacías y permitir reordenar elementos.

## Criterios de aceptacion

- [ ] AC-019.1 (US-019): NebulaList muestra filas con selección, divisores discretos y estados.
- [ ] AC-019.2 (US-019): NebulaListItem muestra una fila con avatar, título, subtítulo, meta y acciones.
- [ ] AC-019.3 (US-019): NebulaDescriptionList muestra pares de etiqueta y valor en una a tres columnas.
- [ ] AC-019.4 (US-019): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.
- [ ] AC-020.1 (US-020): NebulaTree muestra un árbol expandible con selección, carga diferida y manejo por teclado, por ejemplo para un plan de cuentas.
- [ ] AC-020.2 (US-020): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.
- [ ] AC-021.1 (US-021): NebulaTreeSelect es un campo que abre un árbol para elegir un nodo.
- [ ] AC-021.2 (US-021): NebulaTransfer muestra dos listas y permite mover elementos entre «disponibles» y «asignados».
- [ ] AC-021.4 (US-021, decision del responsable 2026-12-13): NebulaTransfer permite reordenar la lista de asignados con arrastre y con teclado, y anuncia la nueva posicion.
- [ ] AC-021.3 (US-021): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.
- [ ] AC-022.1 (US-022): NebulaEmptyState muestra una ilustración SVG animada, un mensaje y una acción para las listas vacías.
- [ ] AC-022.2 (US-022): NebulaSortableList permite reordenar elementos con arrastre y ofrece una alternativa por teclado.
- [ ] AC-022.3 (US-022): En móvil, lo que no cabe en NebulaSortableList se muestra a pantalla completa o, en contenedores pequeños, en una ventana emergente.
- [ ] AC-022.4 (US-022): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

### Requisitos comunes que los AC de «cumple US-051 a US-057» exigen (derivados de la biblia, requerimientos.md:1198-1356)

- US-051: modo comodo (predeterminado) y compacto; objetivo tactil >= 24x24 px CSS (AC-051.2); los 44 px no se exigen (AC-051.4).
- US-052: textos propios desde el diccionario inyectable, es por defecto e ingles incluido (AC-052.1).
- US-053: cifras con numeros tabulares a la derecha (AC-053.1); todo estado de negocio en uno de cuatro tonos con sub-estado, icono y texto (AC-053.2, AC-053.3).
- US-054: documentado en Histoire con cada estado en claro y oscuro (AC-054.1) y capturas Playwright (AC-054.2) con la matriz claro/oscuro x comodo/compacto x movimiento reducido (AC-054.3).
- US-055: contraste 4.5:1 texto y 3:1 controles/iconos, foco visible, teclado completo, etiqueta accesible en controles de solo icono, movimiento reducido (AC-055.2, AC-055.3).
- US-056: cobertura 80 % y mutacion 60 % sobre el codigo nuevo.
- US-057: peso por punto de entrada <= 60 kB JS y 10 kB CSS gzip (ampliable a 100/15) (AC-057.1 a AC-057.3).

## Criterio de pruebas del hito

- [ ] Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.

## Fuera de alcance

Escritura de derecha a izquierda (RTL), motor del generador, backend, autenticacion y logica de negocio (epic EPIC-001). Cualquier US de otro hito. Renombrado de componentes existentes (HITO-019) y migracion de NObjectPicker, NField, NModal a su version Nebula. Contenido de dominio (el plan de cuentas es un ejemplo; la libreria no conoce cuentas).

## Dependencias internas entre increments

- US-021 depende de US-020: NebulaTreeSelect compone NebulaTree (requerimientos.md:554).
- NebulaTransfer compone NebulaList y NebulaListItem de US-019 (decision del design.md; supuesto — verificar).
- NebulaSortableList compone NebulaListItem de US-019 y NebulaEmptyState de US-022 (mismo increment 4, orden de pasos 4.1 antes de 4.2).
- Orden fijo: US-019, US-020, US-021, US-022, QA Increment.
