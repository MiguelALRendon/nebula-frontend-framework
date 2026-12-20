# Registro de validación: NebulaObjectPicker

| Campo | Valor |
|---|---|
| Componente | NebulaObjectPicker |
| Hito | HITO-019, incremento 3 |
| Fecha | 2026-12-19 |
| Veredicto | no cumple CL-15 (mutación pendiente de CI); la revisión con lector de pantalla (AC-055.1) y las referencias de capturas de CI siguen pendientes |

Auditoria WCAG 2.2 AA: automática (axe, contraste medido, teclado y movimiento reducido) en verde; revisión con lector de pantalla pendiente

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@miguelalrendon/tokens` | `node scripts/check-vue-styles.mjs --base ec66caa` |
| CL-02 | cumple | filas de `--h-option`, chips y relleno de `--sp-*` | `packages/ui/tests/NebulaObjectPicker.test.ts` y `packages/ui/e2e/NebulaObjectPicker.a11y.spec.ts` |
| CL-03 | cumple | el botón de quitar mide `--tap` y las filas `--h-option` | `packages/ui/tests/NebulaObjectPicker.test.ts` y `packages/ui/e2e/NebulaObjectPicker.a11y.spec.ts` |
| CL-04 | cumple | Texto 4.5:1 y anillo de foco del botón de elegir 3:1 en claro y oscuro; el anillo usa `--link-strong` (antes 2.46:1) | `packages/ui/e2e/NebulaObjectPicker.a11y.spec.ts` (sin valor y con valor) |
| CL-05 | cumple | Tab llega al botón de elegir y a cada chip; la ventana atrapa el foco y lo devuelve | `packages/ui/e2e/NebulaObjectPicker.a11y.spec.ts` |
| CL-06 | cumple | error con icono, texto y color | `packages/ui/tests/NebulaObjectPicker.test.ts` y `packages/ui/e2e/NebulaObjectPicker.a11y.spec.ts` |
| CL-07 | cumple | Sin transiciones con movimiento reducido (regla global de `base.css`) | `packages/ui/e2e/NebulaObjectPicker.a11y.spec.ts` (matriz de ocho combinaciones con movimiento reducido) |
| CL-08 | cumple | Elegir y quitar cada chip llevan etiqueta del diccionario | `packages/ui/e2e/NebulaObjectPicker.a11y.spec.ts` |
| CL-09 | cumple | Todos los textos salen del diccionario (`nebula.objectpicker.*`) | `packages/ui/tests/NebulaObjectPicker.test.ts` |
| CL-10 | no aplica | sin cifras propias | `packages/ui/tests/NebulaObjectPicker.test.ts` y `packages/ui/e2e/NebulaObjectPicker.a11y.spec.ts` |
| CL-11 | no aplica | sin estados de negocio | `packages/ui/tests/NebulaObjectPicker.test.ts` y `packages/ui/e2e/NebulaObjectPicker.a11y.spec.ts` |
| CL-12 | cumple | Claro y oscuro legibles | `packages/ui/e2e/NebulaObjectPicker.visual.spec.ts` (la comparación corre en CI; referencias pendientes de generar) |
| CL-13 | cumple | Cabe en 360 px sin desbordar y sin errores de consola | `packages/ui/e2e/NebulaExistentes.browsers.spec.ts` |
| CL-14 | cumple | Vacío, con valor, abierto, error, hover, presionado, foco y deshabilitado (el campo, el botón de elegir y el quitar de cada chip; la ventana no abre) | `NebulaObjectPicker.story.vue`, `packages/ui/tests/NebulaObjectPicker.test.ts` y `packages/ui/e2e/NebulaObjectPicker.a11y.spec.ts` |
| CL-15 | no cumple | Cobertura de líneas 97.91 %, ramas 100 % y funciones 96.66 %; la mutación se mide solo en CI | `npm run check:changed -w @miguelalrendon/ui -- --base ec66caa` |
| CL-16 | cumple | Dentro de 60 kB JS y 10 kB CSS | `npm run perf -w @miguelalrendon/ui -- NebulaObjectPicker`: JS 35.32 kB, CSS 3.87 kB |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones: vacio, con-valor, abierto, error, hover, presionado, foco, deshabilitado, deshabilitado-con-valor | `NebulaObjectPicker.story.vue` y `packages/ui/e2e/NebulaObjectPicker.visual.spec.ts` |
| CL-18 | cumple | Solo props, eventos y slots; prefijo `Nebula` | `packages/ui/src/index.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | cumple | Cápsulas por `--r-pill` | Revisión de estilos |
| CL-22 | cumple | Campo elevado o hundido; la lista de la ventana es plana | Revisión de estilos |
| CL-23 | cumple | La ventana es `NebulaFloatingWindow` | Revisión de estilos |
| CL-24 | no aplica | Sin formatos que cambien por país | - |
| CL-25 | cumple | Los iconos salen de `NebulaIcon` | `packages/ui/tests/NebulaObjectPicker.test.ts` |
