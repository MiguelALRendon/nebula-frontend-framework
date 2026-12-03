# Tareas — HITO-006 Formularios y validación

> Derivadas de plan.md. Una linea por paso, con su AC.


## Increment 1: Campo, sección y campo de solo lectura (US-013)
- [ ] 1.1 Crear `packages/ui/src/components/NebulaFormField.vue` con slot y props de etiqueta, ayuda, error y obligatorio [AC-013.1]
- [ ] 1.2 Crear `packages/ui/src/components/NebulaFormSection.vue` [AC-013.2]
- [ ] 1.3 Crear `packages/ui/src/components/NebulaReadonlyField.vue` [AC-013.3, AC-053.1]
- [ ] 1.4 US-051 densidad y 24 px en NebulaFormField, NebulaFormSection, NebulaReadonlyField [AC-051.1, AC-051.2]
- [ ] 1.5 US-052 textos [AC-052.1, AC-052.2]
- [ ] 1.6 US-053 cifras [AC-053.1]
- [ ] 1.7 US-055 accesibilidad [AC-055.1]
- [ ] 1.8 US-055 contraste [AC-055.2]
- [ ] 1.9 US-060 iconos [AC-060.1, AC-060.3]
- [ ] 1.10 US-054 catalogo y capturas [AC-054.1]
- [ ] 1.11 US-057 presupuesto [AC-057.1]
- [ ] 1.12 US-070 formato regional [AC-070.1, AC-070.2]
- [ ] 1.13 Exportar
- [ ] 1.14 Checklist US-066 [AC-066.2, AC-066.3]
- [ ] 1.15 Gherkin
- [ ] 1.16 Pruebas unitarias con `bossdream-core:test-gen`
- [ ] 1.17 doc-check

## Increment 2: Acciones del formulario y autoguardado (US-014)
- [ ] 2.1 Crear `packages/ui/src/components/NebulaFormActions.vue` [AC-014.1]
- [ ] 2.2 Crear `packages/ui/src/components/NebulaAutosaveIndicator.vue` [AC-014.2]
- [ ] 2.3 Asignar tono y sub-estado [AC-053.2]
- [ ] 2.4 AC-014.3 prueba de no-persistencia [AC-014.3]
- [ ] 2.5 US-051 densidad y 24 px en NebulaFormActions y NebulaAutosaveIndicator [AC-051.2]
- [ ] 2.6 US-052 textos [AC-052.1]
- [ ] 2.7 US-053 cifras [AC-053.1]
- [ ] 2.8 US-055 accesibilidad [AC-055.1]
- [ ] 2.9 US-060 iconos [AC-060.2]
- [ ] 2.10 US-070 formato regional
- [ ] 2.11 US-054 y US-057
- [ ] 2.12 Exportar NebulaFormActions, NebulaAutosaveIndicator y el tipo `AutosaveStatus` desde `packages/ui/src/index.ts` [AC-014.4]
- [ ] 2.13 Checklist US-066 (supuesto — verificar [AC-066.3]
- [ ] 2.14 Escribir `tests/features/hito-006-us-014.feature` y sus steps con casos adversariales y un solo `@happy` [AC-014.1, AC-014.2, AC-014.3]
- [ ] 2.15 Pruebas unitarias con `bossdream-core:test-gen`
- [ ] 2.16 doc-check con `bossdream-core:docs-rewrite`

## Increment 3: Formulario declarativo (US-012)
- [ ] 3.1 Definir los tipos del esquema en `packages/ui/src/components/NebulaForm.types.ts`
- [ ] 3.2 Crear `packages/ui/src/components/NebulaForm.vue` [AC-012.1]
- [ ] 3.3 Reglas de validacion por campo (supuesto — verificar, pregunta 1) [AC-012.1]
- [ ] 3.4 Saneo (supuesto — verificar, pregunta 2) [AC-012.2]
- [ ] 3.5 Integrar NebulaFormActions opcional (`showActions`)
- [ ] 3.6 US-051 densidad y 24 px [AC-051.1]
- [ ] 3.7 US-052 textos [AC-052.2]
- [ ] 3.8 US-053 cifras [AC-053.1]
- [ ] 3.9 US-055 accesibilidad [AC-055.1]
- [ ] 3.10 US-054 y US-057 [AC-057.4]
- [ ] 3.11 US-070 formato regional
- [ ] 3.12 Exportar NebulaForm y los tipos `FormSchema`, `FormSectionDef`, `FormFieldDef` desde `packages/ui/src/index.ts` [AC-012.3]
- [ ] 3.13 Checklist US-066 (supuesto — verificar [AC-066.3]
- [ ] 3.14 Escribir `tests/features/hito-006-us-012.feature` y sus steps con casos adversariales y un solo `@happy` [AC-012.1, AC-012.2]
- [ ] 3.15 Pruebas unitarias con `bossdream-core:test-gen`
- [ ] 3.16 doc-check con `bossdream-core:docs-rewrite`

## Increment 4 (ultimo): QA Increment
- [ ] 4.1 Ejecutar la skill `bossdream-core:qa-increment`
- [ ] 4.2 Flujo multi-componente
- [ ] 4.3 PRUEBAS SIMULTANEAS OBLIGATORIAS
- [ ] 4.4 Casos que se esperan en serie, con motivo escrito
- [ ] 4.5 Incluir en el Reporte de Desarrollo la tabla «paralelo / serial / motivo» con tiempos de cada tanda
