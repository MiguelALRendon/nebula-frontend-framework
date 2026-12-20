# Registro de validación: NebulaSparkline

| Campo | Valor |
|---|---|
| Componente | NebulaSparkline |
| Hito | HITO-019, incremento 3 |
| Fecha | 2026-12-19 |
| Veredicto | no cumple CL-15 (mutación pendiente de CI); la revisión con lector de pantalla (AC-055.1) y las referencias de capturas de CI siguen pendientes |

Auditoria WCAG 2.2 AA: automática (axe, contraste medido, teclado y movimiento reducido) en verde; revisión con lector de pantalla pendiente

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@miguelalrendon/tokens` | `node scripts/check-vue-styles.mjs --base ec66caa` |
| CL-02 | cumple | tamaño de `--spark-w` por `--spark-h` (88 por 32 px cómodo, 72 por 26 px compacto) | `packages/ui/tests/NebulaSparkline.test.ts` y `packages/ui/e2e/NebulaSparkline.a11y.spec.ts` |
| CL-03 | no aplica | no es interactiva | `packages/ui/tests/NebulaSparkline.test.ts` y `packages/ui/e2e/NebulaSparkline.a11y.spec.ts` |
| CL-04 | cumple | Trazo 3:1 e icono de tendencia 3:1 en claro y oscuro | `packages/ui/e2e/NebulaSparkline.a11y.spec.ts` |
| CL-05 | no aplica | No es interactivo | `packages/ui/e2e/NebulaSparkline.a11y.spec.ts` |
| CL-06 | cumple | con `tone` pinta icono de tendencia y texto accesible; sin `tone` es decorativa | `packages/ui/tests/NebulaSparkline.test.ts` y `packages/ui/e2e/NebulaSparkline.a11y.spec.ts` |
| CL-07 | cumple | La entrada del trazo se reduce con movimiento reducido (regla global de `base.css`) | `packages/ui/e2e/NebulaSparkline.a11y.spec.ts` (matriz de ocho combinaciones con movimiento reducido) |
| CL-08 | no aplica | Sin `tone` es `aria-hidden`; con `tone` lleva texto accesible «Tendencia al alza» o «a la baja» del diccionario | `packages/ui/e2e/NebulaSparkline.a11y.spec.ts` |
| CL-09 | cumple | El texto de tendencia sale del diccionario | `packages/ui/tests/NebulaSparkline.test.ts` |
| CL-10 | no aplica | no muestra números | `packages/ui/tests/NebulaSparkline.test.ts` y `packages/ui/e2e/NebulaSparkline.a11y.spec.ts` |
| CL-11 | cumple | `up` usa éxito y `down` usa error, con icono y texto | `packages/ui/tests/NebulaSparkline.test.ts` y `packages/ui/e2e/NebulaSparkline.a11y.spec.ts` |
| CL-12 | cumple | Claro y oscuro legibles | `packages/ui/e2e/NebulaSparkline.visual.spec.ts` (la comparación corre en CI; referencias pendientes de generar) |
| CL-13 | cumple | Cabe en 360 px sin desbordar y sin errores de consola | `packages/ui/e2e/NebulaExistentes.browsers.spec.ts` |
| CL-14 | no aplica | No es interactivo; las historias cubren base, sube, baja, constante y un punto | `NebulaSparkline.story.vue` |
| CL-15 | no cumple | Cobertura de líneas 100 %, ramas 95.65 % y funciones 100 %; la mutación se mide solo en CI | `npm run check:changed -w @miguelalrendon/ui -- --base ec66caa` |
| CL-16 | cumple | Dentro de 60 kB JS y 10 kB CSS | `npm run perf -w @miguelalrendon/ui -- NebulaSparkline`: JS 27.32 kB, CSS 0.48 kB |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones: base, sube, baja, constante, un-punto | `NebulaSparkline.story.vue` y `packages/ui/e2e/NebulaSparkline.visual.spec.ts` |
| CL-18 | cumple | Solo props, eventos y slots; prefijo `Nebula` | `packages/ui/src/index.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | no aplica | Trazo SVG sin contenedor propio | Revisión de estilos |
| CL-22 | cumple | Plana: no es un control | Revisión de estilos |
| CL-23 | no aplica | No es flotante | Revisión de estilos |
| CL-24 | no aplica | Sin formatos que cambien por país | - |
| CL-25 | cumple | El icono de tendencia sale de `NebulaIcon` | `packages/ui/tests/NebulaSparkline.test.ts` |
