# Spec — HITO-002 Requisitos visuales y regionales comunes

> QUE y POR QUE. Sin codigo ni el «como». Origen: biblia del proyecto `sistema-diseno-nebula`; propuesta del planner para el agrupamiento.

## Problema

Implementa lo que todo componente hereda: modo cómodo/compacto y objetivo táctil de 24 px (US-051), diccionario inyectable de textos (US-052), cifras tabulares y estados sobre cuatro tonos con sub-estados (US-053), iconografía Lucide con AnimateIcons opcional (US-060) y los tres formatos regionales México/EE. UU./Canadá (US-070).

## Comportamiento esperado

- **US-051 — Densidad cómoda y compacta, y objetivo táctil mínimo** (FEAT-012): que cada componente tenga modo cómodo y modo compacto y un objetivo táctil de al menos 24×24 px CSS, para que los componentes sirvan tanto a pantallas amplias como a pantallas densas y táctiles.
- **US-052 — Textos traducibles** (FEAT-013): que los textos propios de la librería salgan de un diccionario inyectable, para que ningún texto interno quede fijo en un idioma.
- **US-053 — Cifras tabulares y estados sobre cuatro tonos** (FEAT-012): que las cifras se muestren con números tabulares y que todo estado de negocio se asigne a uno de los cuatro tonos mediante un sub-estado, para que las cifras se lean alineadas y los estados no añadan colores nuevos.
- **US-060 — Iconografía** (FEAT-012): que los componentes usen Lucide como registro base de iconos e integren AnimateIcons de forma opcional, para que la librería funcione con o sin iconos animados.
- **US-070 — Formatos regionales** (FEAT-013): tres formatos regionales base, aplicables a los componentes con diferencias por país, para que fechas, números y máscaras se adapten al país de la aplicación.

## Criterios de aceptacion

- [ ] AC-051.1 (US-051): El modo cómodo es el predeterminado y el modo compacto reduce las alturas de los controles, los espaciados y las filas de tabla.
- [ ] AC-051.2 (US-051): Cada objetivo táctil mide al menos 24×24 px CSS, salvo la excepción por espaciado de WCAG 2.2, criterio 2.5.8, nivel AA.
- [ ] AC-051.3 (US-051): Los componentes funcionan en las dos últimas versiones de Chrome, Edge, Firefox y Safari.
- [ ] AC-051.4 (US-051): Los 44 px no son un requisito de aceptación.
- [ ] AC-052.1 (US-052): Los textos propios salen de un diccionario inyectable, con español por defecto e inglés incluido.
- [ ] AC-052.2 (US-052): Los textos del dominio los aporta el generador de interfaces, no la librería.
- [ ] AC-053.1 (US-053): Los importes, las cantidades y los porcentajes de los componentes nuevos usan números tabulares alineados a la derecha.
- [ ] AC-053.2 (US-053): Todo estado de negocio se asigna a uno de los cuatro tonos, éxito, información, advertencia o error, mediante un sub-estado; por ejemplo, borrador es información y cancelado es error.
- [ ] AC-053.3 (US-053): Cada estado se distingue por icono y texto además del color, y la librería no añade colores.
- [ ] AC-060.1 (US-060): Los componentes usan Lucide como registro base de iconos.
- [ ] AC-060.2 (US-060): AnimateIcons se integra de forma opcional mediante el registro de iconos (registerIcons()) donde aporta animación.
- [ ] AC-060.3 (US-060): Sin AnimateIcons registrado, los iconos siguen funcionando con Lucide.
- [ ] AC-070.1 (US-070): Los tres formatos regionales base son México, Estados Unidos y Canadá, y se aplican a los componentes que tienen una diferencia por país.
- [ ] AC-070.2 (US-070): México es el formato regional por defecto.
- [ ] AC-070.3 (US-070): Quien use la librería puede añadir el formato de otro país desde un archivo de configuración, indicado con una propiedad del componente o precargado con un comando.

## Criterio de pruebas del hito

- [ ] Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.

## Fuera de alcance

Escritura de derecha a izquierda (RTL), motor del generador, backend, autenticacion y logica de negocio (epic EPIC-001). Cualquier US de otro hito.

## Dependencias

- US-051: Ninguna de otras historias; la usan las historias de componentes.
- US-052: Ninguna de otras historias; la usan las historias de componentes.
- US-053: US-067 (el catálogo de sub-estados).
- US-060: Ninguna de otras historias; la usan las historias de componentes.
- US-070: Ninguna de otras historias; la usan las historias de componentes.
