# Registro de validación: NebulaFormActions

| Campo | Valor |
|---|---|
| Componente | NebulaFormActions |
| Hito | HITO-006 |
| Fecha | 2026-12-13 |
| Veredicto | no se acepta todavía: CL-15 no cumple hasta que CI mida la mutación; el resto de criterios verificables cumple en local; siguen pendientes la auditoría con lector de pantalla (AC-055.1), WebKit (CI) y las referencias de capturas de CI |

Auditoria WCAG 2.2 AA: pendiente

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). La evidencia es un comando o una captura. Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@miguelalrendon/tokens` | `node scripts/check-vue-styles.mjs` |
| CL-02 | cumple | Alto, botones y espaciados desde `--h-row`, `--h-control-sm` y `--sp-*`; compacto mide menos que cómodo | `packages/ui/e2e/NebulaFormActions.density.spec.ts` |
| CL-03 | cumple | Guardar y Cancelar miden al menos 24×24 px en ambas densidades | `packages/ui/e2e/NebulaFormActions.density.spec.ts` |
| CL-04 | cumple | Aviso y texto de botones 4.5:1; icono y anillo de foco 3:1, en las 8 combinaciones | `packages/ui/e2e/NebulaFormActions.a11y.spec.ts` |
| CL-05 | cumple | Guardar y Cancelar se operan con teclado, con anillo visible; la barra no tapa el foco a 800 ni a 360 px | `packages/ui/e2e/NebulaFormActions.a11y.spec.ts` y `packages/ui/e2e/NebulaFormActions.browsers.spec.ts` |
| CL-06 | cumple | El aviso combina icono y texto | `packages/ui/tests/NebulaFormActions.test.ts` |
| CL-07 | cumple | Sin animaciones propias; sin transiciones perceptibles con movimiento reducido | `packages/ui/e2e/NebulaFormActions.a11y.spec.ts` |
| CL-08 | no aplica | Sin controles de solo icono | - |
| CL-09 | cumple | Guardar, Cancelar, aviso y nombre del grupo salen del diccionario es y en | `packages/ui/tests/NebulaFormActions.test.ts` |
| CL-10 | no aplica | No muestra cifras | - |
| CL-11 | no aplica | El aviso de cambios no es un estado de negocio | - |
| CL-12 | cumple | Claro y oscuro legibles | `packages/ui/e2e/NebulaFormActions.visual.spec.ts` con las 8 combinaciones (la comparación corre en CI; referencias pendientes de generar) y `packages/ui/e2e/NebulaFormActions.a11y.spec.ts` |
| CL-13 | cumple | Sin desbordamiento a 360 px; la barra pasa los botones a una segunda fila | `packages/ui/e2e/NebulaFormActions.browsers.spec.ts` |
| CL-14 | cumple | Botones con los estados de `NebulaButton`; la historia cubre limpio, con cambios y guardando (deshabilitado) | `NebulaFormActions.story.vue` |
| CL-15 | no cumple | Cobertura 100 % de líneas y ramas medida en local; la mutación de 60 % se mide en CI y todavía no se ha ejecutado | `npm run check:changed -w @miguelalrendon/ui -- --base HEAD` |
| CL-16 | cumple | Dentro de 60 kB JS y 10 kB CSS | `npm run perf -w @miguelalrendon/ui -- NebulaFormActions`: JS 16.21 kB, CSS 1.58 kB |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones | `NebulaFormActions.story.vue` y `packages/ui/e2e/NebulaFormActions.visual.spec.ts` |
| CL-18 | cumple | Solo props, eventos y slots; prefijo `Nebula` | `packages/ui/src/index.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | cumple | Radio por token, botones en cápsula y sin bordes estructurales | Revisión visual y de estilos |
| CL-22 | cumple | Barra plana; solo los botones llevan relieve | Revisión visual y de estilos |
| CL-23 | cumple | Barra flotante con la superficie de vidrio `.glass` (§6.1); contraste medido | `packages/ui/e2e/NebulaFormActions.a11y.spec.ts` |
| CL-24 | no aplica | No formatea valores | - |
| CL-25 | cumple | `info` del registro vía `NebulaIcon`, sin `registerIcons` | `packages/ui/tests/NebulaFormActions.test.ts` |
