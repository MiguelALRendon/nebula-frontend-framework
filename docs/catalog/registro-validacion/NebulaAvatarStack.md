# Registro de validación: NebulaAvatarStack

| Campo | Valor |
|---|---|
| Componente | NebulaAvatarStack |
| Hito | HITO-019, incremento 3 |
| Fecha | 2026-12-19 |
| Veredicto | no cumple CL-15 (mutación pendiente de CI); la revisión con lector de pantalla (AC-055.1) y las referencias de capturas de CI siguen pendientes |

Auditoria WCAG 2.2 AA: automática (axe, contraste medido, teclado y movimiento reducido) en verde; revisión con lector de pantalla pendiente

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@miguelalrendon/tokens` | `node scripts/check-vue-styles.mjs --base ec66caa` |
| CL-02 | cumple | el tamaño por defecto sale de `--avatar-size`; separación y relleno de `--sp-*` | `packages/ui/tests/NebulaAvatarStack.test.ts` y `packages/ui/e2e/NebulaAvatarStack.a11y.spec.ts` |
| CL-03 | no aplica | no es interactivo | `packages/ui/tests/NebulaAvatarStack.test.ts` y `packages/ui/e2e/NebulaAvatarStack.a11y.spec.ts` |
| CL-04 | cumple | Contador y avatares 4.5:1 y 3:1 en claro y oscuro | `packages/ui/e2e/NebulaAvatarStack.a11y.spec.ts` |
| CL-05 | no aplica | No es interactivo | `packages/ui/e2e/NebulaAvatarStack.a11y.spec.ts` |
| CL-06 | no aplica | no comunica estados | `packages/ui/tests/NebulaAvatarStack.test.ts` y `packages/ui/e2e/NebulaAvatarStack.a11y.spec.ts` |
| CL-07 | no aplica | Sin movimiento propio | `packages/ui/e2e/NebulaAvatarStack.a11y.spec.ts` (matriz de ocho combinaciones con movimiento reducido) |
| CL-08 | no aplica | Los avatares se nombran con su `name`; el contador es texto | `packages/ui/e2e/NebulaAvatarStack.a11y.spec.ts` |
| CL-09 | no aplica | Sin textos propios; el resto es un número | `packages/ui/tests/NebulaAvatarStack.test.ts` |
| CL-10 | cumple | el contador «+N» lleva `.n-num` (tabular y a la derecha) | `packages/ui/tests/NebulaAvatarStack.test.ts` y `packages/ui/e2e/NebulaAvatarStack.a11y.spec.ts` |
| CL-11 | no aplica | sin estados | `packages/ui/tests/NebulaAvatarStack.test.ts` y `packages/ui/e2e/NebulaAvatarStack.a11y.spec.ts` |
| CL-12 | cumple | Claro y oscuro legibles | `packages/ui/e2e/NebulaAvatarStack.visual.spec.ts` (la comparación corre en CI; referencias pendientes de generar) |
| CL-13 | cumple | Cabe en 360 px sin desbordar y sin errores de consola | `packages/ui/e2e/NebulaExistentes.browsers.spec.ts` |
| CL-14 | no aplica | No es interactivo; las historias cubren tres, con resto y tamaño propio | `NebulaAvatarStack.story.vue` |
| CL-15 | no cumple | Cobertura de líneas 100 %, ramas 100 % y funciones 100 %; la mutación se mide solo en CI | `npm run check:changed -w @miguelalrendon/ui -- --base ec66caa` |
| CL-16 | cumple | Dentro de 60 kB JS y 10 kB CSS | `npm run perf -w @miguelalrendon/ui -- NebulaAvatarStack`: JS 0.84 kB, CSS 0.41 kB |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones: tres, con-resto, tamano-propio | `NebulaAvatarStack.story.vue` y `packages/ui/e2e/NebulaAvatarStack.visual.spec.ts` |
| CL-18 | cumple | Solo props, eventos y slots; prefijo `Nebula` | `packages/ui/src/index.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | cumple | Círculos por `--r-pill` | Revisión de estilos |
| CL-22 | cumple | Plano: no es interactivo | Revisión de estilos |
| CL-23 | no aplica | No es flotante | Revisión de estilos |
| CL-24 | no aplica | Sin formatos que cambien por país | - |
| CL-25 | no aplica | Sin iconos | `packages/ui/tests/NebulaAvatarStack.test.ts` |
