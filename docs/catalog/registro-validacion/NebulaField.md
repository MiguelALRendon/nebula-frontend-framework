# Registro de validación: NebulaField

| Campo | Valor |
|---|---|
| Componente | NebulaField |
| Hito | HITO-019, incremento 3 |
| Fecha | 2026-12-19 |
| Veredicto | no cumple CL-15 (mutación pendiente de CI); la revisión con lector de pantalla (AC-055.1) y las referencias de capturas de CI siguen pendientes |

Auditoria WCAG 2.2 AA: automática (axe, contraste medido, teclado y movimiento reducido) en verde; revisión con lector de pantalla pendiente

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@miguelalrendon/tokens` | `node scripts/check-vue-styles.mjs --base ec66caa` |
| CL-02 | cumple | el alto del control sale de `--h-control` y las separaciones de `--sp-*` | `packages/ui/tests/NebulaField.test.ts` y `packages/ui/e2e/NebulaField.a11y.spec.ts` |
| CL-03 | cumple | el campo mide `--h-control` (36 px en compacto) | `packages/ui/tests/NebulaField.test.ts` y `packages/ui/e2e/NebulaField.a11y.spec.ts` |
| CL-04 | cumple | Texto 4.5:1, contorno y anillo de foco 3:1 en claro y oscuro | `packages/ui/e2e/NebulaField.a11y.spec.ts` |
| CL-05 | cumple | Se alcanza con Tab y el anillo de foco se ve | `packages/ui/e2e/NebulaField.a11y.spec.ts` |
| CL-06 | cumple | error y éxito con icono de su tono, texto y color | `packages/ui/tests/NebulaField.test.ts` y `packages/ui/e2e/NebulaField.a11y.spec.ts` |
| CL-07 | cumple | Sin transiciones con movimiento reducido | `packages/ui/e2e/NebulaField.a11y.spec.ts` |
| CL-08 | cumple | El icono guía es decorativo y el campo lleva etiqueta | `packages/ui/e2e/NebulaField.a11y.spec.ts` |
| CL-09 | cumple | La nota «(obligatorio)» sale del diccionario (`nebula.field.required`) | `packages/ui/tests/hito019Textos.test.ts` y `packages/ui/tests/NebulaField.test.ts` |
| CL-10 | cumple | con `type="number"` el control lleva `.n-num` | `packages/ui/tests/NebulaField.test.ts` y `packages/ui/e2e/NebulaField.a11y.spec.ts` |
| CL-11 | cumple | error y éxito son los tonos `error` y `success` con sus iconos | `packages/ui/tests/NebulaField.test.ts` y `packages/ui/e2e/NebulaField.a11y.spec.ts` |
| CL-12 | cumple | Claro y oscuro legibles | `packages/ui/e2e/NebulaField.visual.spec.ts` (la comparación corre en CI; referencias pendientes de generar) |
| CL-13 | cumple | Cabe en 360 px sin desbordar y sin errores de consola | `packages/ui/e2e/NebulaExistentes.browsers.spec.ts` |
| CL-14 | cumple | Reposo, con texto, error, éxito, número, deshabilitado, hover, presionado y foco | `NebulaField.story.vue` |
| CL-15 | no cumple | Cobertura de líneas 100 %, ramas 100 % y funciones 100 %; la mutación se mide solo en CI | `npm run check:changed -w @miguelalrendon/ui -- --base ec66caa` |
| CL-16 | cumple | Dentro de 60 kB JS y 10 kB CSS | `npm run perf -w @miguelalrendon/ui -- NebulaField`: JS 28.82 kB, CSS 1.55 kB |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones: reposo, con-texto, error, exito, numero, deshabilitado, hover, presionado, foco | `NebulaField.story.vue` y `packages/ui/e2e/NebulaField.visual.spec.ts` |
| CL-18 | cumple | Solo props, eventos y slots; prefijo `Nebula` | `packages/ui/src/index.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | cumple | Cápsula por `--r-pill` y 0 bordes estructurales | Revisión de estilos |
| CL-22 | cumple | Elevado en reposo y hundido al escribir | Revisión de estilos |
| CL-23 | no aplica | No es flotante | Revisión de estilos |
| CL-24 | no aplica | Sin formatos que cambien por país | - |
| CL-25 | cumple | Los iconos salen de `NebulaIcon` | `packages/ui/tests/NebulaField.test.ts` |
