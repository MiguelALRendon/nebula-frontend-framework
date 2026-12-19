# Design — HITO-006 Formularios y validación

> Diseno del hito. Modulo: existente `packages/ui`. Cubre FEAT-002.

## Contexto

Seis componentes nuevos, todos `Nebula*` desde el inicio (`packages/ui/src/components/Nebula<Nombre>.vue`): NebulaFormField, NebulaFormSection, NebulaReadonlyField, NebulaFormActions, NebulaAutosaveIndicator, NebulaForm. Son agnosticos del dominio; el texto de dominio lo aporta el generador (AC-052.2).

## Riesgos

- NebulaForm es el consumidor principal del generador: su API publica es la mas dificil de cambiar despues (ADR 0009, `docs/adr/0009-api-publica-y-versionado-semantico.md`). Por eso se construye al final, con las piezas ya estables.
- Un autoguardado sin aplicacion que guarde solo muestra estados (`biblia/entendimiento.md:110,147`).
- Los nombres de props, el formato del esquema, las reglas de validacion y el saneo no los fija la biblia: son supuestos (ver preguntas abiertas).
- Editar `NField`, `NSelect` y `NDatePicker` (plan 3.2) obliga a llevar esos tres archivos a 80/60, porque el umbral se evalua por archivo modificado (HITO-003, pregunta 8).
- `cucumber` no carga `.vue` y ningun plan previo lo resuelve (plan 1.0).
- El saneo es de presentacion; no sustituye la validacion ni el escape en el servidor.

## Decisiones

| Decision | Elegida | Descartadas + por que | ADR |
|---|---|---|---|
| API del formulario | Declarativa por esquema de campos, sin conocer el dominio; ademas un slot por defecto para composicion manual (HITO-011 conserva sus controles y su validacion) | Solo slots sin esquema (el generador compone por metadatos); solo esquema (bloquearia la adopcion que planea HITO-011) | ADR 0009 |
| Solape NebulaFormField vs `NField` | Coexistir: NebulaFormField envuelve cualquier control por slot. Dentro de NebulaForm el control no recibe etiqueta, ayuda ni error propios; `NField`, `NSelect` y `NDatePicker` ganan las props opcionales `id`, `describedBy`, `invalid` para asociar la etiqueta externa. Migracion de `NField` y de la demo: HITO-019 y HITO-011 | Sustituir `NField` (rompe la demo y HITO-019); fijar atributos por DOM tras montar (fragil); usar la etiqueta propia de cada control (`NSelect` y `NDatePicker` no asocian ayuda ni error) | ADR 0009 (decision local, aditiva) |
| Controles de NebulaForm | Los existentes `NField`, `NSelect`, `NCheckbox`, `NSwitch`, `NDatePicker` | Usar condicionalmente los de HITO-004/005: no sustituyen a todos y dejaria el mapeo sin definir | sin ADR |
| Momento del saneo | Al salir del campo y al enviar | En cada tecla: el `trim` impediria escribir espacios | sin ADR |
| Envio | Una sola via: `submit` del `<form>`; Guardar usa `requestSubmit()` | Boton Guardar `type="submit"` que ademas emite `save` (doble envio) | sin ADR |
| Capa de la barra fija | Token nuevo `--z-form-actions` en `@nebulafrw/tokens` | `z-index` literal; esperar al servicio de capas de HITO-013 | ADR 0026 (HITO-013) lo absorbera |
| Orden de increments | US-013, US-014, US-012 | Orden numerico: NebulaForm necesita NebulaFormSection/NebulaFormField | biblia US-012 AC-012.1 |
| Autoguardado | Componente de solo estado: prop `status` y eventos; sin red ni almacenamiento | Que guarde por defecto (viola `entendimiento.md:110`) | n/a |

## Lineamientos comunes

- Estilos solo con variables CSS de `@nebulafrw/tokens`; sin colores, radios ni sombras quemados (`CLAUDE.md`, Stack). DESIGN.md no se modifica.
- Densidad: atributo `data-density` y tokens derivados (`--h-control`, `--h-control-sm`, `--h-row`, `--sp-*`, `--tap`) de HITO-002; `--density` es solo informativo.
- Objetivo tactil minimo 24x24 px CSS: biblia US-051 AC-051.2 (`requerimientos.md:1212`; AC-051.4 en `:1214`) y `biblia/notas.md`. La cifra de 44 px del ADR 0004 esta superada (ADR 0019 de HITO-001).
- Estados de negocio sobre cuatro tonos con icono y texto: AC-053.2/.3 (`requerimientos.md:1258-1259`); ADR 0006 superado por el ADR 0019. Solo aplica a NebulaAutosaveIndicator.
- Textos, formato y estados: APIs de HITO-002 (`useI18n`, `useRegion`, `formatDate`, `formatNumber`, `resolveStatus`).
- Pruebas de navegador: contratos de HITO-003 (`packages/ui/e2e/`, `__sandbox.html`, matriz de 8).
- Hasta HITO-019 el hito usa los componentes existentes con su nombre actual (`NIcon`, `NButton`, `NField`...), tal como los exporta `packages/ui/src/index.ts`.
- NebulaForm trabaja sobre un borrador interno y no lee `props.modelValue` en los manejadores (plan 3.6).
- Sin comentarios en el codigo (`.claude/rules/comentarios.md`).
- Gobierno: checklist `docs/catalog/checklist-validacion-componentes.md` (CL-01 a CL-25), sub-estados `docs/catalog/catalogo-subestados.md`; resultado por componente en `docs/catalog/registro-validacion/<componente>.md`.

## Requisitos comunes por componente

US-056 (80/60) aplica a los seis y a los tres controles editados.

| Componente | US-051 densidad/24 px | US-052 textos | US-053 cifras/estados | US-054 catalogo y capturas | US-055 a11y | US-057 presupuesto | US-060 iconos | US-070 formato regional |
|---|---|---|---|---|---|---|---|---|
| NebulaFormField | aplica: alturas y espaciados con tokens derivados; marca de obligatorio no interactiva | aplica: «obligatorio» | no aplica: el error es validacion, no estado de negocio | aplica | aplica: `for`/`id`, `aria-describedby`, `aria-invalid`, `role="alert"` | aplica | aplica: icono de error junto al texto | no aplica: no formatea |
| NebulaFormSection | aplica: espaciado de columnas | no aplica: sin textos propios | no aplica: sin cifras ni estados | aplica | aplica: `<section aria-labelledby>` | aplica | no aplica: sin iconos | no aplica |
| NebulaReadonlyField | aplica | aplica: texto de valor vacio | aplica: numeros tabulares a la derecha; sin estados | aplica | aplica: `dl/dt/dd` | aplica | no aplica: sin iconos | aplica: `formatNumber`, `formatDate` |
| NebulaFormActions | aplica: botones >= 24 px, alto con `--h-row` | aplica: Guardar, Cancelar, aviso, nombre del grupo | no aplica: el aviso no es estado de negocio | aplica | aplica: `role="group"` con nombre, orden de foco, aviso `role="status"`, foco no tapado | aplica | aplica: icono del aviso | no aplica |
| NebulaAutosaveIndicator | aplica | aplica: estados y Reintentar | aplica: sub-estados `guardando`, `guardado`, `fallido`; hora tabular | aplica | aplica: regiones `status` y `alert` separadas; contraste | aplica | aplica: icono del catalogo; animado solo si se registra | aplica: hora con `formatDate` |
| NebulaForm | aplica: hereda de la seccion | aplica: mensajes de reglas, resumen, si/no | aplica: campos numericos tabulares; sin estados | aplica | aplica: `<form>` con nombre, resumen de errores, foco al primer invalido, Enter envia | aplica | no aplica: no pinta iconos propios | aplica: heredado de controles y solo lectura |

## Preguntas abiertas para el usuario (supuestos a confirmar)

1. Que son las «reglas» de AC-012.1. Supuesto — verificar: `required`, `minLength`, `maxLength`, `min`, `max`, `pattern`, `validate(value, model)` (devuelve texto o `undefined`) y `visibleWhen(model)`. Recomendacion: aceptar.
2. Que es «datos basicos» en AC-012.2. Supuesto — verificar: en cadenas se quitan etiquetas HTML, caracteres de control (salvo salto de linea y tabulacion) y espacios extremos, al salir del campo y al enviar; `sanitize` (`true` por defecto) lo desactiva. Recomendacion: aceptar y documentar que no sustituye al servidor.
3. Forma del esquema. Supuesto — verificar: `{ sections: Array<{ id, title, description?, showDescription?, columns?: 1|2|3, fields: Array<{ name, label, control: 'text'|'number'|'email'|'textarea'|'select'|'checkbox'|'switch'|'date', required?, hint?, options?, rules?, visibleWhen? }> }> }`. Recomendacion: aceptar.
4. Nombres de props y eventos (ver plan). Supuesto — verificar. Recomendacion: aceptar.
5. Autoguardado. Supuesto — verificar: estados `idle | saving | saved | error`, evento `retry`, `enabled` (`true` por defecto, `entendimiento.md:110`). Recomendacion: aceptar.
6. ¿Se acepta anadir `id`, `describedBy` e `invalid` a `NField`, `NSelect` y `NDatePicker`? Supuesto — verificar. Recomendacion: si; es aditivo.
7. NebulaFormActions dentro de NebulaForm. Supuesto — verificar: opcional con `showActions` (`false` por defecto) y `markPristine()` tras guardar. Recomendacion: aceptar.
8. Si el checklist, el catalogo de sub-estados o el ADR 0019 siguen «propuesto» al implementar. Supuesto — verificar. Recomendacion: implementar contra el texto propuesto y dejar la aceptacion de los componentes (AC-066) pendiente de la firma.
9. Sin remoto de GitHub no hay referencias de capturas de CI (HITO-003, pregunta 7) y la revision con lector de pantalla es humana. Supuesto — verificar. Recomendacion: cerrar con ambas declaradas pendientes.

## Prueba simultanea

Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.
