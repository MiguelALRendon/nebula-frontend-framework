# Registro de validación: NebulaBadge

| Campo | Valor |
|---|---|
| Componente | NebulaBadge |
| Hito | HITO-019, incremento 3 |
| Fecha | 2026-12-19 |
| Veredicto | no cumple CL-15 (mutación pendiente de CI); la revisión con lector de pantalla (AC-055.1) y las referencias de capturas de CI siguen pendientes |

Auditoria WCAG 2.2 AA: automática (axe, contraste medido, teclado y movimiento reducido) en verde; revisión con lector de pantalla pendiente

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@miguelalrendon/tokens` | `node scripts/check-vue-styles.mjs --base ec66caa` |
| CL-02 | cumple | alturas de `--h-badge` y `--h-badge-sm`, relleno de `--sp-*` | `packages/ui/tests/NebulaBadge.test.ts` y `packages/ui/e2e/NebulaBadge.a11y.spec.ts` |
| CL-03 | no aplica | es un indicador no interactivo | `packages/ui/tests/NebulaBadge.test.ts` y `packages/ui/e2e/NebulaBadge.a11y.spec.ts` |
| CL-04 | cumple | Texto 4.5:1 en los cuatro tonos y en ambos temas | `packages/ui/e2e/NebulaBadge.a11y.spec.ts` (contraste del texto) |
| CL-05 | no aplica | No es interactivo | `packages/ui/e2e/NebulaBadge.a11y.spec.ts` |
| CL-06 | cumple | icono, texto y tono en cada instancia; `status` toma icono, texto y tono del catálogo | `packages/ui/tests/NebulaBadge.test.ts` y `packages/ui/e2e/NebulaBadge.a11y.spec.ts` |
| CL-07 | no aplica | Sin movimiento propio | `packages/ui/e2e/NebulaBadge.a11y.spec.ts` (matriz de ocho combinaciones con movimiento reducido) |
| CL-08 | no aplica | Siempre lleva texto además del icono | `packages/ui/e2e/NebulaBadge.a11y.spec.ts` |
| CL-09 | cumple | El texto del sub-estado sale del diccionario por `labelKey`; el texto del slot lo aporta el llamador | `packages/ui/tests/NebulaBadge.test.ts` |
| CL-10 | cumple | `.n-num` en el texto, por si es un número | `packages/ui/tests/NebulaBadge.test.ts` y `packages/ui/e2e/NebulaBadge.a11y.spec.ts` |
| CL-11 | cumple | cuatro tonos (el defecto es información); `neutral` se retiró; `status` resuelve un sub-estado | `packages/ui/tests/NebulaBadge.test.ts` y `packages/ui/e2e/NebulaBadge.a11y.spec.ts` |
| CL-12 | cumple | Claro y oscuro legibles | `packages/ui/e2e/NebulaBadge.visual.spec.ts` (la comparación corre en CI; referencias pendientes de generar) |
| CL-13 | cumple | Cabe en 360 px sin desbordar y sin errores de consola | `packages/ui/e2e/NebulaExistentes.browsers.spec.ts` |
| CL-14 | no aplica | No es interactivo; las historias cubren tonos, estados, pequeño y número | `NebulaBadge.story.vue` |
| CL-15 | no cumple | Cobertura de líneas 100 %, ramas 100 % y funciones 100 %; la mutación se mide solo en CI | `npm run check:changed -w @miguelalrendon/ui -- --base ec66caa` |
| CL-16 | cumple | Dentro de 60 kB JS y 10 kB CSS | `npm run perf -w @miguelalrendon/ui -- NebulaBadge`: JS 27.56 kB, CSS 0.45 kB |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones: tonos, estados, pequeno, numero | `NebulaBadge.story.vue` y `packages/ui/e2e/NebulaBadge.visual.spec.ts` |
| CL-18 | cumple | Solo props, eventos y slots; prefijo `Nebula` | `packages/ui/src/index.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | cumple | Cápsula por `--r-pill` y sin borde | Revisión de estilos |
| CL-22 | cumple | Plano: no es interactivo | Revisión de estilos |
| CL-23 | no aplica | No es flotante | Revisión de estilos |
| CL-24 | no aplica | Sin formatos que cambien por país | - |
| CL-25 | cumple | El icono sale de `NebulaIcon` | `packages/ui/tests/NebulaBadge.test.ts` |
