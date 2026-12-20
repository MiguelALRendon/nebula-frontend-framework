# Registro de validación: NebulaCommentThread

| Campo | Valor |
|---|---|
| Componente | NebulaCommentThread |
| Hito | HITO-015 |
| Fecha | 2026-12-18 |
| Veredicto | no cumple CL-15 (mutación pendiente de CI); la revisión con lector de pantalla (AC-055.1) y las referencias de capturas de CI siguen pendientes |

Auditoria WCAG 2.2 AA: pendiente

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). La evidencia es un comando o una captura. Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@miguelalrendon/tokens` | `node scripts/check-vue-styles.mjs --base HEAD` |
| CL-02 | cumple | Alturas y espaciados desde `--h-control*` y `--sp-*`; botones con `--tap` | `packages/ui/e2e/NebulaCommentThread.density.spec.ts` |
| CL-03 | cumple | Responder, enviar, cancelar y los botones del cargador miden al menos 24×24 px | `packages/ui/e2e/NebulaCommentThread.density.spec.ts` |
| CL-04 | cumple | Texto 4.5:1 e iconos 3:1 en claro y oscuro | `packages/ui/e2e/NebulaCommentThread.a11y.spec.ts` |
| CL-05 | cumple | Responder, la lista de menciones (flechas, Enter y Escape) y el cargador se operan con teclado; el foco pasa al campo de respuesta y vuelve al botón al cerrar | `packages/ui/e2e/NebulaCommentThread.a11y.spec.ts` |
| CL-06 | cumple | El estado de los adjuntos lo pinta `NebulaFileUpload` con icono y texto; el hilo no añade estados de color | `packages/ui/tests/NebulaCommentThread.test.ts` |
| CL-07 | cumple | Sin animaciones propias; con movimiento reducido rige la regla global de `base.css` | `packages/ui/e2e/NebulaCommentThread.visual.spec.ts` y regla global de `base.css` |
| CL-08 | cumple | Todos los botones llevan texto y el de responder además un nombre con el autor | `packages/ui/tests/NebulaCommentThread.test.ts` |
| CL-09 | cumple | Textos es y en del diccionario | `packages/ui/tests/NebulaCommentThread.test.ts` |
| CL-10 | no aplica | Sin cifras propias; el tamaño del adjunto usa `.n-num` | - |
| CL-11 | no aplica | No muestra estados de negocio | - |
| CL-12 | cumple | Claro y oscuro legibles | `packages/ui/e2e/NebulaCommentThread.a11y.spec.ts`; la comparación visual corre en CI (referencias pendientes de generar) |
| CL-13 | cumple | Sin desbordamiento a 320 px, con textos sin espacios | `packages/ui/e2e/NebulaCommentThread.a11y.spec.ts` (`narrowSuite`) |
| CL-14 | cumple | Los botones y el cargador reutilizan los estados de `NebulaButton` y `NebulaFileUpload`; nada depende de hover | `packages/ui/e2e/NebulaCommentThread.a11y.spec.ts` |
| CL-15 | no cumple | Cobertura 97.89 % en líneas, 97.14 % en ramas, 95.65 % en funciones y 98.24 % en sentencias; la mutación se mide solo en CI | `npm run check:changed -w @miguelalrendon/ui -- --base 194558d` |
| CL-16 | cumple | Dentro de 60 kB JS y 10 kB CSS | `npm run perf -w @miguelalrendon/ui -- NebulaCommentThread`: JS 31.73 kB, CSS 4 kB |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones | `packages/ui/e2e/NebulaCommentThread.visual.spec.ts` y `NebulaCommentThread.story.vue` |
| CL-18 | cumple | Solo props, eventos, slots y servicio; prefijo `Nebula` | `packages/ui/src/index.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | cumple | Radios por token, cápsulas o círculos y 0 bordes estructurales | Revisión de estilos |
| CL-22 | cumple | Contenedor plano; solo lo interactivo lleva relieve | Revisión de estilos |
| CL-23 | no aplica | No flota | - |
| CL-24 | cumple | Fecha con `formatDate` y tamaño del adjunto con `formatSize` y la región | `packages/ui/tests/NebulaCommentThread.test.ts` |
| CL-25 | cumple | Iconos del registro Lucide | `packages/ui/tests/NebulaCommentThread.test.ts` |
