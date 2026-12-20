# Registro de validación: NebulaLoader

| Campo | Valor |
|---|---|
| Componente | NebulaLoader |
| Hito | HITO-019, incremento 3 |
| Fecha | 2026-12-19 |
| Veredicto | no cumple CL-15 (mutación pendiente de CI); la revisión con lector de pantalla (AC-055.1) y las referencias de capturas de CI siguen pendientes |

Auditoria WCAG 2.2 AA: automática (axe, contraste medido, teclado y movimiento reducido) en verde; revisión con lector de pantalla pendiente

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@miguelalrendon/tokens` | `node scripts/check-vue-styles.mjs --base ec66caa` |
| CL-02 | cumple | el tamaño por defecto sale de `--loader-size` (48 px cómodo, 36 px compacto); `size` propio manda | `packages/ui/tests/NebulaLoader.test.ts` y `packages/ui/e2e/NebulaLoader.a11y.spec.ts` |
| CL-03 | no aplica | indicador, no es un objetivo táctil | `packages/ui/tests/NebulaLoader.test.ts` y `packages/ui/e2e/NebulaLoader.a11y.spec.ts` |
| CL-04 | cumple | El isotipo mide 3:1 contra el fondo en claro y oscuro | `packages/ui/e2e/NebulaLoader.a11y.spec.ts` |
| CL-05 | no aplica | No es interactivo | `packages/ui/e2e/NebulaLoader.a11y.spec.ts` |
| CL-06 | cumple | `role=img` con texto accesible (`nebula.button.loading` o la etiqueta propia) | `packages/ui/tests/NebulaLoader.test.ts` y `packages/ui/e2e/NebulaLoader.a11y.spec.ts` |
| CL-07 | cumple | Con movimiento reducido pasa a un pulso de opacidad (regla global de `base.css`) | `packages/ui/e2e/NebulaLoader.a11y.spec.ts` (matriz de ocho combinaciones con movimiento reducido) |
| CL-08 | no aplica | No es un control; se nombra con `role="img"` y la etiqueta del diccionario | `packages/ui/e2e/NebulaLoader.a11y.spec.ts` |
| CL-09 | cumple | «Cargando» y el nombre de la marca salen del diccionario (`nebula.loader.label` y `nebula.loader.brand`); una etiqueta propia manda | `packages/ui/tests/hito019Textos.test.ts` y `packages/ui/tests/NebulaLoader.test.ts` |
| CL-10 | no aplica | sin cifras | `packages/ui/tests/NebulaLoader.test.ts` y `packages/ui/e2e/NebulaLoader.a11y.spec.ts` |
| CL-11 | no aplica | sin estados de negocio | `packages/ui/tests/NebulaLoader.test.ts` y `packages/ui/e2e/NebulaLoader.a11y.spec.ts` |
| CL-12 | cumple | Claro y oscuro legibles | `packages/ui/e2e/NebulaLoader.visual.spec.ts` (la comparación corre en CI; referencias pendientes de generar) |
| CL-13 | cumple | Cabe en 360 px sin desbordar y sin errores de consola | `packages/ui/e2e/NebulaExistentes.browsers.spec.ts` |
| CL-14 | no aplica | No es interactivo; las historias cubren cargando, estático y tamaño propio | `NebulaLoader.story.vue` |
| CL-15 | no cumple | Cobertura de líneas 100 %, ramas 100 % y funciones 100 %; la mutación se mide solo en CI | `npm run check:changed -w @miguelalrendon/ui -- --base ec66caa` |
| CL-16 | cumple | Dentro de 60 kB JS y 10 kB CSS | `npm run perf -w @miguelalrendon/ui -- NebulaLoader`: JS 14.89 kB, CSS 0.56 kB |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones: cargando, estatico, tamano-propio | `NebulaLoader.story.vue` y `packages/ui/e2e/NebulaLoader.visual.spec.ts` |
| CL-18 | cumple | Solo props, eventos y slots; prefijo `Nebula` | `packages/ui/src/index.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | no aplica | Forma orgánica propia del isotipo | Revisión de estilos |
| CL-22 | no aplica | Sin superficie | Revisión de estilos |
| CL-23 | no aplica | No es flotante | Revisión de estilos |
| CL-24 | no aplica | Sin formatos que cambien por país | - |
| CL-25 | no aplica | Es un SVG propio, no usa iconos del registro | `packages/ui/tests/NebulaLoader.test.ts` |
