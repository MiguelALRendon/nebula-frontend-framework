# Spec — HITO-019 Actualización de los 26 existentes

> QUE y POR QUE. Sin codigo ni el «como». Origen: biblia del proyecto `sistema-diseno-nebula`; propuesta del planner para el agrupamiento.

## Problema

Lleva los 22 componentes y las 4 gráficas existentes a la definición de terminado completa: densidad, cifras tabulares, sub-estados, textos traducibles, pruebas al 80 %/60 % y documentación en el catálogo.

## Comportamiento esperado

- **US-048 — Densidad, cifras y estados en los 26 existentes** (FEAT-010): que los 26 componentes existentes funcionen en densidad cómoda y compacta, usen cifras tabulares y asignen estados a los cuatro tonos, para que los componentes actuales cumplan los mismos requisitos que los nuevos.
- **US-049 — Textos, pruebas y documentación de los 26 existentes** (FEAT-010): que los 26 componentes existentes pasen sus textos fijos al diccionario, alcancen el umbral de pruebas y queden documentados en el catálogo, para que los componentes actuales alcancen la definición de terminado completa.

## Criterios de aceptacion

- [ ] AC-048.1 (US-048): NebulaAreaChart, NebulaBarChart, NebulaDonutChart, NebulaSparkline y los 22 componentes existentes funcionan en modo cómodo y en modo compacto.
- [ ] AC-048.2 (US-048): Los 26 componentes existentes muestran las cifras con números tabulares alineados a la derecha.
- [ ] AC-048.3 (US-048): Los 26 componentes existentes asignan los estados como sub-estados a los cuatro tonos, con icono y texto.
- [ ] AC-049.1 (US-049): Los textos fijos de los 26 componentes existentes salen del diccionario inyectable.
- [ ] AC-049.2 (US-049): Los 26 componentes existentes alcanzan 80 % de cobertura y 60 % de mutación.
- [ ] AC-049.3 (US-049): Los 26 componentes existentes están documentados en el catálogo con la matriz completa de capturas.

## Criterio de pruebas del hito

- [ ] Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.

## Fuera de alcance

Escritura de derecha a izquierda (RTL), motor del generador, backend, autenticacion y logica de negocio (epic EPIC-001). Cualquier US de otro hito.

## Dependencias

- US-048: US-051 (la densidad y el objetivo táctil); US-053 (las cifras y los estados); US-066 (el checklist obligatorio).
- US-049: US-052 (el diccionario inyectable); US-054 (el catálogo y las capturas); US-056 (los umbrales de pruebas).
