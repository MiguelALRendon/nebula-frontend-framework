# Design — HITO-002 Requisitos visuales y regionales comunes

> Diseno del hito. Modulo: nuevo `requisitos-comunes`. Cubre FEAT-012, FEAT-013.

## Contexto

Implementa lo que todo componente hereda: modo cómodo/compacto y objetivo táctil de 24 px (US-051), diccionario inyectable de textos (US-052), cifras tabulares y estados sobre cuatro tonos con sub-estados (US-053), iconografía Lucide con AnimateIcons opcional (US-060) y los tres formatos regionales México/EE. UU./Canadá (US-070).

## Riesgos y supuestos

Cambiar tokens y servicios compartidos toca a los 26 componentes existentes y a la demo. Los sub-estados de US-053 salen del catálogo aprobado de HITO-001: sin aprobación, US-053 se implementa con el catálogo en estado propuesto y se marca como supuesto.

## Decisiones (opcion elegida vs descartadas)

| Decision | Elegida | Descartadas + por que | ADR |
|---|---|---|---|
| Alcance del diccionario de textos | Servicio inyectable con provide/inject y un diccionario por defecto en español de México (ADR 0008) | Biblioteca vue-i18n (descartada: dependencia pesada sin necesidad declarada, ADR 0014); textos fijos (descartado: es el problema que el hito resuelve) | ADR 0008 |
| Dónde se declara la densidad | Atributo de datos en el contenedor y variables CSS en @nebula/tokens (ADR 0004) | Prop por componente (descartada: duplica la configuración en 138 componentes) | ADR 0004 |
| Dependencia de iconos | @lucide/vue 1.86.0 (ISC); AnimateIcons solo como punto de extension registerIcons | lucide-vue-next (descartada: obsoleta en npm, 2026-12-02); integracion oficial de AnimateIcons (descartada: sin licencia declarada ni documentacion Vue) | ADR nuevo que reemplaza lo de ADR 0003 y 0007 |

## Lineamientos comunes

- Estilos solo con variables CSS de `@nebula/tokens`; DESIGN.md es la fuente de verdad visual y no se modifica (CLAUDE.md).
- Cada componente cumple los requisitos comunes US-051 a US-057 y el checklist US-066.
- Estados de negocio sobre cuatro tonos con sub-estado, icono y texto (biblia; ver contradiccion con ADR 0006 en el plan de HITO-001).
- Sin comentarios en el codigo (regla .claude/rules/comentarios.md).

## Prueba simultanea

Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.
