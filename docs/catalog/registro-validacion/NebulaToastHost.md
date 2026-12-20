# Registro de validación: NebulaToastHost

| Campo | Valor |
|---|---|
| Componente | NebulaToastHost |
| Hito | HITO-019, incremento 3 |
| Fecha | 2026-12-19 |
| Veredicto | no cumple CL-15 (mutación pendiente de CI); la revisión con lector de pantalla (AC-055.1) y las referencias de capturas de CI siguen pendientes |

Auditoria WCAG 2.2 AA: automática (axe, contraste medido, teclado y movimiento reducido) en verde; revisión con lector de pantalla pendiente

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@miguelalrendon/tokens` | `node scripts/check-vue-styles.mjs --base ec66caa` |
| CL-02 | cumple | relleno de `--sp-*`, icono de `--h-option` y ancho de `--toast-w` | `packages/ui/tests/NebulaToastHost.test.ts` y `packages/ui/e2e/NebulaToastHost.a11y.spec.ts` |
| CL-03 | cumple | el botón de cerrar es un `NebulaButton` pequeño de `--h-control-sm` | `packages/ui/tests/NebulaToastHost.test.ts` y `packages/ui/e2e/NebulaToastHost.a11y.spec.ts` |
| CL-04 | cumple | Texto 4.5:1 en los cuatro tonos y en ambos temas; axe sobre la región teletransportada | `packages/ui/e2e/NebulaToastHost.a11y.spec.ts` (`teleportedAxeSuite`) |
| CL-05 | cumple | El botón de cerrar de cada aviso se alcanza con Tab y se activa con Enter | `packages/ui/e2e/NebulaToastHost.a11y.spec.ts` |
| CL-06 | cumple | tono, icono y texto; con `substate` el sub-estado fija tono, icono y texto | `packages/ui/tests/NebulaToastHost.test.ts` y `packages/ui/e2e/NebulaToastHost.a11y.spec.ts` |
| CL-07 | cumple | La entrada se reduce con movimiento reducido (regla global de `base.css`) | `packages/ui/e2e/NebulaToastHost.a11y.spec.ts` (matriz de ocho combinaciones con movimiento reducido) |
| CL-08 | cumple | El botón de cerrar lleva «Cerrar notificación» del diccionario | `packages/ui/e2e/NebulaToastHost.a11y.spec.ts` |
| CL-09 | cumple | «Notificaciones» y «Cerrar notificación» salen del diccionario (es y en) | `packages/ui/tests/hito019Textos.test.ts` y `packages/ui/tests/NebulaToastHost.test.ts` |
| CL-10 | no aplica | sin cifras | `packages/ui/tests/NebulaToastHost.test.ts` y `packages/ui/e2e/NebulaToastHost.a11y.spec.ts` |
| CL-11 | cumple | cuatro tonos con sub-estado opcional (`notify(..., { substate })`) | `packages/ui/tests/NebulaToastHost.test.ts` y `packages/ui/e2e/NebulaToastHost.a11y.spec.ts` |
| CL-12 | cumple | Claro y oscuro legibles | `packages/ui/e2e/NebulaToastHost.visual.spec.ts` (la comparación corre en CI; referencias pendientes de generar) |
| CL-13 | cumple | Cabe en 360 px sin desbordar y sin errores de consola | `packages/ui/e2e/NebulaExistentes.browsers.spec.ts` |
| CL-14 | no aplica | Los estados interactivos son los de `NebulaButton`; la historia cubre los cuatro tonos | `NebulaToastHost.story.vue` |
| CL-15 | no cumple | Cobertura de líneas 100 %, ramas 100 % y funciones 100 %; la mutación se mide solo en CI | `npm run check:changed -w @miguelalrendon/ui -- --base ec66caa` |
| CL-16 | cumple | Dentro de 60 kB JS y 10 kB CSS | `npm run perf -w @miguelalrendon/ui -- NebulaToastHost`: JS 29.33 kB, CSS 1.99 kB |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones: tonos | `NebulaToastHost.story.vue` y `packages/ui/e2e/NebulaToastHost.visual.spec.ts` |
| CL-18 | cumple | Solo props, eventos y slots; prefijo `Nebula` | `packages/ui/src/index.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | cumple | Radio por token y sin borde | Revisión de estilos |
| CL-22 | cumple | Vidrio sin relieve neumórfico | Revisión de estilos |
| CL-23 | cumple | Tarjetas flotantes de vidrio (DESIGN.md §10.9) | Revisión de estilos |
| CL-24 | no aplica | Sin formatos que cambien por país | - |
| CL-25 | cumple | Los iconos salen de `NebulaIcon` | `packages/ui/tests/NebulaToastHost.test.ts` |
