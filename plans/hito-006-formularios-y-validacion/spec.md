# Spec — HITO-006 Formularios y validación

> QUE y POR QUE. Sin codigo ni el «como». Origen: biblia del proyecto `sistema-diseno-nebula`; propuesta del planner para el agrupamiento.

## Problema

Formulario declarativo con saneo básico por defecto, campo, sección, campo de solo lectura, barra de acciones e indicador de autoguardado.

## Comportamiento esperado

- **US-012 — Formulario declarativo** (FEAT-002): NebulaForm, un formulario declarativo, para generar formularios completos a partir de su configuración, sin armarlos pantalla por pantalla.
- **US-013 — Campo, sección y campo de solo lectura** (FEAT-002): NebulaFormField, NebulaFormSection y NebulaReadonlyField, para dar a cada campo de una pantalla etiqueta, ayuda y error uniformes.
- **US-014 — Acciones del formulario y autoguardado** (FEAT-002): NebulaFormActions y NebulaAutosaveIndicator, para guardar o cancelar cambios y ver el estado del guardado.

## Criterios de aceptacion

- [ ] AC-012.1 (US-012): NebulaForm arma un formulario con secciones, columnas y reglas definidas por props.
- [ ] AC-012.2 (US-012): NebulaForm sanea datos básicos por defecto y la sanitización puede desactivarse.
- [ ] AC-012.3 (US-012): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.
- [ ] AC-013.1 (US-013): NebulaFormField envuelve cualquier control con etiqueta, ayuda, error y marca de obligatorio.
- [ ] AC-013.2 (US-013): NebulaFormSection agrupa campos bajo un encabezado en una a tres columnas y no muestra descripción por defecto.
- [ ] AC-013.3 (US-013): NebulaReadonlyField muestra un valor de solo lectura con su etiqueta, para detalles y vistas de consulta.
- [ ] AC-013.4 (US-013): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.
- [ ] AC-014.1 (US-014): NebulaFormActions muestra una barra fija con Guardar, Cancelar y un aviso de cambios sin guardar.
- [ ] AC-014.2 (US-014): NebulaAutosaveIndicator muestra los estados «guardando», «guardado» y «error», con icono y texto.
- [ ] AC-014.3 (US-014): NebulaAutosaveIndicator solo muestra el estado y avisa con eventos; la aplicación guarda y persiste.
- [ ] AC-014.4 (US-014): Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

## Criterio de pruebas del hito

- [ ] Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.

## Fuera de alcance

Escritura de derecha a izquierda (RTL), motor del generador, backend, autenticacion y logica de negocio (epic EPIC-001). Cualquier US de otro hito.

## Dependencias

- US-012: US-066 y los requisitos comunes de US-051 a US-057.
- US-013: US-066 y los requisitos comunes de US-051 a US-057.
- US-014: US-066 y los requisitos comunes de US-051 a US-057.
