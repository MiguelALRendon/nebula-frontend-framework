# Spec — HITO-008 Listas, árboles y reordenamiento

> QUE y POR QUE. Sin codigo ni el «como». Origen: biblia del proyecto `sistema-diseno-nebula`; propuesta del planner para el agrupamiento.

## Problema

Listas y lista de descripción, árbol expandible, selección en árbol y transferencia, estado vacío y lista reordenable.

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
- [ ] AC-021.3 (US-021): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.
- [ ] AC-022.1 (US-022): NebulaEmptyState muestra una ilustración SVG animada, un mensaje y una acción para las listas vacías.
- [ ] AC-022.2 (US-022): NebulaSortableList permite reordenar elementos con arrastre y ofrece una alternativa por teclado.
- [ ] AC-022.3 (US-022): En móvil, lo que no cabe en NebulaSortableList se muestra a pantalla completa o, en contenedores pequeños, en una ventana emergente.
- [ ] AC-022.4 (US-022): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

## Criterio de pruebas del hito

- [ ] Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.

## Fuera de alcance

Escritura de derecha a izquierda (RTL), motor del generador, backend, autenticacion y logica de negocio (epic EPIC-001). Cualquier US de otro hito.

## Dependencias

- US-019: US-066 y los requisitos comunes de US-051 a US-057.
- US-020: US-066 y los requisitos comunes de US-051 a US-057.
- US-021: US-066 y los requisitos comunes de US-051 a US-057; US-020 (el árbol que abre NebulaTreeSelect).
- US-022: US-066 y los requisitos comunes de US-051 a US-057.
