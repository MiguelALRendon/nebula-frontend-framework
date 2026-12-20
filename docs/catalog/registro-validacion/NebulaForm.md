# Registro de validación: NebulaForm

| Campo | Valor |
|---|---|
| Componente | NebulaForm |
| Hito | HITO-006 |
| Fecha | 2026-12-13 |
| Veredicto | no se acepta todavía: CL-15 no cumple hasta que CI mida la mutación; el resto de criterios verificables cumple en local; siguen pendientes la auditoría con lector de pantalla (AC-055.1), WebKit (CI) y las referencias de capturas de CI |

Auditoria WCAG 2.2 AA: pendiente

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). La evidencia es un comando o una captura. Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@miguelalrendon/tokens` | `node scripts/check-vue-styles.mjs` |
| CL-02 | cumple | Alturas y espaciados heredados de la sección y los controles; compacto mide menos que cómodo | `packages/ui/e2e/NebulaForm.density.spec.ts` |
| CL-03 | cumple | Controles y enlaces del resumen miden al menos 24×24 px en ambas densidades, a 360 y 1280 px | `packages/ui/e2e/NebulaForm.density.spec.ts` |
| CL-04 | cumple | Resumen, errores, encabezados y solo lectura 4.5:1; iconos 3:1, en las 8 combinaciones | `packages/ui/e2e/NebulaForm.a11y.spec.ts` |
| CL-05 | cumple | Recorrido completo con anillo visible; foco al primer inválido; Enter envía una vez y no envía con `saving` | `packages/ui/e2e/NebulaForm.a11y.spec.ts` y `packages/ui/e2e/NebulaForm.browsers.spec.ts` |
| CL-06 | cumple | Errores y resumen combinan icono, texto y color | `packages/ui/tests/NebulaForm.test.ts` |
| CL-07 | cumple | Sin animaciones propias; sin transiciones perceptibles con movimiento reducido | `packages/ui/e2e/NebulaForm.a11y.spec.ts` |
| CL-08 | no aplica | Sin controles propios de solo icono | - |
| CL-09 | cumple | Mensajes de reglas, resumen, sí y no, y marcador de la selección salen del diccionario es y en | `packages/ui/tests/NebulaForm.test.ts` y `packages/ui/tests/externalLabel.test.ts` |
| CL-10 | cumple | Campos numéricos y valores numéricos de solo lectura con cifras tabulares a la derecha | `packages/ui/e2e/NebulaForm.density.spec.ts` |
| CL-11 | no aplica | No muestra estados de negocio | - |
| CL-12 | cumple | Claro y oscuro legibles | `packages/ui/e2e/NebulaForm.visual.spec.ts` con las 8 combinaciones (la comparación corre en CI; referencias pendientes de generar) y `packages/ui/e2e/NebulaForm.a11y.spec.ts` |
| CL-13 | cumple | Una columna y sin desbordamiento a 360 px, también con etiquetas sin espacios | `packages/ui/e2e/NebulaForm.browsers.spec.ts` y `packages/ui/e2e/NebulaForm.density.spec.ts` |
| CL-14 | cumple | Cada control conserva sus estados; la historia cubre simple, secciones, errores, solo lectura, sin saneo y acciones | `NebulaForm.story.vue` |
| CL-15 | no cumple | Cobertura de líneas 100 % y ramas 98 % medida en local; la mutación de 60 % se mide en CI y todavía no se ha ejecutado | `npm run check:changed -w @miguelalrendon/ui -- --base HEAD` |
| CL-16 | cumple | Dentro de 60 kB JS y 10 kB CSS | `npm run perf -w @miguelalrendon/ui -- NebulaForm` |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones | `NebulaForm.story.vue` y `packages/ui/e2e/NebulaForm.visual.spec.ts` |
| CL-18 | cumple | Solo props, eventos y slot; el dominio llega por el esquema; prefijo `Nebula` | `packages/ui/src/index.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | cumple | Radio por token y sin bordes estructurales | Revisión visual y de estilos |
| CL-22 | cumple | Formulario y resumen planos; el relieve es de los controles | Revisión visual y de estilos |
| CL-23 | no aplica | No añade superficies flotantes propias; usa las de sus controles y la barra de acciones | - |
| CL-24 | cumple | Fechas y números de solo lectura en MX, US y CA | `packages/ui/tests/NebulaForm.test.ts` |
| CL-25 | cumple | `warning` del registro vía `NebulaIcon` en el resumen y los errores, sin `registerIcons` | `packages/ui/tests/NebulaForm.test.ts` |
