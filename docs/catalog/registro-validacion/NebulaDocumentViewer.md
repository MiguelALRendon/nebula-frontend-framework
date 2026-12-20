# Registro de validación: NebulaDocumentViewer

| Campo | Valor |
|---|---|
| Componente | NebulaDocumentViewer |
| Hito | HITO-016 |
| Fecha | 2026-12-18 |
| Veredicto | no cumple CL-15 (mutación pendiente de CI); la revisión con lector de pantalla (AC-055.1) y las referencias de capturas de CI siguen pendientes |

Auditoria WCAG 2.2 AA: pendiente

Limitaciones declaradas (ADR 0022): solo PDF; el texto de la página va en un contenedor solo para lectores y un PDF escaneado, sin capa de texto, no tiene alternativa textual (el visor lo declara con «Esta página no tiene texto disponible»); `pdfjs-dist` y su worker no se miden con límite; WebKit se verifica en CI.

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). La evidencia es un comando o una captura. Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@miguelalrendon/tokens` | `node scripts/check-vue-styles.mjs --base 7a3477b` |
| CL-02 | cumple | Barra y botones desde `--h-control*` y `--sp-*` | `packages/ui/e2e/NebulaDocumentViewer.density.spec.ts` |
| CL-03 | cumple | Los botones de página miden al menos 24×24 px en cómodo y compacto | `packages/ui/e2e/NebulaDocumentViewer.density.spec.ts` |
| CL-04 | cumple | Texto 4.5:1 e iconos 3:1 en claro y oscuro | `packages/ui/e2e/NebulaDocumentViewer.a11y.spec.ts` |
| CL-05 | cumple | Región con `tabindex="0"`, botones nativos y teclas ←, →, RePág, AvPág, Inicio y Fin; el foco pasa a la región si el botón enfocado se deshabilita | `packages/ui/e2e/NebulaDocumentViewer.a11y.spec.ts` |
| CL-06 | cumple | El error lleva icono, texto y tono de error (`NebulaAlert`) | `packages/ui/tests/NebulaDocumentViewer.test.ts` |
| CL-07 | cumple | Sin animaciones; las transiciones se anulan con movimiento reducido por la regla global de `base.css` | `packages/ui/e2e/NebulaDocumentViewer.visual.spec.ts` y regla global de `base.css` |
| CL-08 | cumple | Los botones Anterior y Siguiente de solo icono tienen etiqueta accesible | `packages/ui/e2e/NebulaDocumentViewer.a11y.spec.ts` |
| CL-09 | cumple | Textos del diccionario es y en (`nebula.documentviewer.*`) | `packages/ui/tests/NebulaDocumentViewer.test.ts` |
| CL-10 | cumple | «Página X de Y» con `.n-num` | `packages/ui/tests/NebulaDocumentViewer.test.ts` |
| CL-11 | no aplica | No usa estados de negocio; el aviso usa el tono de error | - |
| CL-12 | cumple | Claro y oscuro legibles | `packages/ui/e2e/NebulaDocumentViewer.a11y.spec.ts`; la comparación visual corre en CI (referencias pendientes de generar) |
| CL-13 | cumple | Sin desbordamiento a 320 px, con textos sin espacios | `packages/ui/e2e/NebulaDocumentViewer.a11y.spec.ts` (`narrowSuite` y `textOverflowSuite`) |
| CL-14 | cumple | Reposo, foco, deshabilitado en los extremos, cargando y error | `packages/ui/tests/NebulaDocumentViewer.test.ts` |
| CL-15 | no cumple | Cobertura 100 % en líneas, 87.91 % en ramas, 100 % en funciones y 96.02 % en sentencias; la mutación se mide solo en CI | `npm run check:changed -w @miguelalrendon/ui -- --base 7a3477b` |
| CL-16 | cumple | La entrada estática cumple 60 kB y 10 kB: JS 25.54 kB y CSS 1.92 kB gzip; el fragmento diferido de `pdfjs-dist` (147.42 kB gzip) y el worker (378.11 kB gzip) se miden sin límite (ADR 0022) | `npm run perf -w @miguelalrendon/ui -- NebulaDocumentViewer` |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones | `packages/ui/e2e/NebulaDocumentViewer.visual.spec.ts` y `NebulaDocumentViewer.story.vue` |
| CL-18 | cumple | Solo props, eventos, slots y servicio; prefijo `Nebula` | `packages/ui/src/entries/document-viewer.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | cumple | Radios por token y 0 bordes estructurales | Revisión de estilos |
| CL-22 | cumple | Contenedor plano; solo lo interactivo lleva relieve | Revisión de estilos |
| CL-23 | no aplica | No flota | - |
| CL-24 | no aplica | Los dígitos son los mismos en México, Estados Unidos y Canadá (AC-070.1) | - |
| CL-25 | cumple | Iconos `left`, `right` y de alerta del registro Lucide | `packages/ui/tests/icons.test.ts` |
