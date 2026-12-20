# Registro de validación: NebulaTreeSelect

| Campo | Valor |
|---|---|
| Componente | NebulaTreeSelect |
| Hito | HITO-008 |
| Fecha | 2026-12-13 |
| Veredicto | no se acepta todavía: CL-15 no cumple hasta que CI mida la mutación; el resto de criterios verificables cumple en local; siguen pendientes la auditoría con lector de pantalla (AC-055.1), WebKit (CI) y las referencias de capturas de CI |

Auditoria WCAG 2.2 AA: pendiente

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). La evidencia es un comando o una captura. Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@miguelalrendon/tokens` | `node scripts/check-vue-styles.mjs --base eff85d1` |
| CL-02 | cumple | Alturas y espaciados por tokens; compacto mide menos que cómodo | `packages/ui/e2e/NebulaTreeSelect.density.spec.ts` |
| CL-03 | cumple | Objetivos de al menos 24 px | `packages/ui/e2e/NebulaTreeSelect.density.spec.ts` |
| CL-04 | cumple | Texto 4.5:1 y controles e iconos 3:1 en las 8 combinaciones | `packages/ui/e2e/NebulaTreeSelect.a11y.spec.ts` |
| CL-05 | cumple | Combobox con árbol: flecha abajo abre, foco real en el nodo, Escape y Tab cierran | `packages/ui/e2e/NebulaTreeSelect.a11y.spec.ts` |
| CL-06 | cumple | El error lleva icono, texto y color | `packages/ui/tests/NebulaTreeSelect.test.ts` |
| CL-07 | cumple | Respeta la regla global de movimiento reducido | `packages/ui/e2e/NebulaTreeSelect.a11y.spec.ts` |
| CL-08 | cumple | El botón de limpiar lleva etiqueta | `packages/ui/tests/NebulaTreeSelect.test.ts` |
| CL-09 | cumple | Textos propios del diccionario es y en | `packages/ui/tests/NebulaTreeSelect.test.ts` |
| CL-10 | no aplica | No muestra cifras | - |
| CL-11 | no aplica | Sin estados de negocio | - |
| CL-12 | cumple | Claro y oscuro legibles | `packages/ui/e2e/NebulaTreeSelect.visual.spec.ts` con las 8 combinaciones (la comparación corre en CI; referencias pendientes de generar) y `packages/ui/e2e/NebulaTreeSelect.a11y.spec.ts` |
| CL-13 | cumple | Sin desbordamiento a 360 px y ninguna operación se oculta | `packages/ui/e2e/NebulaTreeSelect.browsers.spec.ts` |
| CL-14 | cumple | Cerrado, abierto, con valor, hover, foco, error, deshabilitado y contenedor angosto | `packages/ui/src/components/NebulaTreeSelect.story.vue` |
| CL-15 | no cumple | Cobertura de 80 % cumplida en local; la mutación de 60 % se mide en CI y todavía no se ha ejecutado | `npm run check:changed -w @miguelalrendon/ui -- --base eff85d1` |
| CL-16 | cumple | Dentro de 60 kB JS y 10 kB CSS | `npm run perf -w @miguelalrendon/ui -- NebulaTreeSelect`: JS 26.32 kB, CSS 3.32 kB |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones | `packages/ui/src/components/NebulaTreeSelect.story.vue` y `packages/ui/e2e/NebulaTreeSelect.visual.spec.ts` |
| CL-18 | cumple | Solo props, eventos y slots; prefijo `Nebula` | `packages/ui/src/index.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | cumple | Sin bordes estructurales; radios por token | Revisión visual y de estilos |
| CL-22 | cumple | Campo en relieve que se hunde al abrirse | Revisión visual y de estilos |
| CL-23 | cumple | El panel anclado es de vidrio; en móvil y contenedor angosto usa panel o diálogo modal | Revisión visual y `packages/ui/e2e/NebulaTreeSelect.flow.spec.ts` |
| CL-24 | no aplica | No formatea valores regionales | - |
| CL-25 | cumple | Iconos del registro | `packages/ui/src/components/NebulaTreeSelect.vue` y `npm run typecheck` |
