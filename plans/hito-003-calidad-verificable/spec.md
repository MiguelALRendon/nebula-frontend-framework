# Spec — HITO-003 Calidad verificable

> QUE y POR QUE. Sin codigo ni el «como». Origen: biblia del proyecto `sistema-diseno-nebula`; propuesta del planner para el agrupamiento.

## Problema

Los 26 componentes existentes y los 112 nuevos no tienen hoy ningun mecanismo automatico que diga «este componente esta terminado»: la cobertura ronda 13 % y la mutacion 17 % (ADR 0012), no hay catalogo ni capturas (entendimiento.md:142), no hay auditoria de accesibilidad automatizada ni medicion de peso por punto de entrada. Este hito monta esa infraestructura. No crea componentes ni documenta los 26 existentes: eso lo hace cada hito de componentes y HITO-019.

## Alcance real de este hito

- Infraestructura: entorno de pruebas (happy-dom), umbrales sobre codigo cambiado, Histoire, Playwright (capturas y auditoria), medicion de peso, workflow de CI para capturas.
- Componente piloto para demostrar que la infraestructura funciona de punta a punta: `NButton` (nombre actual en `packages/ui/src/index.ts`, se renombra en HITO-019). Historia, matriz de capturas, auditoria, prueba unitaria y medicion de peso se hacen solo sobre el piloto.
- Habilita, sin cumplir aqui: AC-056.3 (los 26 existentes a 80 %/60 %) se cumple en HITO-019; AC-055.5 (auditoria WCAG pasada como condicion de cierre de la epica) se cumple al cierre de la epica. En este hito solo se verifica que el mecanismo existe y falla cuando debe.
- Las historias y capturas de los demas componentes las crea el hito de cada componente, usando lo que se instala aqui.

## Comportamiento esperado

- **US-056 — Umbrales de cobertura y mutacion** (FEAT-014): el codigo nuevo o modificado alcanza 80 % de cobertura y 60 % de mutacion, con pruebas de componentes en happy-dom, sin exencion de presentacion.
- **US-054 — Catalogo y regresion visual** (FEAT-014): cada componente se documenta en Histoire y tiene pruebas de capturas con Playwright; un cambio visual sin aprobacion hace fallar el pipeline.
- **US-055 — Auditoria de accesibilidad** (FEAT-014): auditoria automatica por componente (contraste, foco, teclado, etiquetas) y revision manual con lector de pantalla antes de cada version.
- **US-057 — Presupuesto de rendimiento** (FEAT-014): peso gzip por punto de entrada con base 60 kB JS / 10 kB CSS y tope 100 kB / 15 kB, con 60 fps como referencia, y carga diferida de bibliotecas pesadas.

## Dependencias de hitos previos

- HITO-001 cerrado: checklist en `docs/catalog/checklist-validacion-componentes.md` aprobado (US-066, AC-066.2). Detener si no esta cerrado. US-054 depende de US-066 (requerimientos.md:1276).
- De HITO-001 se usan tambien el cargador `tsx` de cucumber y la exclusion de `coverage/` en `theme-check` (su paso 1.0).
- Precondicion humana de la matriz webkit: librerias del sistema instaladas con `sudo` (plan 2.5).
- HITO-002 no es precondicion tecnica de este hito (US-055, US-056 y US-057 no declaran dependencias: requerimientos.md:1297, 1320 y 1343); `NButton` importa `NIcon` (packages/ui/src/components/NButton.vue:3), asi que la migracion a `@lucide/vue` de HITO-002 toca al piloto: si HITO-002 ya cerro, las historias y capturas se generan despues de esa migracion (supuesto — verificar el orden de ejecucion real).
- El Increment 2 si necesita el atributo `data-density` de HITO-002 (AC-054.3: sin el, las capturas compactas son identicas a las comodas); detener si no existe.
- HITO-002 difiere a este hito la verificacion de AC-051.3 en la matriz de navegadores (plan de HITO-002, paso 1.7): se cubre sobre el piloto (plan 2.13).
- Sin remoto de GitHub hasta HITO-020: la corrida de los workflows y las referencias de CI quedan diferidas (design.md, pregunta abierta 7).
- Este hito entrega la infraestructura de pruebas que todo hito posterior declara como dependencia: «HITO-001, HITO-002, HITO-003 — detener si no estan cerrados».

## Dependencias internas entre increments

Orden obligatorio: Increment 1 (US-056, entorno happy-dom y umbrales) antes de todo, porque los demas increments exigen pruebas en happy-dom; Increment 2 (US-054) antes del 3 (US-055) porque la auditoria se ejecuta sobre las historias y paginas de Histoire; Increment 4 (US-057) independiente de 2 y 3; Increment 5 es el QA final.

## Criterios de aceptacion

- [ ] AC-056.1 (US-056): El codigo nuevo o modificado con 80 % de cobertura y 60 % de mutacion cumple el umbral; con menos, no cumple (ejemplo biblia: 75 % de cobertura no cumple, requerimientos.md:1328).
- [ ] AC-056.2 (US-056): El codigo antiguo con linea base baja (≈13 % cobertura, ≈17 % mutacion) no queda bloqueado por el umbral hasta que la linea base lo permita.
- [ ] AC-056.3 (US-056): Los 26 componentes existentes alcanzan 80 % y 60 % como condicion de cierre de la epica. Habilitado aqui; cumplido en HITO-019.
- [ ] AC-054.1 (US-054): Cada componente se documenta en Histoire, con cada estado en claro y oscuro. Aqui: infraestructura y piloto NButton.
- [ ] AC-054.2 (US-054): Cada componente tiene pruebas de capturas con Playwright; un cambio visual sin aprobacion hace fallar el pipeline.
- [ ] AC-054.3 (US-054): La matriz completa (claro/oscuro × comodo/compacto × movimiento reducido) se exige en cada componente del inventario. Aqui: generador de la matriz y piloto.
- [ ] AC-055.1 (US-055): Antes de cada version, «El desarrollador» ejecuta la auditoria automatica y la revision manual con lector de pantalla.
- [ ] AC-055.2 (US-055): Texto con contraste >= 4.5:1; controles e iconos >= 3:1; por debajo, el componente no se acepta.
- [ ] AC-055.3 (US-055): Foco visible, manejo completo con teclado, etiqueta accesible en controles de solo icono, movimiento reducido respetado.
- [ ] AC-055.4 (US-055): Ante conflicto entre efecto visual y legibilidad prevalece la legibilidad.
- [ ] AC-055.5 (US-055): La auditoria WCAG 2.2 AA pasada es una de las cuatro condiciones de cierre de la epica. Habilitado aqui; cumplido al cierre de la epica.
- [ ] AC-057.1 (US-057): El presupuesto se mide por punto de entrada (importacion de un componente suelto).
- [ ] AC-057.2 (US-057): JS <= 60 kB y CSS <= 10 kB gzip cumple la base.
- [ ] AC-057.3 (US-057): El presupuesto puede ampliarse hasta 100 kB JS y 15 kB CSS gzip por punto de entrada.
- [ ] AC-057.4 (US-057): Las bibliotecas pesadas se cargan de forma diferida: importar solo NButton no arrastra el editor enriquecido.

## Criterio de pruebas del hito

- [ ] Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.

## Fuera de alcance

Escritura de derecha a izquierda (RTL), motor del generador, backend, autenticacion y logica de negocio (EPIC-001). Historias y capturas de componentes distintos del piloto. Elevar los 26 existentes a 80 %/60 % (HITO-019). Cualquier US de otro hito.
