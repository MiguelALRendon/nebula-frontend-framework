# Design — HITO-018 Componentes complejos II

> Diseno del hito. Modulo: existente `packages/ui`. Cubre FEAT-017 (parte 2).

## Contexto

Cinco componentes nuevos, nombrados Nebula* desde el inicio (archivo `packages/ui/src/components/Nebula<Nombre>.vue`): NebulaVirtualTable, NebulaPivotTable, NebulaEditableLineGrid, NebulaWidgetBoard y NebulaCommandPalette. Los componentes existentes conservan su nombre actual (NModal, NIcon, etc.) hasta HITO-019; este hito los usa con ese nombre y lo declara.

## Decisiones (opcion elegida vs descartadas)

| Decision | Elegida | Descartadas + por que | Fuente |
|---|---|---|---|
| Base de NebulaVirtualTable y NebulaPivotTable | Componer sobre NebulaTable (HITO-007) para heredar columnas, cabecera, densidad y estilos | Tablas independientes: duplican estilos y comportamiento. Supuesto — verificar: NebulaTable expone el slot de cuerpo o un modo de filas externas; si no, se envuelve su cabecera y se renderiza el cuerpo propio con los mismos tokens | requerimientos.md:425 (US-015: la tabla de la demo pasa a componente). El ADR 0014 NO respalda esta decision (trata de peso y dependencias, ADR 0014:19-29); es decision del planner |
| Base de NebulaEditableLineGrid | Coexiste con NebulaTable: markup propio con `role="grid"` | Componer sobre NebulaTable: la edicion por celda con navegacion de foco tipo rejilla no encaja con una tabla de solo lectura | Patron grid de WAI-ARIA APG, https://www.w3.org/WAI/ARIA/apg/patterns/grid/ |
| Virtualizacion | Propia: ventana de filas calculada con altura de fila fija y relleno superior e inferior | Biblioteca de terceros: exigiria un ADR con alternativa, peso y licencia (ADR 0014:29) y peso extra por punto de entrada (AC-057.2) | ADR 0014:29; requerimientos.md AC-057.2 |
| Tablero de widgets | Rejilla propia con eventos de puntero, solo dentro de un panel de control y bajo modo de edicion | Arrastre libre en toda la aplicacion (descartado por ADR 0017) | docs/adr/0017-tablero-de-widgets-arrastrables.md:19-23; DESIGN.md:315-319 |
| Paleta de comandos | Superficie propia con clase `.glass` (packages/tokens/css/base.css:42) que escala desde `lastPointer` (packages/ui/src/utils/pointer.ts:2); coexiste con NModal (no se compone: NModal es nivel 4 y la paleta nivel 3) | Componer sobre NModal: nivel de vidrio distinto (NModal.vue:6 dice nivel 4; ADR 0018:21 pide nivel 3) | docs/adr/0018-paleta-de-comandos.md:19-21 |
| Capas | Usar el servicio de capas del ADR 0026 (HITO-013) para el z-index de paleta y tablero | z-index quemados como GlassMenu.vue:55 y NModal.vue:68 (los migra HITO-013) | notas del coordinador; supuesto — verificar |
| Migracion de solapes | Ninguna en este hito: la paleta no reemplaza stores/menu.ts ni GlassMenu | Migrarlos aqui: fuera del alcance | HITO-013 / HITO-019 |

## Tabla de requisitos comunes por componente

| Componente | US-051 densidad | US-052 textos | US-053 cifras/estados | US-054 catalogo | US-055 a11y | US-057 presupuesto | US-060 iconos | US-070 formato regional |
|---|---|---|---|---|---|---|---|---|
| NebulaVirtualTable | aplica | aplica | aplica (cifras tabulares a la derecha; sin estados propios) | aplica | aplica | aplica | aplica (orden, indicadores) | aplica (fechas, importes, cantidades) |
| NebulaPivotTable | aplica | aplica | aplica (totales tabulares) | aplica | aplica | aplica | aplica (expandir/contraer, orden) | aplica (importes, cantidades) |
| NebulaEditableLineGrid | aplica | aplica | aplica (cantidad, precio, subtotal, total) | aplica | aplica | aplica | aplica (anadir/quitar renglon, error) | aplica (importes, cantidades) |
| NebulaWidgetBoard | aplica | aplica | no aplica: el tablero no muestra cifras ni estados; el contenido es de cada widget | aplica | aplica | aplica | aplica (agarre, editar, confirmar, cancelar) | no aplica: no formatea valores |
| NebulaCommandPalette | aplica | aplica | no aplica: no muestra cifras ni estados de negocio | aplica | aplica | aplica | aplica (icono de modulo/accion, buscar) | no aplica: no formatea valores |

Fuentes: requerimientos.md:1198-1215 (US-051), 1222 (US-052), 1244-1265 (US-053), 1267-1286 (US-054), 1288-1310 (US-055), 1334-1360 (US-057), 1402 (US-060), 1617 (US-070). Regla de cifras de US-063: requerimientos.md:1473; DESIGN.md:52.

## Lineamientos comunes

- Estilos solo con variables CSS de `@nebula/tokens`; DESIGN.md es la fuente de verdad visual y no se modifica (CLAUDE.md).
- Objetivo tactil de 24x24 px CSS: fuente biblia US-051 AC-051.2 (requerimientos.md:1198-1215; AC-051.4 dice que 44 px no se exige) y biblia/notas.md:6. El ADR 0004 se cita solo para el mecanismo `--density`; su cifra de 44 px esta superada y la reemplaza el ADR 0019 de HITO-001.
- Estados de negocio sobre cuatro tonos (biblia y notas.md; ADR 0006 superado por ADR 0019). Este hito no define estados de negocio propios; si un widget o columna los muestra, usa el catalogo `docs/catalog/catalogo-subestados.md` (HITO-001).
- Sin comentarios en el codigo (.claude/rules/comentarios.md).
- Checklist US-066: `docs/catalog/checklist-validacion-componentes.md`; resultado en `docs/catalog/registro-validacion/<componente>.md`. Supuesto — verificar: HITO-001 cerrado y checklist aprobado (AC-066.2); si no, detener.

## Prueba simultanea

Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.

## Preguntas abiertas para el usuario

1. Umbral de "miles de filas": se supone 10 000 filas con a lo sumo (altura/alturaFila + 2*overscan) filas en el DOM y 60 fps (ADR 0014:27). Supuesto — verificar.
2. Altura de fila de NebulaVirtualTable: fija por densidad (cómodo/compacto) sin filas de altura variable. Supuesto — verificar.
3. Operaciones de NebulaPivotTable: suma, conteo, promedio, minimo y maximo, con totales por fila, por columna y general; sin arrastrar campos entre ejes en runtime (los ejes se cambian por props). Supuesto — verificar.
4. Reglas de NebulaEditableLineGrid: columnas con `type` texto, numero o seleccion; obligatorio y numero >= 0 como validaciones por columna; total calculado como suma de la columna marcada; agregar y quitar renglones. Supuesto — verificar.
5. Rejilla de NebulaWidgetBoard: 12 columnas, colisiones resueltas empujando el widget desplazado hacia abajo. Supuesto — verificar.
6. Atajo de NebulaCommandPalette: `Ctrl+K` / `Cmd+K`, registrado en el registro de atajos de HITO-013. Supuesto — verificar.
7. Nivel de vidrio 3 de la paleta (ADR 0018:21): no se encontro la definicion de niveles de vidrio en DESIGN.md con grep de "nivel 3"; supuesto — verificar el token a usar.
8. Fuente de los modulos de la paleta: la prop `modules` recibe los mismos nodos que la barra lateral (US-024, HITO-009). Supuesto — verificar la forma del nodo.
9. Si NebulaTable (HITO-007) no admite filas virtualizadas, confirmar que VirtualTable y PivotTable usen solo su cabecera y estilos.
