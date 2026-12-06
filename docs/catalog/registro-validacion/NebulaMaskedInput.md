# Registro de validación: NebulaMaskedInput

| Campo | Valor |
|---|---|
| Componente | NebulaMaskedInput |
| Hito | HITO-004 |
| Fecha | 2026-12-06 |
| Veredicto | no se acepta todavía: CL-04 queda abierto por el contorno neumórfico (límite declarado); el resto de los criterios verificables cumple; la auditoría con lector de pantalla (AC-055.1) y las referencias de capturas de CI siguen pendientes |

Auditoria WCAG 2.2 AA: pendiente

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). La evidencia es un comando o una captura. Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | cumple | Solo variables de `@nebula/tokens` | `node scripts/check-vue-styles.mjs --base HEAD` y grep de C12 sin coincidencias |
| CL-02 | cumple | Alturas desde `--h-control` y `--sp-*` | `packages/ui/e2e/NebulaMaskedInput.density.spec.ts` mide ambos modos |
| CL-03 | cumple | Objetivos de al menos 24x24 px (`--tap`) | `packages/ui/e2e/NebulaMaskedInput.density.spec.ts` |
| CL-04 | no cumple | Texto, iconos y anillo de foco medidos (cumplen); el contorno neumórfico del campo y de sus botones se define por sombra y queda bajo 3:1 contra el fondo (límite declarado, pendiente de decisión de diseño: `NCheckbox` y los tokens `--inset` y `--elev-*` no se cambian en este hito) | `packages/ui/e2e/NebulaMaskedInput.a11y.spec.ts` (axe y contraste medido en claro y oscuro) |
| CL-05 | cumple | Teclado completo | `packages/ui/e2e/NebulaMaskedInput.a11y.spec.ts` (Tab, flechas, Space/Enter y anillo medido) |
| CL-06 | cumple | Error con icono, texto y anillo de error; éxito con icono y texto «Formato válido» (`role=status`) | Historias por estado en `NebulaMaskedInput.story.vue` |
| CL-07 | cumple | Transiciones de 0,001 ms con movimiento reducido | `packages/ui/e2e/NebulaMaskedInput.a11y.spec.ts` (movimiento reducido) |
| CL-08 | no aplica | Sin controles de solo icono | - |
| CL-09 | cumple | Avisos de formato incompleto, inválido y de dígito verificador del diccionario | `packages/ui/tests/NebulaMaskedInput.test.ts` (diccionario es, en y eco) |
| CL-10 | no aplica | Sin cifras ni importes | - |
| CL-11 | no aplica | Sin estados de negocio | - |
| CL-12 | cumple | Claro y oscuro legibles | `packages/ui/e2e/NebulaMaskedInput.visual.spec.ts` con las 8 combinaciones |
| CL-13 | cumple | Sin desbordamiento horizontal | `packages/ui/e2e/NebulaMaskedInput.browsers.spec.ts` a 360 px |
| CL-14 | cumple | Historias de reposo/vacío, hover, presionado, foco y deshabilitado con gestos reales de Playwright, parcial, inválido y completo | Historias y `packages/ui/e2e/NebulaMaskedInput.visual.spec.ts` |
| CL-15 | cumple | Umbrales 80 % y 60 % por archivo | Vitest v8: líneas 100 %, ramas 96.29 %; Stryker: 92.73 % (y mask.ts 84.16 %, maskPresets.ts 92.97 % en sus utilidades) |
| CL-16 | cumple | Dentro de 60 kB JS y 10 kB CSS | `npm run perf -w @nebula/ui -- NebulaMaskedInput`: JS 15.18 kB, CSS 0.59 kB |
| CL-17 | cumple | Historia con la matriz de 8 combinaciones | `packages/ui/e2e/NebulaMaskedInput.visual.spec.ts` y `NebulaMaskedInput.story.vue` |
| CL-18 | cumple | Solo props, slots y eventos; prefijo `Nebula` | `packages/ui/src/index.ts` |
| CL-19 | no aplica | No es NebulaPagination | - |
| CL-20 | no aplica | No es NebulaCounterBadge | - |
| CL-21 | cumple | Radios por token, 0 bordes estructurales | Revisión de estilos |
| CL-22 | cumple | Neumorfismo solo en interactivos; contenedores planos | Revisión de estilos |
| CL-23 | no aplica | No es una superficie flotante | - |
| CL-24 | cumple | `phone` usa la máscara del formato regional (mx, us, ca y `test-fr`); región desconocida cae a mx | `packages/ui/tests/NebulaMaskedInput.test.ts` (mx, us, ca y `test-de`) |
| CL-25 | cumple | `error` y `success` de la validación; funciona sin AnimateIcons | `packages/ui/tests/NebulaMaskedInput.test.ts` (con y sin registro ampliado) |
