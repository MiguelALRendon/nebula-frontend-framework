# Registro de validación: NebulaSwitch

| Campo | Valor |
|---|---|
| Componente | NebulaSwitch |
| Hito | HITO-019, incremento 3 |
| Fecha | 2026-12-19 |
| Veredicto | no cumple CL-15 (mutación pendiente de CI); la revisión con lector de pantalla (AC-055.1) y las referencias de capturas de CI siguen pendientes |

Auditoria WCAG 2.2 AA: automática (axe, contraste medido, teclado y movimiento reducido) en verde; revisión con lector de pantalla pendiente

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@miguelalrendon/tokens` | `node scripts/check-vue-styles.mjs --base ec66caa` |
| CL-02 | cumple | pista de `--sw-w` por `--sw-h` (56 por 32 px cómodo, 44 por 24 px compacto) | `packages/ui/tests/NebulaSwitch.test.ts` y `packages/ui/e2e/NebulaSwitch.a11y.spec.ts` |
| CL-03 | cumple | 24 por 24 px como mínimo (`--tap`) | `packages/ui/tests/NebulaSwitch.test.ts` y `packages/ui/e2e/NebulaSwitch.a11y.spec.ts` |
| CL-04 | cumple | Riel y perilla 3:1 (`--ring-control`) en claro y oscuro | `packages/ui/e2e/NebulaSwitch.a11y.spec.ts` |
| CL-05 | cumple | Tab enfoca con anillo visible y Espacio cambia `aria-checked` | `packages/ui/e2e/NebulaSwitch.a11y.spec.ts` (`keyboardToggleSuite`) |
| CL-06 | cumple | `aria-checked` y posición del pulgar además del color | `packages/ui/tests/NebulaSwitch.test.ts` y `packages/ui/e2e/NebulaSwitch.a11y.spec.ts` |
| CL-07 | cumple | Sin transiciones con movimiento reducido | `packages/ui/e2e/NebulaSwitch.a11y.spec.ts` (`reducedMotionSuite`) |
| CL-08 | cumple | `aria-label` con la etiqueta del llamador | `packages/ui/e2e/NebulaSwitch.a11y.spec.ts` |
| CL-09 | no aplica | La etiqueta la aporta el llamador | `packages/ui/tests/NebulaSwitch.test.ts` |
| CL-10 | no aplica | sin cifras | `packages/ui/tests/NebulaSwitch.test.ts` y `packages/ui/e2e/NebulaSwitch.a11y.spec.ts` |
| CL-11 | no aplica | sin estados de negocio | `packages/ui/tests/NebulaSwitch.test.ts` y `packages/ui/e2e/NebulaSwitch.a11y.spec.ts` |
| CL-12 | cumple | Claro y oscuro legibles | `packages/ui/e2e/NebulaSwitch.visual.spec.ts` (la comparación corre en CI; referencias pendientes de generar) |
| CL-13 | cumple | Cabe en 360 px sin desbordar y sin errores de consola | `packages/ui/e2e/NebulaExistentes.browsers.spec.ts` |
| CL-14 | cumple | Apagado, encendido, deshabilitado, hover, presionado y foco | `NebulaSwitch.story.vue` |
| CL-15 | no cumple | Cobertura de líneas 100 %, ramas 100 % y funciones 100 %; la mutación se mide solo en CI | `npm run check:changed -w @miguelalrendon/ui -- --base ec66caa` |
| CL-16 | cumple | Dentro de 60 kB JS y 10 kB CSS | `npm run perf -w @miguelalrendon/ui -- NebulaSwitch`: JS 0.58 kB, CSS 0.42 kB |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones: apagado, encendido, deshabilitado, hover, presionado, foco | `NebulaSwitch.story.vue` y `packages/ui/e2e/NebulaSwitch.visual.spec.ts` |
| CL-18 | cumple | Solo props, eventos y slots; prefijo `Nebula` | `packages/ui/src/index.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | cumple | Riel cápsula y perilla circular | Revisión de estilos |
| CL-22 | cumple | Elevado en reposo y hundido al presionar | Revisión de estilos |
| CL-23 | no aplica | No es flotante | Revisión de estilos |
| CL-24 | no aplica | Sin formatos que cambien por país | - |
| CL-25 | no aplica | Sin iconos | `packages/ui/tests/NebulaSwitch.test.ts` |
