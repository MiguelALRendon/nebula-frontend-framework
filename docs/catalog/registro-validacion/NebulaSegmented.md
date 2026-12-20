# Registro de validación: NebulaSegmented

| Campo | Valor |
|---|---|
| Componente | NebulaSegmented |
| Hito | HITO-019, incremento 3 |
| Fecha | 2026-12-19 |
| Veredicto | no cumple CL-15 (mutación pendiente de CI); la revisión con lector de pantalla (AC-055.1) y las referencias de capturas de CI siguen pendientes |

Auditoria WCAG 2.2 AA: automática (axe, contraste medido, teclado y movimiento reducido) en verde; revisión con lector de pantalla pendiente

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@miguelalrendon/tokens` | `node scripts/check-vue-styles.mjs --base ec66caa` |
| CL-02 | cumple | segmentos de `--h-seg` (34 px cómodo, 28 px compacto) | `packages/ui/tests/NebulaSegmented.test.ts` y `packages/ui/e2e/NebulaSegmented.a11y.spec.ts` |
| CL-03 | cumple | 24 px como mínimo en ambos ejes | `packages/ui/tests/NebulaSegmented.test.ts` y `packages/ui/e2e/NebulaSegmented.a11y.spec.ts` |
| CL-04 | cumple | Texto 4.5:1 y anillo de foco 3:1, también en el segmento elegido (`--link-strong`, antes 2.5:1) | `packages/ui/e2e/NebulaSegmented.a11y.spec.ts` (elegido y no elegido) |
| CL-05 | cumple | Tab enfoca con anillo visible; Espacio y Enter eligen el segmento | `packages/ui/e2e/NebulaSegmented.a11y.spec.ts` (`keyboardToggleSuite`) |
| CL-06 | cumple | `aria-checked` y fondo elevado además del color | `packages/ui/tests/NebulaSegmented.test.ts` y `packages/ui/e2e/NebulaSegmented.a11y.spec.ts` |
| CL-07 | cumple | Sin transiciones con movimiento reducido; la transición ya no incluye el contorno de foco | `packages/ui/e2e/NebulaSegmented.a11y.spec.ts` (`reducedMotionSuite`) |
| CL-08 | cumple | Cada segmento lleva `aria-label` | `packages/ui/e2e/NebulaSegmented.a11y.spec.ts` |
| CL-09 | no aplica | Las etiquetas las aporta el llamador | `packages/ui/tests/NebulaSegmented.test.ts` |
| CL-10 | no aplica | sin cifras | `packages/ui/tests/NebulaSegmented.test.ts` y `packages/ui/e2e/NebulaSegmented.a11y.spec.ts` |
| CL-11 | no aplica | sin estados de negocio | `packages/ui/tests/NebulaSegmented.test.ts` y `packages/ui/e2e/NebulaSegmented.a11y.spec.ts` |
| CL-12 | cumple | Claro y oscuro legibles | `packages/ui/e2e/NebulaSegmented.visual.spec.ts` (la comparación corre en CI; referencias pendientes de generar) |
| CL-13 | cumple | Cabe en 360 px sin desbordar y sin errores de consola | `packages/ui/e2e/NebulaExistentes.browsers.spec.ts` |
| CL-14 | cumple | Iconos, texto, hover, presionado, foco y deshabilitado (todo el grupo con `disabled` y `aria-disabled`, o una opción con `disabled`; `--op-disabled`, sin hover, fuera del orden de Tab) | `NebulaSegmented.story.vue`, `packages/ui/tests/NebulaSegmented.test.ts` y `packages/ui/e2e/NebulaSegmented.a11y.spec.ts` |
| CL-15 | no cumple | Cobertura de líneas 100 %, ramas 100 % y funciones 100 %; la mutación se mide solo en CI | `npm run check:changed -w @miguelalrendon/ui -- --base ec66caa` |
| CL-16 | cumple | Dentro de 60 kB JS y 10 kB CSS | `npm run perf -w @miguelalrendon/ui -- NebulaSegmented`: JS 12.38 kB, CSS 0.48 kB |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones: iconos, texto, hover, presionado, foco, deshabilitado, opcion-deshabilitada | `NebulaSegmented.story.vue` y `packages/ui/e2e/NebulaSegmented.visual.spec.ts` |
| CL-18 | cumple | Solo props, eventos y slots; prefijo `Nebula` | `packages/ui/src/index.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | cumple | Cápsulas por `--r-pill` | Revisión de estilos |
| CL-22 | cumple | Riel hundido y segmento elegido elevado | Revisión de estilos |
| CL-23 | no aplica | No es flotante | Revisión de estilos |
| CL-24 | no aplica | Sin formatos que cambien por país | - |
| CL-25 | cumple | Los iconos salen de `NebulaIcon` | `packages/ui/tests/NebulaSegmented.test.ts` |
