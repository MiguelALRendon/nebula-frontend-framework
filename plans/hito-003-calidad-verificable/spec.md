# Spec — HITO-003 Calidad verificable

> QUE y POR QUE. Sin codigo ni el «como». Origen: biblia del proyecto `sistema-diseno-nebula`; propuesta del planner para el agrupamiento.

## Problema

Monta la infraestructura que permite dar por terminado un componente: catálogo con regresión visual (US-054), auditoría de accesibilidad automática y manual (US-055), umbrales de cobertura y mutación (US-056) y presupuesto de rendimiento por punto de entrada (US-057).

## Comportamiento esperado

- **US-054 — Catálogo y regresión visual** (FEAT-014): que cada componente se documente en el catálogo Histoire y tenga pruebas de capturas con Playwright, para detectar cualquier cambio visual que no se haya aprobado.
- **US-055 — Auditoría de accesibilidad** (FEAT-014): ejecutar la auditoría automática y la revisión manual con lector de pantalla antes de cada versión, para que cada versión publicada cumpla WCAG 2.2 AA.
- **US-056 — Umbrales de cobertura y mutación** (FEAT-014): que el código nuevo o modificado alcance 80 % de cobertura y 60 % de mutación, para que lo que se publica esté protegido por pruebas.
- **US-057 — Presupuesto de rendimiento** (FEAT-014): un presupuesto de peso y fluidez por punto de entrada, con 60 fps como referencia, para que importar un componente no engorde la aplicación que lo usa.

## Criterios de aceptacion

- [ ] AC-054.1 (US-054): Cada componente se documenta en Histoire, con cada estado en claro y oscuro.
- [ ] AC-054.2 (US-054): Cada componente tiene pruebas de capturas con Playwright; un cambio visual sin aprobación hace fallar el pipeline.
- [ ] AC-054.3 (US-054): La matriz completa de capturas, en claro y oscuro, cómodo y compacto y con movimiento reducido, se exige en cada componente del inventario.
- [ ] AC-055.1 (US-055): Antes de cada versión, «El desarrollador» ejecuta la auditoría automática de accesibilidad y la revisión manual con lector de pantalla.
- [ ] AC-055.2 (US-055): El texto tiene un contraste de al menos 4.5:1 y los controles y los iconos de al menos 3:1; por debajo de esos valores el componente no se acepta.
- [ ] AC-055.3 (US-055): Cada componente muestra foco visible, se maneja por completo con teclado, da una etiqueta accesible a los controles de solo icono y respeta el movimiento reducido.
- [ ] AC-055.4 (US-055): Ante un conflicto entre un efecto visual y la legibilidad prevalece la legibilidad.
- [ ] AC-055.5 (US-055): La auditoría WCAG 2.2 AA pasada es una de las cuatro condiciones de cierre de la épica.
- [ ] AC-056.1 (US-056): El código nuevo o modificado con 80 % de cobertura y 60 % de mutación cumple el umbral; con menos, no cumple.
- [ ] AC-056.2 (US-056): El código antiguo con línea base baja, aproximadamente 13 % de cobertura y 17 % de mutación según lo declarado por Gestión de proyecto, no queda bloqueado por el umbral hasta que la línea base lo permita.
- [ ] AC-056.3 (US-056): Los 26 componentes existentes alcanzan 80 % de cobertura y 60 % de mutación como condición de cierre de la épica.
- [ ] AC-057.1 (US-057): El presupuesto de peso se mide por punto de entrada, es decir, por la importación de un componente suelto.
- [ ] AC-057.2 (US-057): Un punto de entrada con JS de hasta 60 kB y CSS de hasta 10 kB gzip cumple la base del presupuesto.
- [ ] AC-057.3 (US-057): El presupuesto puede ampliarse hasta 100 kB de JS y 15 kB de CSS gzip por punto de entrada.
- [ ] AC-057.4 (US-057): Las bibliotecas pesadas se cargan de forma diferida: importar solo NebulaButton no arrastra el editor enriquecido.

## Criterio de pruebas del hito

- [ ] Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.

## Fuera de alcance

Escritura de derecha a izquierda (RTL), motor del generador, backend, autenticacion y logica de negocio (epic EPIC-001). Cualquier US de otro hito.

## Dependencias

- US-054: US-066 (el checklist obligatorio).
- US-055: Ninguna de otras historias; la usan las historias de componentes.
- US-056: Ninguna de otras historias; la usan las historias de componentes.
- US-057: Ninguna de otras historias; la usan las historias de componentes.
