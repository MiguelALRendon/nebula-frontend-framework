# Registro de validación: <componente>

| Campo | Valor |
|---|---|
| Componente | NButton (piloto) |
| Hito | HITO-003 |
| Fecha | 2026-12-05 |
| Veredicto | pendiente: validación del checklist no ejecutada en este increment |

## Resultado por criterio

Resultado: cumple, no cumple o no aplica (con motivo). La evidencia es un comando o una captura. Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-01 | pendiente | sin validar contra el checklist | |
| CL-02 | pendiente | sin validar contra el checklist | |
| CL-03 | pendiente | sin validar contra el checklist | |
| CL-04 | pendiente | sin validar contra el checklist | |
| CL-05 | pendiente | sin validar contra el checklist | |
| CL-06 | pendiente | sin validar contra el checklist | |
| CL-07 | pendiente | sin validar contra el checklist | |
| CL-08 | pendiente | sin validar contra el checklist | |
| CL-09 | pendiente | sin validar contra el checklist | |
| CL-10 | pendiente | sin validar contra el checklist | |
| CL-11 | pendiente | sin validar contra el checklist | |
| CL-12 | pendiente | sin validar contra el checklist | |
| CL-13 | pendiente | sin validar contra el checklist | |
| CL-14 | pendiente | sin validar contra el checklist | |
| CL-15 | pendiente | sin validar contra el checklist | |
| CL-16 | pendiente | sin validar contra el checklist | |
| CL-17 | pendiente | sin validar contra el checklist | |
| CL-18 | pendiente | sin validar contra el checklist | |
| CL-19 | pendiente | sin validar contra el checklist | |
| CL-20 | pendiente | sin validar contra el checklist | |
| CL-21 | pendiente | sin validar contra el checklist | |
| CL-22 | pendiente | sin validar contra el checklist | |
| CL-23 | pendiente | sin validar contra el checklist | |
| CL-24 | pendiente | sin validar contra el checklist | |
| CL-25 | pendiente | sin validar contra el checklist | |

## Evidencia del Increment 2

- Historia: `packages/ui/src/components/NButton.story.vue` con seis estados.
- Regresión visual: `npm run test:visual -w @nebula/ui` (48 capturas locales, no versionadas).
- Navegadores: `npm run test:browsers -w @nebula/ui`.

## Evidencia del Increment 3

- Auditoría automática: `npm run test:a11y -w @nebula/ui` (axe con WCAG 2.2 AA, contraste medido, foco, teclado, etiqueta accesible y movimiento reducido).
- Revisión manual: guion en [auditoría con lector de pantalla](../auditoria-lector-pantalla.md).

Auditoria WCAG 2.2 AA: pendiente
