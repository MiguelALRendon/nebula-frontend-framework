# Registro de validación: NebulaIcon

| Campo | Valor |
|---|---|
| Componente | NebulaIcon |
| Hito | HITO-019, incremento 3 |
| Fecha | 2026-12-19 |
| Veredicto | no cumple CL-15 (mutación pendiente de CI); la revisión con lector de pantalla (AC-055.1) y las referencias de capturas de CI siguen pendientes |

Auditoria WCAG 2.2 AA: automática (axe, contraste medido, teclado y movimiento reducido) en verde; revisión con lector de pantalla pendiente

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@miguelalrendon/tokens` | `node scripts/check-vue-styles.mjs --base ec66caa` |
| CL-02 | no aplica | el tamaño es la prop `size` (20 por defecto) y no depende de la densidad | `packages/ui/tests/NebulaIcon.test.ts` y `packages/ui/e2e/NebulaIcon.a11y.spec.ts` |
| CL-03 | no aplica | no es un objetivo táctil; el control que lo contiene aporta los 24 px | `packages/ui/tests/NebulaIcon.test.ts` y `packages/ui/e2e/NebulaIcon.a11y.spec.ts` |
| CL-04 | cumple | Los glifos miden 3:1 como iconos en claro y oscuro | `packages/ui/e2e/NebulaIcon.a11y.spec.ts` |
| CL-05 | no aplica | No es interactivo; el control que lo contiene aporta foco y teclado | `packages/ui/e2e/NebulaIcon.a11y.spec.ts` |
| CL-06 | no aplica | decorativo (`aria-hidden`); el estado lo comunica el control que lo usa | `packages/ui/tests/NebulaIcon.test.ts` y `packages/ui/e2e/NebulaIcon.a11y.spec.ts` |
| CL-07 | no aplica | Sin movimiento propio | `packages/ui/e2e/NebulaIcon.a11y.spec.ts` (matriz de ocho combinaciones con movimiento reducido) |
| CL-08 | no aplica | Decorativo con `aria-hidden`; el control que lo usa lleva la etiqueta | `packages/ui/e2e/NebulaIcon.a11y.spec.ts` |
| CL-09 | no aplica | Sin textos propios | `packages/ui/tests/NebulaIcon.test.ts` |
| CL-10 | no aplica | sin cifras | `packages/ui/tests/NebulaIcon.test.ts` y `packages/ui/e2e/NebulaIcon.a11y.spec.ts` |
| CL-11 | no aplica | sin estados | `packages/ui/tests/NebulaIcon.test.ts` y `packages/ui/e2e/NebulaIcon.a11y.spec.ts` |
| CL-12 | cumple | Claro y oscuro legibles | `packages/ui/e2e/NebulaIcon.visual.spec.ts` (la comparación corre en CI; referencias pendientes de generar) |
| CL-13 | cumple | Cabe en 360 px sin desbordar y sin errores de consola | `packages/ui/e2e/NebulaExistentes.browsers.spec.ts` |
| CL-14 | no aplica | No es interactivo; las historias cubren reposo, relleno y tamaños | `NebulaIcon.story.vue` |
| CL-15 | no cumple | Cobertura de líneas 100 %, ramas 100 % y funciones 100 %; la mutación se mide solo en CI | `npm run check:changed -w @miguelalrendon/ui -- --base ec66caa` |
| CL-16 | cumple | Dentro de 60 kB JS y 10 kB CSS | `npm run perf -w @miguelalrendon/ui -- NebulaIcon`: JS 11.88 kB, CSS 0.16 kB |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones: reposo, relleno, tamanos | `NebulaIcon.story.vue` y `packages/ui/e2e/NebulaIcon.visual.spec.ts` |
| CL-18 | cumple | Solo props, eventos y slots; prefijo `Nebula` | `packages/ui/src/index.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | no aplica | Es un glifo sin contenedor | Revisión de estilos |
| CL-22 | no aplica | Sin superficie | Revisión de estilos |
| CL-23 | no aplica | No es flotante | Revisión de estilos |
| CL-24 | no aplica | Sin formatos que cambien por país | - |
| CL-25 | cumple | Es el punto de entrada del registro Lucide y `registerIcons()` lo amplía | `packages/ui/tests/NebulaIcon.test.ts` |
