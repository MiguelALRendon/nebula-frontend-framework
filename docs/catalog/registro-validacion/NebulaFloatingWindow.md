# Registro de validación: NebulaFloatingWindow

| Campo | Valor |
|---|---|
| Componente | NebulaFloatingWindow |
| Hito | HITO-005 (deuda TD-22) |
| Fecha | 2026-12-12 |
| Veredicto | cumple los criterios verificables; la auditoría con lector de pantalla (AC-055.1) y las referencias de capturas de CI siguen pendientes |

Auditoria WCAG 2.2 AA: pendiente

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). La evidencia es un comando o una captura. Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@miguelalrendon/tokens` | `node scripts/check-vue-styles.mjs --base e5cda99` |
| CL-02 | cumple | Espaciados desde `--sp-*` y botón de cierre desde `--h-control-sm` | `packages/ui/e2e/NebulaFloatingWindow.density.spec.ts` |
| CL-03 | cumple | Botones de la ventana de al menos 24x24 px | `packages/ui/e2e/NebulaFloatingWindow.density.spec.ts` |
| CL-04 | cumple | Título y texto 4.5:1, icono 3:1 y anillo de foco medidos | `packages/ui/e2e/NebulaFloatingWindow.a11y.spec.ts` |
| CL-05 | cumple | El foco entra, Tab no sale, Escape cierra y devuelve el foco | `packages/ui/e2e/NebulaFloatingWindow.a11y.spec.ts` y `packages/ui/tests/overlays.test.ts` |
| CL-06 | no aplica | Sin estados de negocio | - |
| CL-07 | cumple | Sin transiciones con movimiento reducido | `packages/ui/e2e/NebulaFloatingWindow.a11y.spec.ts` |
| CL-08 | cumple | El botón de cierre es solo icono con `aria-label` del diccionario | `packages/ui/tests/overlays.test.ts` y axe |
| CL-09 | cumple | «Cerrar ventana» y «Close window» salen del diccionario | `packages/ui/tests/overlays.test.ts` |
| CL-10 | no aplica | Sin cifras | - |
| CL-11 | no aplica | Sin estados de negocio | - |
| CL-12 | cumple | Claro y oscuro legibles | `packages/ui/e2e/NebulaFloatingWindow.visual.spec.ts` con las 8 combinaciones (la comparación corre en CI; referencias pendientes de generar) |
| CL-13 | cumple | Sin desbordamiento a 360 px | `packages/ui/e2e/NebulaFloatingWindow.browsers.spec.ts` |
| CL-14 | cumple | Cerrado, abierto y con pie; se arrastra por la cabecera y se redimensiona | `NebulaFloatingWindow.story.vue` y `NebulaFloatingWindow.browsers.spec.ts` |
| CL-15 | cumple | Umbrales 80 % y 60 % por archivo | `npm run check:changed -w @miguelalrendon/ui -- --base e5cda99` |
| CL-16 | cumple | Dentro de 60 kB JS y 10 kB CSS | `npm run perf -w @miguelalrendon/ui -- NebulaFloatingWindow`: JS 17.94 kB, CSS 1.83 kB |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones | `NebulaFloatingWindow.visual.spec.ts` y `NebulaFloatingWindow.story.vue` |
| CL-18 | cumple | Solo props, eventos y slots; prefijo `Nebula` | `packages/ui/src/index.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | cumple | Radios por token, 0 bordes estructurales | Revisión de estilos |
| CL-22 | cumple | Botones con relieve; la superficie es de vidrio | Revisión de estilos |
| CL-23 | cumple | Superficie flotante de vidrio con sombra de modal | Revisión de estilos |
| CL-24 | no aplica | Sin fechas, importes ni números con formato regional | - |
| CL-25 | cumple | `close` del registro vía `NebulaButton` | `packages/ui/tests/overlays.test.ts` |

## Densidad (HITO-019, incremento 2)

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-02 | cumple | mismo marco que NebulaDialog (`WindowFrame`); móvil en 720 px | `packages/ui/tests/NebulaFloatingWindow.test.ts` |
