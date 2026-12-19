# Design — HITO-015 Indicadores y proceso

> Diseno del hito. Modulo: existente `packages/ui`. Cubre FEAT-008 (siete componentes nuevos, todos `Nebula*` desde el inicio, archivo `packages/ui/src/components/Nebula<Nombre>.vue`).

## Contexto

Siete componentes de presentacion que no tienen equivalente en la libreria (`grep -n "Stat\|Timeline\|Diff\|Activity\|Comment" packages/ui/src/index.ts` no da resultados). La libreria no conoce estados de negocio ni persiste: recibe datos por props y avisa con eventos (AC-044.3, AC-046.3).

Los componentes existentes conservan su nombre actual hasta HITO-019 (renombrado sin alias, ADR 0021). Este hito los usa con ese nombre: `NIcon`, `NBadge`, `NAvatar`, `NAvatarStack`, `NButton`, `NProgress` y la grafica `Sparkline`; se importan por ruta relativa del archivo (no por el barrel) para que HITO-019 actualice un solo sitio por import.

## Decisiones (opcion elegida vs descartadas)

| Decision | Elegida | Descartadas + por que | Fuente |
|---|---|---|---|
| Sparkline de NebulaStat | Componer el `Sparkline` existente (`packages/ui/src/charts/Sparkline.vue`, props `data: number[]`, `tone?: 'up'\|'down'`, `aria-hidden`) | Dibujar un SVG propio (duplica; TD-24 pide reutilizar). Esperar a NebulaSparkline (HITO-014/019 solo renombra; sin dependencia funcional) | `Sparkline.vue:3,7`; `requerimientos.md:1149` |
| Estados de documento | Se reciben como datos (clave `state`/`decision` mas `tone`, `icon` y texto opcionales); cuatro tonos normalizados con `resolveTone` (`utils/tones.ts`, HITO-012) | Estados incorporados (descartado: AC-044.3). Cinco tonos con `neutral`: superado por ADR 0019 | biblia AC-044.3, AC-053.2 (`requerimientos.md:1063, 1258`); `notas.md:6` |
| Tono, icono y texto de un estado | `hasStatus` y despues `resolveStatus` (HITO-002) sobre el catalogo de sub-estados; el consumidor puede sobrescribir | Colores propios (descartado: AC-053.3) | `requerimientos.md:1259`; design.md de HITO-002 |
| Chip de estado | Componer `NebulaTag` (HITO-012) en NebulaStatusPipeline, NebulaApprovalTrail y NebulaTimeline | Chip propio (duplica `NebulaTag`); `NBadge` (admite `neutral`, `NBadge.vue:5`) | design.md de HITO-012 |
| Redaccion y adjuntos de comentarios | Componer `NebulaTextarea` (HITO-004) y `NebulaFileUpload` (HITO-005) | `<textarea>` y selector propios (duplican) | design.md de HITO-004 y HITO-005 |
| Persistencia de comentarios | Solo eventos (`submit`, `reply`, `attach`, `remove-attachment`, `retry-attachment`, `cancel-attachment`, `mention-query`); la app guarda | Guardar en un store de la libreria (descartado: AC-046.3, `entendimiento.md:147`) | `requerimientos.md:1106` |
| Agrupar por dia | Se agrupa por la fecha local del navegador tras formatear con el modulo de formato regional de HITO-002 | Agrupar por UTC (el usuario veria eventos nocturnos en otro dia) — supuesto — verificar | design, pregunta 5 |

## Tabla de requisitos comunes por componente

| Componente | US-051 densidad y 24 px | US-052 textos | US-053 cifras / estados | US-054 catalogo y capturas | US-055 a11y | US-057 presupuesto | US-060 iconos | US-070 formato regional |
|---|---|---|---|---|---|---|---|---|
| NebulaStat | aplica | aplica (etiqueta de tendencia y de comparacion) | aplica (valor, delta y comparacion tabulares a la derecha; la tendencia lleva icono + texto) | aplica | aplica (la tendencia no depende solo del color; el sparkline decorativo queda `aria-hidden`) | aplica | aplica (flecha de tendencia) | aplica (numero, porcentaje y moneda) |
| NebulaTimeline | aplica (separacion entre nodos) | aplica (texto vacio, "ahora") | aplica solo si el nodo muestra cantidades; estado del nodo con icono + texto | aplica | aplica (`<ol>`, nodos como `<li>`, hora con `<time>`) | aplica | aplica (icono por tipo de nodo) | aplica (fecha y hora) |
| NebulaStatusPipeline | aplica (24 px si las etapas son interactivas, supuesto — verificar) | aplica | aplica (estado de etapa a cuatro tonos con icono + texto) | aplica | aplica (`aria-current="step"` en la etapa actual) | aplica | aplica | no aplica: no muestra fechas ni numeros localizables |
| NebulaApprovalTrail | aplica | aplica (encabezados responsable/fecha/decision) | aplica (decision a cuatro tonos con icono + texto) | aplica | aplica | aplica | aplica | aplica (fecha y hora de la decision) |
| NebulaDiffViewer | aplica (alto de fila) | aplica (etiquetas "antes", "despues", "sin cambios") | aplica (valores numericos tabulares y a la derecha; cambio con icono + texto, no solo color) | aplica | aplica (tabla con `<th scope>`; `<ins>`/`<del>` con texto "agregado/quitado") | aplica | aplica (icono de cambio) | aplica (numeros, fechas) |
| NebulaActivityFeed | aplica | aplica ("hoy", "ayer", texto vacio) | no aplica: no muestra cantidades propias; sus eventos llegan como texto del consumidor | aplica | aplica (encabezado por dia, lista por dia) | aplica | aplica (icono por evento) | aplica (dia y hora) |
| NebulaCommentThread | aplica (24 px en responder, adjuntar, quitar) | aplica | no aplica: sin cifras ni estados de negocio | aplica | aplica (foco al abrir respuesta, `aria-live` al llegar un comentario) | aplica | aplica (clip, responder, quitar) | aplica (fecha del comentario) |

## Lineamientos comunes

- Estilos solo con variables CSS de `@nebulafrw/tokens`; `DESIGN.md` es la fuente de verdad visual y no se modifica (CLAUDE.md, Stack).
- Objetivo tactil: 24x24 px (US-051, AC-051.2, `requerimientos.md:1212`; AC-051.4 dice que 44 px no se exige, linea 1214; notas.md:6). El ADR 0004 se cita SOLO para el mecanismo `--density`; su minimo de 44 px esta superado; lo reemplaza el ADR 0019 de HITO-001.
- Cuatro tonos (exito, informacion, advertencia, error): fuente biblia `requerimientos.md:1258` y `notas.md:6`; el ADR 0006 (cinco tonos) esta superado por el ADR 0019.
- Pruebas de componentes en `packages/ui/tests/<Componente>.test.ts` con happy-dom y `@vue/test-utils`, sin exencion de presentacion/UI, 80 % de cobertura y 60 % de mutacion (decision del usuario, `notas.md:7`).
- Sin comentarios en el codigo (`.claude/rules/comentarios.md`).

## Prueba simultanea

Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.

## Riesgos

- NebulaCommentThread con menciones y adjuntos es el componente mas complejo del hito: lista anidada accesible, foco y vivo `aria-live`.
- El catalogo y el checklist los crea HITO-001; si no estan aprobados, no se puede validar (AC-066.2).

## Preguntas abiertas para el usuario

La biblia no fija estos puntos; cada uno aparece en el plan como "supuesto — verificar".

1. NebulaStat: semantica de "comparacion" (valor del periodo anterior mostrado como texto, o delta porcentual calculado por la libreria). Supuesto: el consumidor entrega `comparison: { value: number; label: string }` y la libreria calcula el delta porcentual.
2. NebulaStat: color de la tendencia (subir puede ser bueno o malo segun la metrica). Supuesto: prop `tone` de cuatro tonos entregada por el consumidor; la flecha solo indica direccion.
3. NebulaTimeline: conjunto de tipos de nodo. Supuesto: `type` es una cadena libre del consumidor mas un `icon` y un `tone` opcionales; la libreria no define tipos de negocio.
4. NebulaStatusPipeline: orientacion y si las etapas son interactivas. Supuesto: horizontal en ancho y vertical en estrecho, no interactivas (solo lectura).
5. NebulaActivityFeed: zona horaria para agrupar por dia. Supuesto: fecha local del navegador.
6. NebulaDiffViewer: granularidad del cambio (valor completo o diferencia de caracteres). Supuesto: por campo y valor completo, sin diff de caracteres.
7. NebulaCommentThread: origen de la lista de menciones. Supuesto: el consumidor responde al evento `mention-query` con la prop `mention-options`.
8. NebulaCommentThread: tipos y tamano maximo de adjunto. Supuesto: sin limites por defecto (los de `NebulaFileUpload`); la app mantiene `pendingAttachments`. Recomendacion: exponer `accept`/`maxSize` solo si se piden.
9. NebulaCommentThread: adjuntos en respuestas, envio solo con adjuntos y descarga de adjuntos publicados. Supuesto y recomendacion: no incluirlos en este hito.
10. Migracion de las tarjetas de la demo a NebulaStat (TD-24): ningun hito aprobado la cubre (HITO-011 es anterior). Recomendacion: HITO-019.
