# Spec — HITO-006 Formularios y validación

> QUE y POR QUE. Sin codigo ni el «como». Origen: biblia del proyecto `sistema-diseno-nebula` (FEAT-002, `biblia/requerimientos.md:28-29`).

## Problema

El generador de interfaces del ERP necesita componer formularios completos a partir de una configuracion, sin armarlos pantalla por pantalla. Hoy solo existe `NField` (control con etiqueta, ayuda y error integrados, `packages/ui/src/components/NField.vue:7-27`) y la demo arma cada formulario a mano (`apps/demo/src/views/ProjectFormView.vue:75-86`). Faltan la envoltura de campo, la seccion, el campo de solo lectura, la barra de acciones, el indicador de autoguardado y el formulario declarativo que los compone.

## Dependencias de hitos previos (detener si no estan cerrados)

- HITO-001 cerrado: checklist `docs/catalog/checklist-validacion-componentes.md` y catalogo `docs/catalog/catalogo-subestados.md` existen y estan aprobados (AC-066.2, AC-067). Comprobable: ambos archivos existen y el ADR 0019 tiene status `accepted`.
- HITO-002 cerrado: diccionario de textos inyectable con es/en (US-052), modo de densidad cómodo/compacto con minimo tactil de 24 px (US-051), formato regional (US-070) y registro Lucide (US-060). Comprobable: sus pruebas en `packages/ui/tests/` pasan.
- HITO-003 cerrado: happy-dom y `@vue/test-utils` instalados, Histoire 1.0.0-beta.2, `@playwright/test`, `@axe-core/playwright`, Stryker apuntando a `src/components/**`, umbrales 80 %/60 %, concurrencia configurada y workflow de CI de capturas. Comprobable: `packages/ui/vitest.config.ts` ya no usa `environment: 'jsdom'` (hoy lo usa en la linea 9) y existe el script de Histoire.
- Supuesto — verificar: HITO-004 y HITO-005 (controles de entrada y seleccion) estan cerrados; NebulaForm los usa si existen y, si no, usa `NField`, `NSelect`, `NCheckbox`, `NSwitch`, `NDatePicker` (exports actuales de `packages/ui/src/index.ts`).

## Dependencias internas entre increments

Orden obligatorio: US-013 (NebulaFormField, NebulaFormSection, NebulaReadonlyField), US-014 (NebulaFormActions, NebulaAutosaveIndicator), luego US-012 (NebulaForm), porque NebulaForm compone NebulaFormSection y NebulaFormField (AC-012.1: secciones, columnas y campos) y puede incluir NebulaFormActions.

## Comportamiento esperado

- **US-013 — Campo, seccion y campo de solo lectura**: NebulaFormField, NebulaFormSection y NebulaReadonlyField dan a cada campo etiqueta, ayuda y error uniformes.
- **US-014 — Acciones del formulario y autoguardado**: NebulaFormActions y NebulaAutosaveIndicator permiten guardar o cancelar y ver el estado del guardado; la aplicacion guarda y persiste (`biblia/entendimiento.md:110`).
- **US-012 — Formulario declarativo**: NebulaForm genera el formulario completo desde su configuracion.

## Criterios de aceptacion

- [ ] AC-013.1: NebulaFormField envuelve cualquier control con etiqueta, ayuda, error y marca de obligatorio.
- [ ] AC-013.2: NebulaFormSection agrupa campos bajo un encabezado en una a tres columnas y no muestra descripción por defecto.
- [ ] AC-013.3: NebulaReadonlyField muestra un valor de solo lectura con su etiqueta, para detalles y vistas de consulta.
- [ ] AC-013.4: Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.
- [ ] AC-014.1: NebulaFormActions muestra una barra fija con Guardar, Cancelar y un aviso de cambios sin guardar.
- [ ] AC-014.2: NebulaAutosaveIndicator muestra los estados «guardando», «guardado» y «error», con icono y texto.
- [ ] AC-014.3: NebulaAutosaveIndicator solo muestra el estado y avisa con eventos; la aplicación guarda y persiste (verificable: el componente no hace red, ni escribe en almacenamiento, ni importa servicios).
- [ ] AC-014.4: Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.
- [ ] AC-012.1: NebulaForm arma un formulario con secciones, columnas y reglas definidas por props.
- [ ] AC-012.2: NebulaForm sanea datos básicos por defecto y la sanitización puede desactivarse.
- [ ] AC-012.3: Cada componente de esta historia cumple los requisitos comunes de US-051 a US-057 y pasa el checklist obligatorio de US-066.

## Requisitos comunes que aplican (US-051 a US-057, US-060, US-070)

Detalle por componente en `design.md` (tabla de requisitos comunes). Las referencias de capturas se generan solo en CI (decision del usuario, `biblia/notas.md`).

## Criterio de pruebas del hito

- [ ] Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.

## Fuera de alcance

Escritura de derecha a izquierda (RTL), motor del generador, backend, autenticacion, logica de negocio y persistencia (epic EPIC-001). Cualquier US de otro hito. Migrar `NField` y la demo a los componentes nuevos (HITO-019 y HITO-011).
