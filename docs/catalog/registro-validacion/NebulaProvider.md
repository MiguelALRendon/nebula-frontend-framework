# Registro de validación: NebulaProvider

| Campo | Valor |
|---|---|
| Componente | NebulaProvider |
| Hito | HITO-019, incremento 2 |
| Fecha | 2026-12-19 |
| Veredicto | parcial: solo densidad, cifras y estados; el resto de criterios lo completa el incremento 3 |

Auditoria WCAG 2.2 AA: pendiente

## Densidad, cifras y estados (US-048)

Resultado: cumple, no cumple o no aplica (con motivo). Los criterios están en el [checklist](../checklist-validacion-componentes.md).

| Criterio | Resultado | Motivo | Evidencia |
|---|---|---|---|
| CL-02 | cumple | expone la densidad como prop `density` y la refleja en `data-density` del documento | `packages/ui/tests/NebulaProvider.test.ts` y `packages/ui/e2e/NebulaProvider.a11y.spec.ts` |
| CL-03 | no aplica | no pinta controles | `packages/ui/tests/NebulaProvider.test.ts` y `packages/ui/e2e/NebulaProvider.a11y.spec.ts` |
| CL-06 | no aplica | sin estados | `packages/ui/tests/NebulaProvider.test.ts` y `packages/ui/e2e/NebulaProvider.a11y.spec.ts` |
| CL-10 | no aplica | sin cifras | `packages/ui/tests/NebulaProvider.test.ts` y `packages/ui/e2e/NebulaProvider.a11y.spec.ts` |
| CL-11 | no aplica | sin estados | `packages/ui/tests/NebulaProvider.test.ts` y `packages/ui/e2e/NebulaProvider.a11y.spec.ts` |
