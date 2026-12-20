# Registro de validación: NebulaSelect

| Campo | Valor |
|---|---|
| Componente | NebulaSelect |
| Hito | HITO-019, incremento 3 |
| Fecha | 2026-12-19 |
| Veredicto | no cumple CL-15 (mutación pendiente de CI); la revisión con lector de pantalla (AC-055.1) y las referencias de capturas de CI siguen pendientes |

Auditoria WCAG 2.2 AA: automática (axe, contraste medido, teclado y movimiento reducido) en verde; revisión con lector de pantalla pendiente

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@miguelalrendon/tokens` | `node scripts/check-vue-styles.mjs --base ec66caa` |
| CL-02 | cumple | el control sale de `--h-control` y cada opción de `--h-option` (40 px cómodo, 32 px compacto) | `packages/ui/tests/NebulaSelect.test.ts` y `packages/ui/e2e/NebulaSelect.a11y.spec.ts` |
| CL-03 | cumple | opción de 32 px como mínimo en compacto; el anclaje y los cierres salen de `usePopoverLayer` | `packages/ui/tests/NebulaSelect.test.ts` y `packages/ui/e2e/NebulaSelect.a11y.spec.ts` |
| CL-04 | cumple | Texto, contorno y anillo 3:1 en claro y oscuro | `packages/ui/e2e/NebulaSelect.a11y.spec.ts` |
| CL-05 | cumple | Enter abre la lista, las flechas recorren y Escape cierra devolviendo el foco | `packages/ui/e2e/NebulaSelect.a11y.spec.ts` (`popupKeyboardSuite`) |
| CL-06 | cumple | error con icono, texto y color | `packages/ui/tests/NebulaSelect.test.ts` y `packages/ui/e2e/NebulaSelect.a11y.spec.ts` |
| CL-07 | cumple | Sin transiciones con movimiento reducido (regla global de `base.css`) | `packages/ui/e2e/NebulaSelect.a11y.spec.ts` (matriz de ocho combinaciones con movimiento reducido) |
| CL-08 | cumple | El disparador se nombra con su etiqueta y valor | `packages/ui/e2e/NebulaSelect.a11y.spec.ts` |
| CL-09 | cumple | «Seleccionar…» sale del diccionario (`nebula.select.placeholder`) | `packages/ui/tests/hito019Textos.test.ts` y `packages/ui/tests/NebulaSelect.test.ts` |
| CL-10 | no aplica | sin cifras propias | `packages/ui/tests/NebulaSelect.test.ts` y `packages/ui/e2e/NebulaSelect.a11y.spec.ts` |
| CL-11 | no aplica | error de validación del campo, no un estado de negocio | `packages/ui/tests/NebulaSelect.test.ts` y `packages/ui/e2e/NebulaSelect.a11y.spec.ts` |
| CL-12 | cumple | Claro y oscuro legibles | `packages/ui/e2e/NebulaSelect.visual.spec.ts` (la comparación corre en CI; referencias pendientes de generar) |
| CL-13 | cumple | Cabe en 360 px sin desbordar y sin errores de consola | `packages/ui/e2e/NebulaExistentes.browsers.spec.ts` |
| CL-14 | cumple | Cerrado, con valor, abierto, error, deshabilitado, hover, presionado y foco | `NebulaSelect.story.vue` |
| CL-15 | no cumple | Cobertura de líneas 100 %, ramas 93.87 % y funciones 100 %; la mutación se mide solo en CI | `npm run check:changed -w @miguelalrendon/ui -- --base ec66caa` |
| CL-16 | cumple | Dentro de 60 kB JS y 10 kB CSS | `npm run perf -w @miguelalrendon/ui -- NebulaSelect`: JS 31.58 kB, CSS 1.59 kB |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones: cerrado, con-valor, abierto, error, deshabilitado, hover, presionado, foco | `NebulaSelect.story.vue` y `packages/ui/e2e/NebulaSelect.visual.spec.ts` |
| CL-18 | cumple | Solo props, eventos y slots; prefijo `Nebula` | `packages/ui/src/index.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | cumple | Cápsula por `--r-pill` | Revisión de estilos |
| CL-22 | cumple | Elevado en reposo y hundido al abrir o con valor | Revisión de estilos |
| CL-23 | cumple | La lista es de vidrio, flotante y con `placeBeside` | Revisión de estilos |
| CL-24 | no aplica | Sin formatos que cambien por país | - |
| CL-25 | cumple | Los iconos salen de `NebulaIcon` | `packages/ui/tests/NebulaSelect.test.ts` |
