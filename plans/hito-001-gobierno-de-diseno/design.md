# Design — HITO-001 Gobierno de diseño

> Diseno del hito. Modulo: nuevo `gobierno-de-diseno` (documental). Cubre FEAT-015.

## Contexto

Fija las reglas con las que se acepta cualquier componente: checklist obligatorio (US-066), catálogo de sub-estados (US-067) y gobierno por ADR (US-059). No toca `packages/` ni `apps/`; solo ajusta en la raíz el runner BDD y la exclusión de cobertura del `theme-check` (plan, paso 1.0).

## Documentos y modo Diátaxis (docs/README.md:5-10: un solo modo por archivo)

| Archivo | Modo | US | Contenido |
|---|---|---|---|
| `docs/catalog/checklist-validacion-componentes.md` | Catalog | US-066 | Tabla de criterios CL-xx con métrica, fuente y comprobación; reglas de visibilidad; registro de aprobación |
| `docs/catalog/registro-validacion/_plantilla.md` | Catalog | US-066 | Plantilla del registro por componente (`docs/catalog/registro-validacion/<componente>.md` lo crea cada hito posterior) |
| `docs/catalog/catalogo-subestados.md` | Catalog | US-067 | Tabla sub-estado, tono (4), icono, texto es/en; registro de aprobación |
| `docs/concepts/gobierno-de-diseno-por-adr.md` | Concept | US-059 | Por qué ADR y no enmienda directa; por qué checklist y no ADR por componente |
| `docs/to-skills/proponer-cambio-de-diseno-con-adr.md` | To-skill | US-059 | Procedimiento para proponer, aprobar y enmendar |
| `docs/adr/0019-cuatro-tonos-y-objetivo-tactil-24px.md` | ADR | US-059 | Cuatro tonos y 24 px; reemplaza ADR 0006 y lo de 44 px en ADR 0004/0010 (status `proposed`) |

Todos se enlazan desde `docs/ARCHITECTURE.md` (sección «Decisiones», línea 49-51) y el ADR desde `docs/adr/README.md` (índice, fila de 0006 en la línea 12).

## Decisiones (opcion elegida vs descartadas)

| Decision | Elegida | Descartadas + por que | ADR |
|---|---|---|---|
| Donde viven checklist y catalogo | `docs/catalog/` como documentos Catalog | Dentro de DESIGN.md (CLAUDE.md prohibe modificarlo para justificar implementacion); JSON en packages/ (el checklist lo leen personas, no el runtime) | 0019 solo para tonos/24 px; la ubicacion no requiere ADR (no cambia diseno) |
| Contradiccion cinco tonos / 44 px vs biblia (cuatro tonos, 24 px) | Decision del usuario (`notas.md:6`, 2026-12-02): la biblia manda. ADR 0019 nuevo reemplaza ADR 0006 y lo de 44 px; fuentes: biblia US-051 AC-051.2 y AC-051.4 (`requerimientos.md:1198-1215`) y `notas.md`. ADR 0004 se cita solo por el mecanismo `--density` (superado en 44 px; lo reemplaza el ADR 0019) | Editar ADR aceptados en sitio (reescribe historia); ignorar (entendimiento §12 lo declara riesgo, `entendimiento.md:146`) | 0019 |
| Orden de increments | US-066, US-067, US-059 | Orden numerico (US-059 depende de US-066, `requerimientos.md:1389`) | no aplica |
| Carga de steps `.ts` | `tsx` como dependencia de desarrollo raíz con `requireModule` en `cucumber.js` (probado 2026-12-04) | Tipado nativo de Node (el Node instalado, 22.22.1, no lo trae: `process.features.typescript=false`); steps en `.js` (los 20 planes prevén `.ts`) | no aplica |
| `theme-check` falla sobre `packages/ui/coverage/` | `style.vendorExempt: ["packages/*/coverage/*"]` en `bossdream.json` (probado 2026-12-04: pasa con la carpeta presente y sigue detectando un color quemado en `packages/ui/src`) | Borrar la carpeta antes de cada corrida (el propio pipeline la regenera y el Stop hook y `test-checks` no la borran); editar `style-check.ps1` (script del plugin) | no aplica |
| Pruebas de estado de aprobación | Comprueban coherencia estado/firma | Exigir `propuesto` fijo (la suite fallaría en cuanto Gestión de proyecto apruebe) | no aplica |
| Cierre del hito | «propuesto, pendiente de aprobacion»; AC tipo P pendientes de puerta | Marcar aprobado por el asistente (prohibido: AC-059.2, AC-066.2, AC-067.2) | no aplica |

## Textos que contradicen la biblia (inventario verificado con Grep, 2026-12-02)

| Archivo:linea | Dice | Estado en este hito |
|---|---|---|
| `docs/adr/0006-estados-de-negocio-sobre-cinco-tonos.md` (titulo y decision) | cinco tonos incl. neutro | ADR 0019 lo reemplaza; no se edita aqui |
| `docs/adr/README.md:12` | 0006 `accepted` | se anota supersedido solo tras aprobar 0019 |
| `docs/constitution.md:36` | «cinco tonos existentes (... neutro)» | enmienda propuesta en 0019, no ejecutada |
| `DESIGN.md:101` | cinco tonos (ADR 0006) | enmienda propuesta, no ejecutada (CLAUDE.md) |
| `DESIGN.md:53` | 44 px en movil (ADR 0004) | enmienda propuesta, no ejecutada |
| `docs/adr/0004-modo-de-densidad-compacto.md:24,36` | 44 px | 0019 reemplaza solo lo de 44 px; el mecanismo `--density` sigue vigente; el texto aceptado no se reescribe |
| `docs/adr/0010-accesibilidad-wcag-22-aa.md:23` | «44 px en movil como objetivo de diseno» | 0019 reemplaza solo lo de 44 px |
| `docs/constitution.md` | no contiene «44 px» (Grep sin coincidencias) | el plan anterior lo afirmaba: corregido |

## Lineamientos

- Estilos: este hito no escribe CSS. Todo hito posterior usa solo variables de `@nebulafrw/tokens` (CLAUDE.md, Stack).
- Sin comentarios en codigo (`.claude/rules/comentarios.md`): aplica a los steps de Gherkin.
- La enmienda a DESIGN.md solo ocurre con ADR aprobado (AC-059.2); esto queda fuera del cierre del hito.

## Tabla de requisitos comunes (US-051 a US-070) por componente

No aplica: HITO-001 no crea componentes. Los requisitos comunes entran al checklist como criterios CL-02 a CL-17, CL-24 y CL-25; CL-21 a CL-23 recogen geometría, superficies y vidrio de `DESIGN.md` §4 a §6 (ver plan, pasos 1.2 y 1.3; 25 criterios en total). Cada hito posterior aplica TODOS los CL, marcando «no aplica» con motivo.

## Preguntas abiertas para el usuario

1. Archivado e inactivo: la biblia fija cuatro tonos y no «neutro» (`entendimiento.md:97`). Propuesta: asignarlos a información. ¿Se acepta, o se prefiere advertencia? (supuesto — verificar)
2. Vencido: propuesta error; «por vencer» advertencia. ¿Correcto para el negocio? (supuesto — verificar)
3. Regla de visibilidad de NebulaPagination (AC-016.2, `requerimientos.md:452`): propuesta, con menos de 5 filas totales se ocultan los controles de página y selector de tamaño y se mantiene el texto de total. ¿Se aprueba? (supuesto — verificar)
4. Regla de visibilidad de NebulaCounterBadge (AC-032.3, `requerimientos.md:795`): propuesta, con valor 0 no se pinta la burbuja y el control conserva su etiqueta accesible con «0»; 1 a 99 el número; más de 99 «99+» (AC-032.2). ¿Se aprueba? (supuesto — verificar)
5. Nombres de iconos Lucide del catálogo de sub-estados: existen en `lucide-vue-next` 1.0.0 instalado (comprobado 2026-12-04); falta confirmarlos contra `@lucide/vue` cuando HITO-002 lo instale. ¿Se acepta que el catálogo quede «icono propuesto» hasta ese hito? (supuesto — verificar)
6. ¿El ADR 0019 incluye también la enmienda de constitución, ADR 0004/0010 y DESIGN.md (§3.4, §2.1), o se separan en ADR distintos? El plan los agrupa en uno solo con «enmiendas pendientes» listadas (supuesto — verificar).
7. «Métricas generales» (AC-066.1): el plan define cada criterio con una métrica medible (px, razón de contraste, porcentaje, kB). ¿Se aprueban los valores tomados de la biblia y ADR 0010/0012, sin añadir otros?
8. ¿Se acepta `tsx` como dependencia de desarrollo para ejecutar los steps `.ts`? Recomendación: sí; la alternativa es instalar un Node con tipado nativo en cada máquina y CI. (supuesto — verificar)
9. Sub-estados que otros hitos consumen y la biblia no nombra: guardando, guardado (HITO-006), en-cola, subiendo (HITO-005), en-linea, ocupado, desconectado (HITO-012). Recomendación: incluirlos en el catálogo propuesto con los tonos del plan (desconectado en error; si se ve como no fallo, pasarlo a advertencia). HITO-005 y HITO-006 reutilizan completado/fallido donde dicen done/saved/error. (supuesto — verificar)
10. `docs/TECH_DEBT.md` asigna a HITO-001 TD-05, TD-11, TD-14, TD-15 y TD-26 y este hito no toca código. Recomendación: reasignar TD-05, TD-11 y TD-14 a HITO-002, TD-15 a HITO-019 y TD-26 a HITO-009, y que cada uno lo recoja en su plan. (supuesto — verificar)
11. Resuelta (ensayo en copia, 2026-12-04): `theme-check` analizaba `packages/ui/coverage/` y fallaba en la segunda corrida del pipeline. El paso 1.0 la excluye con `style.vendorExempt` en `bossdream.json`; ver tabla «Decisiones».

## Prueba simultanea

Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.
