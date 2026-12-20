# Registro de validación: NebulaSkeleton

| Campo | Valor |
|---|---|
| Componente | NebulaSkeleton |
| Hito | HITO-019, incremento 3 |
| Fecha | 2026-12-19 |
| Veredicto | no cumple CL-15 (mutación pendiente de CI); la revisión con lector de pantalla (AC-055.1) y las referencias de capturas de CI siguen pendientes |

Auditoria WCAG 2.2 AA: automática (axe, contraste medido, teclado y movimiento reducido) en verde; revisión con lector de pantalla pendiente

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@miguelalrendon/tokens` | `node scripts/check-vue-styles.mjs --base ec66caa` |
| CL-02 | no aplica | las medidas son las props `w`, `h` y `r` | `packages/ui/tests/NebulaSkeleton.test.ts` y `packages/ui/e2e/NebulaSkeleton.a11y.spec.ts` |
| CL-03 | no aplica | decorativo (`aria-hidden`), no es un objetivo táctil | `packages/ui/tests/NebulaSkeleton.test.ts` y `packages/ui/e2e/NebulaSkeleton.a11y.spec.ts` |
| CL-04 | no aplica | Marcador de posición sin texto; el color usa tokens de superficie | `packages/ui/e2e/NebulaSkeleton.a11y.spec.ts` |
| CL-05 | no aplica | No es interactivo | `packages/ui/e2e/NebulaSkeleton.a11y.spec.ts` |
| CL-06 | no aplica | no comunica estados | `packages/ui/tests/NebulaSkeleton.test.ts` y `packages/ui/e2e/NebulaSkeleton.a11y.spec.ts` |
| CL-07 | cumple | La animación se detiene con movimiento reducido (regla global de `base.css`) | `packages/ui/e2e/NebulaSkeleton.a11y.spec.ts` (matriz de ocho combinaciones con movimiento reducido) |
| CL-08 | no aplica | `aria-hidden` | `packages/ui/e2e/NebulaSkeleton.a11y.spec.ts` |
| CL-09 | no aplica | Sin textos | `packages/ui/tests/NebulaSkeleton.test.ts` |
| CL-10 | no aplica | sin cifras | `packages/ui/tests/NebulaSkeleton.test.ts` y `packages/ui/e2e/NebulaSkeleton.a11y.spec.ts` |
| CL-11 | no aplica | sin estados | `packages/ui/tests/NebulaSkeleton.test.ts` y `packages/ui/e2e/NebulaSkeleton.a11y.spec.ts` |
| CL-12 | cumple | Claro y oscuro legibles | `packages/ui/e2e/NebulaSkeleton.visual.spec.ts` (la comparación corre en CI; referencias pendientes de generar) |
| CL-13 | cumple | Cabe en 360 px sin desbordar y sin errores de consola | `packages/ui/e2e/NebulaExistentes.browsers.spec.ts` |
| CL-14 | no aplica | No es interactivo; las historias cubren reposo y tamaños | `NebulaSkeleton.story.vue` |
| CL-15 | no cumple | Cobertura de líneas 100 %, ramas 100 % y funciones 100 %; la mutación se mide solo en CI | `npm run check:changed -w @miguelalrendon/ui -- --base ec66caa` |
| CL-16 | cumple | Dentro de 60 kB JS y 10 kB CSS | `npm run perf -w @miguelalrendon/ui -- NebulaSkeleton`: JS 0.43 kB, CSS 0.2 kB |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones: reposo, tamanos | `NebulaSkeleton.story.vue` y `packages/ui/e2e/NebulaSkeleton.visual.spec.ts` |
| CL-18 | cumple | Solo props, eventos y slots; prefijo `Nebula` | `packages/ui/src/index.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | cumple | Radio por token (`r`) | Revisión de estilos |
| CL-22 | cumple | Plano: no es interactivo | Revisión de estilos |
| CL-23 | no aplica | No es flotante | Revisión de estilos |
| CL-24 | no aplica | Sin formatos que cambien por país | - |
| CL-25 | no aplica | Sin iconos | `packages/ui/tests/NebulaSkeleton.test.ts` |
