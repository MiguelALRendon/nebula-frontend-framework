# Design — HITO-002 Requisitos visuales y regionales comunes

> Diseno del hito. Modulo: nuevo `requisitos-comunes` (no es un directorio: son tokens en `packages/tokens/css/`, servicios en `packages/ui/src/utils/` y `packages/ui/src/stores/`, y el registro `packages/ui/src/icons/`). Cubre FEAT-012, FEAT-013.

## Contexto

Capacidades que todo componente hereda: densidad (US-051), textos (US-052), cifras y estados (US-053), iconos (US-060), formato regional (US-070). Se construyen como servicios y tokens, no como componentes; los pilotos son `NebulaProvider` (ya con prefijo), `NDatePicker`, `NObjectPicker` e `NIcon` (nombres actuales; HITO-019 los renombra).

## Decisiones tomadas

| Decision | Elegida | Descartadas + por que | Fuente |
|---|---|---|---|
| Objetivo tactil y tonos | 24 px minimo (WCAG 2.2 2.5.8) y cuatro tonos | 44 px (AC-051.4 dice que no se exige); cinco tonos | biblia `requerimientos.md:1198-1215`, `biblia/notas.md:6`. ADR 0004 se cita SOLO para el mecanismo de densidad y esta superado en 44 px; lo reemplaza el ADR 0019 de HITO-001. ADR 0006 superado por ADR 0019 |
| Donde se declara la densidad | `data-density="comfortable\|compact"` en `document.documentElement` (patron de `applyTheme`, `packages/ui/src/stores/theme.ts:16-24`) con overrides de tokens en `[data-density='compact']`; `NebulaProvider` expone la prop `density` (supuesto — verificar nombre) | Prop por componente (duplica la configuracion en 138 componentes); nombre `--density` como token con valores (ADR 0004: se conserva la idea, se materializa como atributo para poder sobrescribir otros tokens con CSS) | ADR 0004 (solo mecanismo), `theme.ts:16-24` |
| Diccionario de textos | Servicio propio con `provide/inject` y objeto reactivo, diccionarios `es` (defecto) y `en` incluidos; el generador pasa sus textos de dominio con `extend()` | vue-i18n (dependencia nueva: ADR 0014 exige un ADR corto con alternativa, peso y licencia para cualquier biblioteca nueva, `docs/adr/0014-rendimiento-y-dependencias-externas.md` seccion Decision Outcome; no la prohibe, simplemente no hay necesidad declarada); textos fijos (es el problema) | ADR 0008 (textos internos, etiquetas accesibles, meses y dias), AC-052.1/052.2 |
| Relacion idioma / formato regional | EJES INDEPENDIENTES: `locale` (es/en, diccionario) y `region` (mx/us/ca, formato). Por defecto `locale=es`, `region=mx`. La libreria NO deriva region del idioma | Derivar el formato del idioma (ADR 0008 "Neutral": el idioma gobierna formatos): rompe el caso es + EE. UU. y duplica US-070 | ADR 0008 consecuencia neutral; biblia AC-070.1/070.2. Diferencia con ADR 0008 se registra en el ADR 0020 como nota (pregunta abierta 4) |
| Dependencia de iconos | `@lucide/vue` 1.86.0 (ISC), reemplaza `lucide-vue-next`; AnimateIcons solo via `registerIcons` | lucide-vue-next (obsoleta en npm); integracion oficial de AnimateIcons (sin licencia declarada ni documentacion Vue, `docs/adr/0007-iconografia-lucide-base-animateicons-opcional.md:41`) | notas.md:8; ADR 0020 (nuevo, reemplaza lo de lucide-vue-next en ADR 0003:24 y ADR 0007) |
| Estados de negocio | `resolveStatus(subestado)` devuelve `{tone, icon, labelKey}`; los tonos reutilizan tokens existentes `--success-*`, `--info-*`, `--warning-*`, `--error-*` (`packages/tokens/css/tokens.css:68-71,97-100`) y los iconos del registro (`success`, `info`, `warning`, `error`, `icons/index.ts:17-18`) | Anadir colores o un quinto tono (AC-053.3 prohibe anadir colores) | biblia AC-053.2/053.3; catalogo `docs/catalog/catalogo-subestados.md` (HITO-001) |

## Requisitos comunes por pieza (aplica / no aplica)

Columnas: US-051 densidad · US-052 textos · US-053 cifras/estados · US-054 catalogo · US-055 a11y · US-057 presupuesto · US-060 iconos · US-070 formato regional.

| Pieza | 051 | 052 | 053 | 054 | 055 | 057 | 060 | 070 |
|---|---|---|---|---|---|---|---|---|
| tokens (tokens.css, base.css) | aplica (crea) | no aplica: sin texto | aplica (clase `.n-num`) | no aplica: no es componente | aplica (contraste en tokens de tono ya existentes) | aplica (CSS <= 10 kB gzip, ADR 0014) | no aplica | no aplica |
| `NebulaProvider` | aplica (prop `density`) | aplica (prop `locale`, provide) | no aplica: sin cifras | aplica (HITO-003) | aplica (sin cambio de DOM visible) | aplica | no aplica | aplica (prop `region`) |
| `utils/i18n.ts` + diccionarios | no aplica | aplica (crea) | no aplica | no aplica: servicio | no aplica | aplica (entrada propia, sin dependencias) | no aplica | no aplica |
| `utils/region.ts` | no aplica | no aplica | no aplica | no aplica: servicio | no aplica | aplica | no aplica | aplica (crea) |
| `utils/status.ts` | no aplica | aplica (texto es/en) | aplica (crea) | no aplica: servicio | aplica (icono + texto + color) | aplica | aplica (usa registro) | no aplica |
| `icons/index.ts` + `NIcon` | no aplica | no aplica | no aplica | aplica (HITO-003) | aplica (`aria-hidden`, NIcon.vue) | aplica (importacion por icono) | aplica (migra a `@lucide/vue`) | no aplica |
| `NDatePicker` (piloto) | aplica (control 44 -> compacto) | aplica ('Elegir fecha', 'Hoy', 'Borrar', aria) | no aplica: sin importes | aplica (HITO-003) | aplica (gridcell ya existe) | aplica | no aplica | aplica (reemplaza `'es-MX'` fijo, `NDatePicker.vue:21-22,77`) |
| `NObjectPicker` (piloto) | aplica | aplica ('Sin seleccion', `NObjectPicker.vue:32`) | no aplica | aplica (HITO-003) | aplica | aplica | no aplica | no aplica: sin fechas ni cifras |
| `NButton`, `NField`, `NSelect` (usan `--h-control`) | aplica por herencia del token; su adopcion plena es US-048 (HITO-019) | no aplica en este hito | no aplica | HITO-019 | HITO-019 | HITO-019 | no aplica | no aplica |

Cada celda "aplica" tiene paso en `plan.md`; la matriz de capturas (claro/oscuro x comodo/compacto x movimiento reducido), el contraste 4.5:1 / 3:1 y el lector de pantalla de los pilotos se ejecutan en HITO-003 (Histoire + Playwright + axe); en este hito se verifican de forma puntual en la demo (pasos 1.11, 3.6, 5.10).

## API definida (supuesto salvo donde se cita)

- `packages/ui/src/stores/density.ts`: `density: reactive({ mode: 'comfortable'|'compact' })`, `applyDensity()`, `initDensity(opts)` — supuesto — verificar nombres.
- `packages/ui/src/utils/i18n.ts`: `createI18n(opts)`, `useI18n()` (`t(key, params?)`), `provideI18n(app|setup)`, `extendDictionary(locale, entries)`; claves `nebula.<componente>.<texto>` — supuesto — verificar.
- `packages/ui/src/utils/region.ts`: `RegionalFormat` {id, locale BCP-47, dateStyle, currency, decimalSeparator, groupSeparator, phoneMask?, postalMask?} (campos supuesto — verificar), `registerRegion(format)`, `useRegion()`; built-in `mx`(es-MX, MXN), `us`(en-US, USD), `ca`(en-CA, CAD — supuesto — verificar; el frances de Canada queda como region anadible).
- `packages/ui/src/utils/status.ts`: `resolveStatus(id)`, `registerStatuses(table)`; tabla inicial generada a partir de `docs/catalog/catalogo-subestados.md`.

## Riesgos y supuestos

- Cambiar `--h-control`, `--sp-*` y `--tap` toca a los 22 componentes y 4 graficas existentes y a la demo; el efecto se verifica en la demo (paso 1.9) y la actualizacion fina es HITO-019. Supuesto — verificar: `--h-control` se usa en 8 puntos de `packages/ui/src` (grep `var(--h-control`); `--tap` esta definido pero no se consume en ningun archivo (grep `--tap` solo devuelve `tokens.css:45`).
- Valores de compacto (alturas, espaciados, fila) no estan en la biblia: son supuesto — verificar y se calibran segun ADR 0016.
- Catalogo de sub-estados puede no estar aprobado (AC-067.1 a 067.3): se declara en spec.
- Entorno de pruebas: jsdom hoy; happy-dom llega en HITO-003 (supuesto — verificar que las pruebas escritas aqui no usan APIs exclusivas de jsdom).
- Comentarios: ninguno en el codigo (`.claude/rules/comentarios.md`, hook `comment-check`). DESIGN.md no se modifica (CLAUDE.md).

## Preguntas abiertas para el usuario

1. Nombre y forma de la declaracion de densidad: atributo `data-density` en `<html>` (propuesto) frente a un token `--density` (ADR 0004). Valores de alturas y espaciados compactos.
2. AC-070.3 "precargado con un comando": se propone una funcion `registerRegion()` mas un archivo JSON `nebula.regions.json` importable. Confirmar si "comando" debe ser ademas un CLI (`npx nebula ...`) o basta la llamada de precarga.
3. Campos de `RegionalFormat` que difieren por pais (fecha, moneda, separadores, mascara de telefono/codigo postal) y si Canada es `en-CA` o ademas `fr-CA`.
4. Relacion idioma/region: ejes independientes (propuesto). Implica una nota de aclaracion respecto de ADR 0008 ("el idioma gobierna formatos"); confirmar.
5. Si el catalogo de sub-estados de HITO-001 no esta aprobado al llegar a US-053, ¿se acepta implementar con el catalogo propuesto?
6. Migracion de textos de `NDatePicker` y `NObjectPicker` en este hito (propuesto, como pilotos) frente a dejarla toda en HITO-019.
7. Navegadores (AC-051.3): ¿se acepta verificar solo Chromium en este hito y dejar Edge, Firefox y Safari para la matriz de HITO-003?

## Prueba simultanea

Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.
