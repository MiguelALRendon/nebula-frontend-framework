# Registro de validación: NebulaProgress

| Campo | Valor |
|---|---|
| Componente | NebulaProgress |
| Hito | HITO-019, incremento 3 |
| Fecha | 2026-12-19 |
| Veredicto | no cumple CL-15 (mutación pendiente de CI); la revisión con lector de pantalla (AC-055.1) y las referencias de capturas de CI siguen pendientes |

Auditoria WCAG 2.2 AA: automática (axe, contraste medido, teclado y movimiento reducido) en verde; revisión con lector de pantalla pendiente

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@miguelalrendon/tokens` | `node scripts/check-vue-styles.mjs --base ec66caa` |
| CL-02 | cumple | alto de `--h-bar` y `--h-bar-thick` (8/12 px cómodo, 6/10 px compacto) | `packages/ui/tests/NebulaProgress.test.ts` y `packages/ui/e2e/NebulaProgress.a11y.spec.ts` |
| CL-03 | no aplica | no es interactivo | `packages/ui/tests/NebulaProgress.test.ts` y `packages/ui/e2e/NebulaProgress.a11y.spec.ts` |
| CL-04 | cumple | Relleno y contorno 3:1 en los cuatro tonos; el icono de estado 3:1 | `packages/ui/e2e/NebulaProgress.a11y.spec.ts` |
| CL-05 | no aplica | No es interactivo | `packages/ui/e2e/NebulaProgress.a11y.spec.ts` |
| CL-06 | cumple | con `warning`, `error` o `success` pinta icono de su tono, texto accesible y `aria-valuetext`; `primary` es énfasis sin estado | `packages/ui/tests/NebulaProgress.test.ts` y `packages/ui/e2e/NebulaProgress.a11y.spec.ts` |
| CL-07 | cumple | Sin transiciones con movimiento reducido | `packages/ui/e2e/NebulaProgress.a11y.spec.ts` (`reducedMotionSuite`) |
| CL-08 | no aplica | No es un control; `role="progressbar"` con nombre del diccionario | `packages/ui/e2e/NebulaProgress.a11y.spec.ts` |
| CL-09 | cumple | «Progreso» y el texto del tono salen del diccionario (es y en) | `packages/ui/tests/NebulaProgress.test.ts` |
| CL-10 | no aplica | no pinta el valor, solo `aria-valuenow` | `packages/ui/tests/NebulaProgress.test.ts` y `packages/ui/e2e/NebulaProgress.a11y.spec.ts` |
| CL-11 | cumple | tonos de estado con icono y texto; `primary` solo como énfasis fuera de los estados de negocio | `packages/ui/tests/NebulaProgress.test.ts` y `packages/ui/e2e/NebulaProgress.a11y.spec.ts` |
| CL-12 | cumple | Claro y oscuro legibles | `packages/ui/e2e/NebulaProgress.visual.spec.ts` (la comparación corre en CI; referencias pendientes de generar) |
| CL-13 | cumple | Cabe en 360 px sin desbordar y sin errores de consola | `packages/ui/e2e/NebulaExistentes.browsers.spec.ts` |
| CL-14 | no aplica | No es interactivo; las historias cubren reposo, tonos, grueso, cero y cien | `NebulaProgress.story.vue` |
| CL-15 | no cumple | Cobertura de líneas 100 %, ramas 100 % y funciones 100 %; la mutación se mide solo en CI | `npm run check:changed -w @miguelalrendon/ui -- --base ec66caa` |
| CL-16 | cumple | Dentro de 60 kB JS y 10 kB CSS | `npm run perf -w @miguelalrendon/ui -- NebulaProgress`: JS 27.17 kB, CSS 0.57 kB |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones: reposo, tonos, grueso, cero, cien | `NebulaProgress.story.vue` y `packages/ui/e2e/NebulaProgress.visual.spec.ts` |
| CL-18 | cumple | Solo props, eventos y slots; prefijo `Nebula` | `packages/ui/src/index.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | cumple | Cápsula por `--r-pill` | Revisión de estilos |
| CL-22 | cumple | Plano: no es interactivo | Revisión de estilos |
| CL-23 | no aplica | No es flotante | Revisión de estilos |
| CL-24 | no aplica | Sin formatos que cambien por país | - |
| CL-25 | cumple | El icono del estado sale de `NebulaIcon` | `packages/ui/tests/NebulaProgress.test.ts` |
