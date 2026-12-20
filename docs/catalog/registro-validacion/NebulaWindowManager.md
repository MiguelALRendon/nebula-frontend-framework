# Registro de validación: NebulaWindowManager

| Campo | Valor |
|---|---|
| Componente | NebulaWindowManager |
| Hito | HITO-013 |
| Fecha | 2026-12-14 |
| Veredicto | no cumple CL-15 (mutación pendiente de CI); la revisión con lector de pantalla (AC-055.1) y las referencias de capturas de CI siguen pendientes |

Auditoria WCAG 2.2 AA: pendiente

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). La evidencia es un comando o una captura. Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@miguelalrendon/tokens` | `node scripts/check-vue-styles.mjs --base f1d33db` |
| CL-02 | cumple | Alturas y espaciados desde `--h-control*` y `--sp-*` | `e2e/NebulaWindowManager.density.spec.ts` |
| CL-03 | cumple | Controles de al menos 24x24 px | `e2e/NebulaWindowManager.density.spec.ts` |
| CL-04 | cumple | Texto 4.5:1, iconos y contornos 3:1 en claro y oscuro | `e2e/NebulaWindowManager.a11y.spec.ts` |
| CL-05 | cumple | Mover con flechas sobre el título, redimensionar con Mayús y flechas, cerrar y retorno de foco; Escape cierra la ventana a pantalla completa o emergente. Menú de la cabecera con mover (izquierda, centro, derecha) y tamaño (pequeño, mediano, grande) como alternativa al arrastre (WCAG 2.5.7) | `e2e/NebulaWindowManager.a11y.spec.ts`, `tests/NebulaWindowManager.test.ts` |
| CL-06 | no aplica | Sin estados semánticos | - |
| CL-07 | cumple | Sin transiciones con movimiento reducido | `e2e/NebulaWindowManager.a11y.spec.ts` |
| CL-08 | cumple | Cerrar, mover y redimensionar nombrados con el título desde el diccionario | axe en `e2e/NebulaWindowManager.a11y.spec.ts` |
| CL-09 | cumple | es y en | `tests/NebulaWindowManager.test.ts` |
| CL-10 | no aplica | Sin cifras | - |
| CL-11 | no aplica | Sin estados de negocio | - |
| CL-12 | cumple | Claro y oscuro; la comparación de capturas corre en CI con referencias pendientes de generar | `e2e/NebulaWindowManager.visual.spec.ts` |
| CL-13 | cumple | Pantalla completa a 320 px sin desbordar | `e2e/NebulaWindowManager.browsers.spec.ts` |
| CL-14 | cumple | Ventana activa con contorno; asa y barra con cursor de arrastre; botones con los estados de `NebulaButton` | `NebulaWindowManager.story.vue` |
| CL-15 | no cumple | Cobertura sobre 80 %; la mutación se mide solo en CI | `npm run check:changed -w @miguelalrendon/ui -- --base f1d33db` |
| CL-16 | cumple | Dentro de 60 kB JS y 10 kB CSS | `npm run perf -w @miguelalrendon/ui -- NebulaWindowManager`: None |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones | `NebulaWindowManager.story.vue` |
| CL-18 | cumple | Solo props, eventos y slots; prefijo `Nebula` | `packages/ui/src/index.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | cumple | Radios por token, botones circulares y sin bordes estructurales | Revisión de estilos |
| CL-22 | cumple | Botones con relieve; las ventanas son de vidrio | Captura de revisión y estilos |
| CL-23 | cumple | Vidrio en superficies flotantes | Estilos |
| CL-24 | no aplica | Sin valores regionales | - |
| CL-25 | cumple | Iconos `close` y `grip` del registro | `tests/NebulaWindowManager.test.ts` |
