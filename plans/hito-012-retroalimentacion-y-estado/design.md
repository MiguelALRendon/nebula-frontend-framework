# Design — HITO-012 Retroalimentación y estado

> Diseno del hito. Modulo: existente `packages/ui`. Cubre FEAT-005 (US-030 a US-034). Los componentes existentes se citan con su nombre actual; HITO-019 los renombra (25 renombres: 21 componentes mas AreaChart, BarChart, DonutChart y Sparkline; `NebulaProvider` ya tiene prefijo).

## Contexto

Estado real del paquete (verificado con grep/Read):

- `packages/ui/src/stores/toasts.ts:4-16`: `notify(tone, title, text?, ttl = 5200)` agrega un `Toast` sin campo de lectura, lo expulsa al pasar de 4 (`:13`) y lo quita con `setTimeout` (`:14`). Por eso no sirve como bandeja: el aviso desaparece solo.
- `packages/ui/src/components/NModal.vue:7,53`: dialogo con `role="dialog"`, `aria-modal`, trampa de foco y Escape; props `modelValue`, `title`, `width`, `floating`.
- `packages/ui/src/components/NSkeleton.vue:2` (props `w`, `h`, `r`), `NProgress.vue:5` (barra lineal, `role="progressbar"`), `NBadge.vue:5` (pastilla con tonos `success|info|warning|error|neutral`; el tono `neutral` no es uno de los cuatro de la biblia).
- `packages/ui/src/components/NebulaProvider.vue:2-4` monta `GlassMenu`, `ToastHost` y `TooltipHost`. `packages/ui/src/plugin.ts` solo registra directivas e inicializa el tema.
- Tokens de tono ya existentes en `packages/tokens/css/tokens.css:97-108` (`--success-bg|fg|ic|em`, y lo mismo para `info`, `warning`, `error`). No hay escala de z-index en tokens (`grep -rn "z-index" packages/tokens/css` solo da `base.css:50`).
- `packages/ui/tests/` solo tiene `components.test.ts` y `stores.test.ts`; `tests/features` y `tests/steps` estan vacios.

## Decisiones (opcion elegida vs descartadas)

| Decision | Elegida | Descartadas + por que | ADR |
|---|---|---|---|
| Historial del centro de notificaciones | Store nuevo `packages/ui/src/stores/notifications.ts` con el historial (`id`, `tone`, `title`, `text`, `createdAt`, `read`); `notify` en `toasts.ts` sigue siendo solo el aviso efimero y, ademas, registra en el historial con `history: true` por defecto (supuesto — verificar, pregunta abierta 2) | Alimentar la bandeja del store de toasts (descartado: el toast se borra a los 5200 ms y se limita a 4, `toasts.ts:13-14`, y no tiene estado leido: la bandeja perderia los avisos); duplicar `notify` entero (descartado: dos APIs de aviso) | sin ADR |
| Tonos compartidos | `packages/ui/src/utils/tones.ts` con `NebulaTone` (alias del `StatusTone` de `utils/status.ts` de HITO-002: `success|info|warning|error`) y el mapa tono -> icono y tono -> variables `--<tono>-bg|fg|ic|em` | Cinco tonos con `neutral` como `NBadge` (descartado: biblia y `notas.md` mandan cuatro tonos; ADR 0006 superado por ADR 0019 de HITO-001) | ADR 0019 (HITO-001) |
| Confirm y Prompt como servicio | `packages/ui/src/stores/dialogs.ts` con una cola reactiva y las funciones `confirm(options): Promise<boolean>` y `prompt(options): Promise<string \| null>`; `NebulaConfirm.vue` y `NebulaPrompt.vue` son los anfitriones que se montan una vez en `NebulaProvider` y componen `NModal`, montandolo por dialogo (queda ultimo en `body` sobre otros modales de z-index 1101), interceptando Escape y devolviendo el foco (reglas en `plan.md` 2.2) | Un composable que monta componentes con `createApp` (descartado: rompe el contexto de `provide` del diccionario i18n); reescribir `NModal` (descartado: es deuda TD-09/TD-22 de HITO-013) | sin ADR |
| Solape con componentes existentes | `NebulaSkeletonGroup` compone `NSkeleton`; `NebulaProgressRing` coexiste con `NProgress` (barra lineal vs anillo); `NebulaTag`/`NebulaChip` coexisten con `NBadge` (pastilla de estado de solo lectura); `NebulaConfirm`/`NebulaPrompt` componen `NModal`; `ToastHost` no se toca salvo para leer el historial | Sustituir `NBadge` por `NebulaTag` (descartado: `NBadge` se usa en la demo; la migracion y el renombrado son de HITO-019) | sin ADR |
| Capa del banner y de los dialogos | Banner `sticky` y panel de notificaciones `absolute` con `z-index: 1` local (sin el, el contenido posicionado los tapa); `NModal` conserva su capa. Supuesto — verificar: HITO-013 lo sustituye por su escala | Escala numerica propia (descartado: es del servicio de capas de HITO-013, ADR 0026); ningun z-index (descartado: defecto visible) | ADR 0026 (HITO-013) |
| Sub-estados | Los componentes con estado reciben `tone` (uno de los cuatro) y `substate` (clave del catalogo); icono y texto salen del catalogo aprobado `docs/catalog/catalogo-subestados.md`, consumido con `hasStatus(id)` y despues `resolveStatus(id)` de `utils/status.ts` (HITO-002, design «API publica que exporta este hito»). Los sub-estados de presencia ya vienen en el catalogo: no se registran | Texto libre de estado (descartado: AC-032.5 exige sub-estado con icono y texto) | ADR 0019 |

## Requisitos comunes por componente

`aplica` lleva el paso de `plan.md` que lo implementa; `no aplica` lleva el motivo. Columnas: US-051 densidad, US-052 textos, US-053 cifras tabulares y estados sobre cuatro tonos, US-054 catalogo y capturas, US-055 accesibilidad, US-057 presupuesto, US-060 iconos, US-070 formato regional.

| Componente | US-051 densidad | US-052 textos | US-053 cifras / estados | US-054 catalogo | US-055 a11y | US-057 presupuesto | US-060 iconos | US-070 regional |
|---|---|---|---|---|---|---|---|---|
| NebulaAlert | aplica (1.5) | aplica (1.6) | estados: aplica; cifras: no aplica: sin cifras propias (1.7) | aplica (1.10) | aplica (1.11) | aplica (1.12) | aplica (icono por tono) | no aplica: sin fechas ni numeros |
| NebulaBanner | aplica (1.5) | aplica (1.6) | estados: aplica; cifras: no aplica: sin cifras propias (1.7) | aplica (1.10) | aplica (1.11) | aplica (1.12) | aplica (tono y cerrar) | no aplica: sin fechas ni numeros |
| NebulaResult | aplica (1.5) | aplica (1.6) | codigos 403/404/500 con cifras tabulares; estados: aplica (1.7) | aplica (1.10) | aplica (1.11) | aplica (1.12) | aplica (un icono por tipo) | no aplica: los codigos son identificadores, no cantidades |
| NebulaConfirm | aplica (2.4) | aplica (2.5) | estados: aplica (tono `error` para accion destructiva); cifras: no aplica (2.6) | aplica (2.9) | aplica (2.8) | aplica (2.10) | aplica (icono del tono) | no aplica: sin fechas ni numeros |
| NebulaPrompt | aplica (2.4) | aplica (2.5) | estados: no aplica: el dialogo no expresa un estado; cifras: no aplica (2.6) | aplica (2.9) | aplica (2.8) | aplica (2.10) | no aplica: sin iconos propios, los botones los heredan | no aplica: el dato es texto libre; el tipo numerico lo valida el generador |
| NebulaStatusDot | aplica (3.8) | aplica (3.9) | estados: aplica; cifras: no aplica (3.10) | aplica (3.12) | aplica (3.11) | aplica (3.13) | aplica (icono junto al punto) | no aplica: sin numeros |
| NebulaCounterBadge | aplica (3.8) | aplica (3.9, texto accesible del contador) | cifras: aplica; estados: aplica (3.10) | aplica (3.12) | aplica (3.11) | aplica (3.13) | aplica (se monta sobre un icono) | aplica (3.3: separador de miles con `formatNumber` de HITO-002) |
| NebulaTag | aplica (3.8) | aplica (3.9) | estados: aplica; cifras: no aplica (3.10) | aplica (3.12) | aplica (3.11) | aplica (3.13) | aplica (icono de sub-estado) | no aplica: sin numeros |
| NebulaChip | aplica (3.8) | aplica (3.9, etiqueta de quitar) | estados: aplica; cifras: no aplica (3.10) | aplica (3.12) | aplica (3.11) | aplica (3.13) | aplica (icono de quitar y de sub-estado) | no aplica: sin numeros |
| NebulaSkeletonGroup | aplica (4.3) | aplica (4.4, texto «Cargando») | no aplica: sin cifras ni estados de negocio | aplica (4.6) | aplica (4.5) | aplica (4.7) | no aplica: bloques grises sin iconos | no aplica: sin numeros |
| NebulaProgressRing | aplica (4.3) | aplica (4.4) | cifras: aplica; estados: aplica (tono) (4.4) | aplica (4.6) | aplica (4.5) | aplica (4.7) | no aplica: el valor va al centro, sin icono | aplica (4.2: `formatNumber` del valor) |
| NebulaNotificationCenter | aplica (5.5) | aplica (5.6) | cifras: aplica (contador no leidos); estados: aplica (5.7) | aplica (5.9) | aplica (5.8) | aplica (5.10) | aplica (campana, tono por aviso) | aplica (5.4: `formatDate` de HITO-002 en la hora de cada aviso) |

## Lineamientos comunes

- Estilos solo con variables CSS de `@nebulafrw/tokens` (`tokens.css:97-108` para tonos, `--fs-*` en `tokens.css:26-32`, `--r-*` en `:37-41`); DESIGN.md es la fuente de verdad visual y no se modifica (CLAUDE.md).
- Objetivo tactil minimo de 24 px: fuente biblia US-051 AC-051.2 y AC-051.4 (`requerimientos.md:1198-1215`, los 44 px no se exigen) y `biblia/notas.md` (decision del usuario 2026-12-02). El ADR 0004 se cita solo para el mecanismo `--density`; su fijacion de 44 px (lineas 24 y 36) esta superada por el ADR 0019 de HITO-001. Cuatro tonos: biblia y `notas.md`; ADR 0006 superado por el ADR 0019.
- Pasos de gobierno: la regla de aceptacion es `docs/catalog/checklist-validacion-componentes.md` y el catalogo `docs/catalog/catalogo-subestados.md` (HITO-001). Supuesto — verificar: HITO-001 cerrado y checklist aprobado (AC-066.2); si no, detener. El resultado de cada validacion se registra en `docs/catalog/registro-validacion/<componente>.md`.
- Sin comentarios en el codigo (regla `.claude/rules/comentarios.md`, hook `comment-check`).
- Pruebas: `packages/ui/tests/<Componente>.test.ts` con happy-dom y `@vue/test-utils`, cubriendo todo el componente incluida la presentacion; features en `tests/features/hito-012-us-0NN.feature` y steps en `tests/steps/hito-012-us-0NN.steps.ts` (`cucumber.js:1`).
- Historias en `packages/ui/src/components/<Componente>.story.vue` y capturas en `packages/ui/e2e/<Componente>.visual.spec.ts` sobre la matriz de 8 combinaciones de `packages/ui/e2e/matrix.ts` (claro/oscuro x comodo/compacto x movimiento normal/reducido), con los contratos de HITO-003 (`plan.md`, convenciones C1 a C7).

## Prueba simultanea

Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.

## Preguntas abiertas para el usuario

1. Regla de visibilidad de NebulaCounterBadge (AC-032.3, la fija el asistente y la revisa Gestion de proyecto): propuesta, alineada con CL-20 de HITO-001 — con 0 no se pinta la burbuja y se conserva el texto accesible con «0», con prop `showZero` para pintarlo; valor negativo, no entero o no finito sin burbuja ni texto; mas de 99 muestra «99+» (maximo configurable con `max`, defecto 99); texto accesible con el valor real (supuesto — verificar). ¿Se aprueba?
2. ¿Todo `notify()` debe entrar al historial del centro de notificaciones (propuesta, con `history: false` para excluir) o solo los avisos que la aplicacion envie con `pushNotification()`?
3. Sub-estados de presencia: el catalogo de HITO-001 ya los propone (en-linea = exito, ocupado = advertencia, desconectado = error). Recomendado: aprobarlos asi. Si el catalogo existe sin aprobar, el paso 3.2 continua y el AC-032.5 se marca como supuesto en el Reporte (misma regla que HITO-002 paso 3.0).
4. Nombres de props y eventos que la biblia no fija (todos marcados «supuesto — verificar» en `plan.md`): `tone`, `substate`, `dismissible`, `variant` de NebulaResult (`success|403|404|500|offline`), `kind` de NebulaSkeletonGroup (`list|card|table|form`), `value` de NebulaProgressRing, `maxItems` de NebulaNotificationCenter.
5. Integracion del anfitrion de dialogos: ¿`NebulaProvider` monta NebulaConfirm y NebulaPrompt (propuesta, como ya monta `ToastHost`) o la aplicacion los monta a mano?
6. Apilado hasta HITO-013 (supuesto — verificar; recomendado aceptar): el velo de Confirm/Prompt no cubre el panel de un `NModal` subyacente, y la X de `NModal` sigue con texto en español hasta HITO-019.
7. Historial de notificaciones solo en memoria y `pushNotification` sin anuncio a lector de pantalla (supuesto — verificar; recomendado aceptar).
