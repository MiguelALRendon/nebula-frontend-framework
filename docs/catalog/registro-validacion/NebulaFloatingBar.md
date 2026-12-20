# Registro de validación: NebulaFloatingBar

| Campo | Valor |
|---|---|
| Componente | NebulaFloatingBar |
| Hito | HITO-019, incremento 3 |
| Fecha | 2026-12-19 |
| Veredicto | no cumple CL-15 (mutación pendiente de CI); la revisión con lector de pantalla (AC-055.1) y las referencias de capturas de CI siguen pendientes |

Auditoria WCAG 2.2 AA: automática (axe, contraste medido, teclado y movimiento reducido) en verde; revisión con lector de pantalla pendiente

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@miguelalrendon/tokens` | `node scripts/check-vue-styles.mjs --base ec66caa` |
| CL-02 | cumple | alto mínimo de `--h-control` y relleno de `--sp-*` | `packages/ui/tests/NebulaFloatingBar.test.ts` y `packages/ui/e2e/NebulaFloatingBar.a11y.spec.ts` |
| CL-03 | cumple | el contenido aporta sus propios botones de `--h-control-sm` | `packages/ui/tests/NebulaFloatingBar.test.ts` y `packages/ui/e2e/NebulaFloatingBar.a11y.spec.ts` |
| CL-04 | cumple | Texto y botones 4.5:1 y 3:1 sobre el vidrio en claro y oscuro; axe sobre la barra teletransportada | `packages/ui/e2e/NebulaFloatingBar.a11y.spec.ts` (`teleportedAxeSuite`) |
| CL-05 | cumple | Los botones del slot se alcanzan con Tab; la barra es `role="toolbar"` con nombre | `packages/ui/e2e/NebulaFloatingBar.a11y.spec.ts` |
| CL-06 | no aplica | no comunica estados | `packages/ui/tests/NebulaFloatingBar.test.ts` y `packages/ui/e2e/NebulaFloatingBar.a11y.spec.ts` |
| CL-07 | cumple | La entrada se reduce con movimiento reducido (regla global de `base.css`) | `packages/ui/e2e/NebulaFloatingBar.a11y.spec.ts` (matriz de ocho combinaciones con movimiento reducido) |
| CL-08 | cumple | La barra se nombra con «Acciones sobre la selección» del diccionario | `packages/ui/e2e/NebulaFloatingBar.a11y.spec.ts` |
| CL-09 | cumple | El nombre accesible sale del diccionario (`nebula.floatingbar.label`) | `packages/ui/tests/hito019Textos.test.ts` y `packages/ui/tests/NebulaFloatingBar.test.ts` |
| CL-10 | no aplica | sin cifras propias | `packages/ui/tests/NebulaFloatingBar.test.ts` y `packages/ui/e2e/NebulaFloatingBar.a11y.spec.ts` |
| CL-11 | no aplica | sin estados | `packages/ui/tests/NebulaFloatingBar.test.ts` y `packages/ui/e2e/NebulaFloatingBar.a11y.spec.ts` |
| CL-12 | cumple | Claro y oscuro legibles | `packages/ui/e2e/NebulaFloatingBar.visual.spec.ts` (la comparación corre en CI; referencias pendientes de generar) |
| CL-13 | cumple | Cabe en 360 px sin desbordar y sin errores de consola | `packages/ui/e2e/NebulaExistentes.browsers.spec.ts` |
| CL-14 | no aplica | Es un contenedor; los estados de sus botones son los de `NebulaButton`. Las historias cubren visible y varios botones | `NebulaFloatingBar.story.vue` |
| CL-15 | no cumple | Cobertura de líneas 100 %, ramas 100 % y funciones 100 %; la mutación se mide solo en CI | `npm run check:changed -w @miguelalrendon/ui -- --base ec66caa` |
| CL-16 | cumple | Dentro de 60 kB JS y 10 kB CSS | `npm run perf -w @miguelalrendon/ui -- NebulaFloatingBar`: JS 14.76 kB, CSS 0.39 kB |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones: visible, varios-botones | `NebulaFloatingBar.story.vue` y `packages/ui/e2e/NebulaFloatingBar.visual.spec.ts` |
| CL-18 | cumple | Solo props, eventos y slots; prefijo `Nebula` | `packages/ui/src/index.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | cumple | Cápsula por `--r-pill` | Revisión de estilos |
| CL-22 | cumple | La barra no es neumórfica; sus botones sí | Revisión de estilos |
| CL-23 | cumple | Barra flotante de vidrio (DESIGN.md §6.1) | Revisión de estilos |
| CL-24 | no aplica | Sin formatos que cambien por país | - |
| CL-25 | no aplica | Sin iconos propios | `packages/ui/tests/NebulaFloatingBar.test.ts` |
