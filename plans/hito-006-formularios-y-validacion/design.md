# Design — HITO-006 Formularios y validación

> Diseno del hito. Modulo: existente `packages/ui`. Cubre FEAT-002.

## Contexto

Seis componentes nuevos, todos `Nebula*` desde el inicio (`packages/ui/src/components/Nebula<Nombre>.vue`): NebulaFormField, NebulaFormSection, NebulaReadonlyField, NebulaFormActions, NebulaAutosaveIndicator, NebulaForm. Son agnosticos del dominio; el texto de dominio lo aporta el generador (AC-052.2).

## Riesgos

- NebulaForm es el consumidor principal del generador: su API publica es la mas dificil de cambiar despues (ADR 0009, `docs/adr/0009-api-publica-y-versionado-semantico.md`). Por eso se construye al final, con las piezas ya estables.
- Un autoguardado sin aplicacion que guarde solo muestra estados (`biblia/entendimiento.md:110,147`).
- Los nombres de props, el formato del esquema, las reglas de validacion y el saneo no los fija la biblia: son supuestos (ver preguntas abiertas).

## Decisiones

| Decision | Elegida | Descartadas + por que | ADR |
|---|---|---|---|
| API del formulario | Declarativa por esquema de campos, sin conocer el dominio | Slots libres sin esquema (el generador compone por metadatos) | ADR 0009 |
| Solape NebulaFormField vs `NField` | Coexistir: NebulaFormField envuelve cualquier control por slot; `NField` no se toca aqui. Dentro de NebulaForm el control se renderiza sin su etiqueta, ayuda ni error propios (los pinta NebulaFormField) para no duplicarlos. Migracion de `NField` y de la demo: HITO-019 (renombrado) y HITO-011 (demo) | Sustituir `NField` (rompe la demo y el renombrado de HITO-019); duplicar la logica de etiqueta/error en otra copia | ADR 0009 (decision local) |
| Orden de increments | US-013, US-014, US-012 | Orden numerico: NebulaForm necesita NebulaFormSection/NebulaFormField | biblia US-012 AC-012.1 |
| Autoguardado | Componente de solo estado: prop `status` y eventos; sin red ni almacenamiento | Que guarde por defecto (viola `entendimiento.md:110`) | n/a |

## Lineamientos comunes

- Estilos solo con variables CSS de `@nebula/tokens`; sin colores, radios ni sombras quemados (`CLAUDE.md`, Stack). DESIGN.md no se modifica.
- Objetivo tactil minimo 24x24 px CSS: fuente biblia US-051 AC-051.2 (`requerimientos.md:1198-1215`; AC-051.4 dice que 44 px no se exige) y `biblia/notas.md`. El ADR 0004 se cita solo para el mecanismo `--density`; su cifra de 44 px esta superada; lo reemplaza el ADR 0019 de HITO-001.
- Estados de negocio sobre cuatro tonos (exito, informacion, advertencia, error) con icono y texto: fuente biblia US-053 AC-053.2/.3 y `notas.md`; el ADR 0006 (cinco tonos) esta superado por el ADR 0019. Solo aplica a NebulaAutosaveIndicator.
- Hasta HITO-019 el hito usa los componentes existentes con su nombre actual (`NIcon`, `NButton`, `NField`...), tal como los exporta `packages/ui/src/index.ts` (verificar con grep del nombre).
- Sin comentarios en el codigo (`.claude/rules/comentarios.md`).
- Gobierno: checklist en `docs/catalog/checklist-validacion-componentes.md`, sub-estados en `docs/catalog/catalogo-subestados.md`; el resultado de cada componente se registra en `docs/catalog/registro-validacion/<componente>.md`.

## Requisitos comunes por componente

| Componente | US-051 densidad/24 px | US-052 textos | US-053 cifras/estados | US-054 catalogo y capturas | US-055 a11y | US-057 presupuesto | US-060 iconos | US-070 formato regional |
|---|---|---|---|---|---|---|---|---|
| NebulaFormField | aplica: alturas y espaciados con `--density`; marca de obligatorio no interactiva | aplica: «obligatorio» del diccionario | no aplica: no muestra importes ni estados de negocio (el error es validacion, no estado de negocio) | aplica | aplica: label asociado por `for`/`id`, `aria-describedby` a ayuda y error, `aria-invalid`, `role="alert"` en error | aplica | aplica: icono de error (Lucide) junto al texto | no aplica: no formatea fechas ni numeros |
| NebulaFormSection | aplica: espaciado entre columnas con `--density` | aplica: sin textos propios; titulo y descripcion llegan por prop | no aplica: sin cifras ni estados | aplica | aplica: `<section>` con `aria-labelledby` al encabezado | aplica | no aplica: sin iconos | no aplica |
| NebulaReadonlyField | aplica | aplica: texto del valor vacio del diccionario | aplica: valores numericos con `font-variant-numeric: tabular-nums` alineados a la derecha (AC-053.1); no hay estados | aplica | aplica: etiqueta y valor asociados (`dl/dt/dd`) | aplica | no aplica: sin iconos | aplica: si el valor es `number` o `Date` se formatea con el formato regional de HITO-002 (supuesto — verificar la API) |
| NebulaFormActions | aplica: botones >= 24 px, alto de barra con `--density` | aplica: «Guardar», «Cancelar», «Cambios sin guardar» | no aplica: sin cifras; el aviso de cambios es informativo, no un estado de negocio | aplica | aplica: `role="toolbar"`, orden de foco, aviso con `role="status"` | aplica | aplica: icono de aviso Lucide con texto | no aplica |
| NebulaAutosaveIndicator | aplica | aplica: «Guardando», «Guardado», «Error al guardar» | aplica: tres estados mapeados a tonos del catalogo de sub-estados con icono y texto (AC-053.2/.3); hora del ultimo guardado con cifras tabulares | aplica | aplica: `role="status"` y `aria-live="polite"`; contraste 4.5:1 texto y 3:1 icono | aplica | aplica: icono por estado (Lucide, animado solo si hay AnimateIcons registrado, AC-060.3) | aplica: formato de hora del ultimo guardado con el formato regional (supuesto — verificar) |
| NebulaForm | aplica: columnas y espaciado heredan `--density` | aplica: textos propios del diccionario (errores de reglas) | aplica: campos numericos alineados con tabulares; no hay estados | aplica | aplica: `<form>` con nombre accesible, resumen de errores con foco al primer campo invalido | aplica | no aplica: no pinta iconos propios | aplica: heredado de los controles; el esquema no formatea |

## Preguntas abiertas para el usuario (supuestos a confirmar)

1. Que son las «reglas» de AC-012.1. Supuesto — verificar: reglas de validacion por campo `required`, `minLength`, `maxLength`, `min`, `max`, `pattern` y `validate(value, model)` devolviendo texto de error o `undefined`, mas `visibleWhen(model)`.
2. Que es «datos basicos» y como se sanea en AC-012.2. Supuesto — verificar: antes de emitir, a cada cadena se le quita `<...>` de etiquetas HTML, caracteres de control (U+0000-U+001F salvo salto de linea y tabulacion) y espacios extremos (`trim`); prop `sanitize` (boolean, `true` por defecto) la desactiva.
3. Forma del esquema. Supuesto — verificar: `schema: { sections: Array<{ id, title, description?, columns?: 1|2|3, fields: Array<{ name, label, control: 'text'|'number'|'email'|'textarea'|'select'|'checkbox'|'switch'|'date', required?, hint?, options?, rules? }> }> }`.
4. Nombres de props de los componentes (ver pasos). Supuesto — verificar en la revision del plan.
5. Eventos del autoguardado. Supuesto — verificar: `retry` (clic en reintentar en estado error); estados `idle | saving | saved | error`; `enabled` (boolean, `true` por defecto, AC `entendimiento.md:110` «se pueden desactivar»).
6. API del diccionario inyectable y del formato regional de HITO-002: los pasos usan `useTexts()` y `useRegionalFormat()` como nombres provisionales. Supuesto — verificar contra HITO-002.
7. Si NebulaForm debe incluir NebulaFormActions internamente o dejarla fuera. Supuesto: la incluye opcionalmente con `showActions` (false por defecto).

## Prueba simultanea

Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.
