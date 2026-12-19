# Registro de validación: NebulaButton

| Campo | Valor |
|---|---|
| Componente | NebulaButton (piloto) |
| Hito | HITO-003, evaluado en HITO-005 |
| Fecha | 2026-12-07 |
| Veredicto | cumple los criterios verificables, incluido CL-18 desde el renombrado de HITO-019; falta la firma de la auditoría con lector de pantalla (AC-055.1) |

Auditoria WCAG 2.2 AA: pendiente

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). La evidencia es un comando o una captura. Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@nebulafrw/tokens`; el ancho del anillo de foco pasa a `--focus-w` | `node scripts/check-vue-styles.mjs --base HEAD` |
| CL-02 | cumple | Altura desde `--h-control`, `--h-control-sm` y `--h-control-lg`; padding proporcional | `packages/ui/e2e/NebulaButton.density.spec.ts` (compacto menor que cómodo) |
| CL-03 | cumple | Los 10 botones de cada estado miden al menos 24 px en ambos modos | `packages/ui/e2e/NebulaButton.density.spec.ts` y `packages/ui/e2e/NebulaButton.browsers.spec.ts` |
| CL-04 | cumple | Texto 4.5:1 en los 6 estados y foco 3:1 medidos en Chromium y Firefox. Contorno `--ring-primary` en bordered y filled principal: `.v-bordered:not(.danger)` 4.25 claro / 7.36 oscuro; `.v-bordered.danger` 3.61 claro / 5.54 oscuro; `.v-filled:not(.danger)` 4.25 claro / 7.36 oscuro. El filled de peligro se delimita por su relleno: 6.56 a 8.48:1 en claro y 7.46 a 12.56:1 en oscuro contra el fondo; en oscuro su degradado pasa a `--error-fg` → `--error-ic` y el texto mide 6.27:1 como mínimo en cargando compacto (antes 4.47 en Firefox). Bordered de peligro con `--ring-error` (fila `.v-bordered.danger`) | `packages/ui/e2e/NebulaButton.a11y.spec.ts` (axe, contraste y `ringSuite`) |
| CL-05 | cumple | Botón nativo: Tab enfoca, Enter y Espacio disparan el clic; anillo de foco medido | `packages/ui/e2e/NebulaButton.a11y.spec.ts` |
| CL-06 | cumple | Cargando con isotipo, `aria-busy` y texto; peligro con texto propio («Eliminar») además del tono | `packages/ui/tests/NebulaButton.test.ts` (cargando) e historias |
| CL-07 | cumple | Transiciones de 0,001 ms con movimiento reducido | `packages/ui/e2e/NebulaButton.a11y.spec.ts` (movimiento reducido) |
| CL-08 | cumple | El botón de solo icono expone `aria-label`; sin etiqueta axe lo marca (fixture de sabotaje) | `packages/ui/e2e/NebulaButton.a11y.spec.ts` (`button-name`) y `packages/ui/tests/NebulaButton.test.ts` |
| CL-09 | cumple | El único texto interno, el nombre del cargador, sale del diccionario (`nebula.button.loading`: «Cargando» / «Loading») | `packages/ui/tests/NebulaButton.test.ts` (español e inglés) |
| CL-10 | no aplica | Sin cifras | - |
| CL-11 | no aplica | Peligro es una variante de acción, no un estado de negocio | - |
| CL-12 | cumple | Claro y oscuro legibles | `packages/ui/e2e/NebulaButton.visual.spec.ts` con las 8 combinaciones (referencias locales de Chromium y Firefox) |
| CL-13 | cumple | Sin desbordamiento a 360 px | `packages/ui/e2e/NebulaButton.browsers.spec.ts` (360 px) |
| CL-14 | cumple | Reposo, hover, presionado, foco, deshabilitado y cargando; ninguna operación depende del hover | `NebulaButton.story.vue` y `packages/ui/e2e/NebulaButton.visual.spec.ts` |
| CL-15 | cumple | Umbrales 80 % y 60 % | Vitest v8: 100 % de líneas, ramas, funciones y sentencias; Stryker: 100 % |
| CL-16 | cumple | Dentro de 60 kB JS y 10 kB CSS | `npm run perf -w @nebulafrw/ui -- NebulaButton`: JS 15.15 kB, CSS 1.41 kB |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones | `NebulaButton.visual.spec.ts` y `NebulaButton.story.vue` |
| CL-18 | cumple | Agnóstico del dominio (solo props y slot) y con el prefijo `Nebula` desde el renombrado de HITO-019, sin alias | `packages/ui/src/index.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | cumple | Con texto en cápsula (`--r-pill`), solo icono circular, 0 bordes estructurales | `packages/ui/tests/NebulaButton.test.ts` (geometría) |
| CL-22 | cumple | Elevado en reposo, hundido al presionar y al cargar | Revisión de estilos e historias |
| CL-23 | no aplica | No es superficie flotante | - |
| CL-24 | no aplica | Sin formato regional | - |
| CL-25 | cumple | Iconos por `NebulaIcon` del registro; sustituir `plus` con `registerIcons` cambia el dibujado | `packages/ui/tests/NebulaButton.test.ts` (registerIcons) |

## Evidencia previa

- Historia: `packages/ui/src/components/NebulaButton.story.vue` con seis estados.
- Revisión manual: guion en [auditoría con lector de pantalla](../auditoria-lector-pantalla.md).

## Densidad (HITO-019, incremento 2)

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-02 | cumple | alturas de `--h-control`, `--h-control-sm` y `--h-control-lg`; sin medidas fijas | `packages/ui/tests/NebulaButton.test.ts` |
