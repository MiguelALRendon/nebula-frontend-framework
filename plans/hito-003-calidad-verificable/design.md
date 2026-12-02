# Design — HITO-003 Calidad verificable

> Diseno del hito. Modulo: nuevo `calidad-verificable`. Cubre FEAT-014.

## Contexto

Monta la infraestructura que permite dar por terminado un componente: catálogo con regresión visual (US-054), auditoría de accesibilidad automática y manual (US-055), umbrales de cobertura y mutación (US-056) y presupuesto de rendimiento por punto de entrada (US-057).

## Riesgos y supuestos

Con la línea base actual (≈13 % de cobertura y ≈17 % de mutación, ADR 0012) el umbral no bloquea el código antiguo. La auditoría manual (US-055) la ejecuta «El desarrollador»: es una puerta humana. El catálogo (Histoire) no está instalado en el repo: dependencia nueva que ADR 0013 ya aprobó.

## Decisiones (opcion elegida vs descartadas)

| Decision | Elegida | Descartadas + por que | ADR |
|---|---|---|---|
| Catálogo y regresión visual | Histoire más capturas con Playwright (ADR 0013) | Storybook (descartado en ADR 0013); solo la vista de la demo (descartado: no detecta cambios de sombra o radio) | ADR 0013 |
| Activación del break de Stryker | Se deja configurado y desactivado hasta que la línea base lo permita (ADR 0012) | Activarlo ya (descartado: bloquearía todo el avance con ≈17 %) | ADR 0012 |
| Catalogo y capturas | Histoire 1.0.0-beta.2 autorizada por el usuario; capturas con Playwright en navegador real y referencias generadas solo en CI | Contenedor fijo (descartado por el usuario); referencias locales (descartadas: dependen del sistema operativo) | ADR 0013 |
| Entorno de pruebas de componentes | happy-dom con @vue/test-utils | jsdom 31 (exige Node >=22.22.2; el repo usa 22.22.1); modo navegador de Vitest (Stryker no lo soporta) | ADR 0012 |
| Alcance de cobertura y mutacion | 80 % y 60 % sobre todo el codigo nuevo o modificado, presentacion incluida | Exencion de presentacion/UI de test-gen (descartada por el usuario: ningun componente sin probar) | ADR 0012 |

## Lineamientos comunes

- Estilos solo con variables CSS de `@nebula/tokens`; DESIGN.md es la fuente de verdad visual y no se modifica (CLAUDE.md).
- Cada componente cumple los requisitos comunes US-051 a US-057 y el checklist US-066.
- Estados de negocio sobre cuatro tonos con sub-estado, icono y texto (biblia; ver contradiccion con ADR 0006 en el plan de HITO-001).
- Sin comentarios en el codigo (regla .claude/rules/comentarios.md).

## Prueba simultanea

Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.
