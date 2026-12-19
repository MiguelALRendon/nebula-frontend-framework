# Design — HITO-002 Requisitos visuales y regionales comunes

> Diseno del hito. Modulo: nuevo `requisitos-comunes` (no es un directorio: son tokens en `packages/tokens/css/`, servicios en `packages/ui/src/utils/` y `packages/ui/src/stores/`, y el registro `packages/ui/src/icons/`). Cubre FEAT-012, FEAT-013.

## Contexto

Capacidades que todo componente hereda: densidad (US-051), textos (US-052), cifras y estados (US-053), iconos (US-060), formato regional (US-070). Se construyen como servicios y tokens, no como componentes; los pilotos son `NebulaProvider` (ya con prefijo), `NDatePicker`, `NObjectPicker` e `NIcon` (nombres actuales; HITO-019 los renombra).

## Decisiones tomadas

| Decision | Elegida | Descartadas + por que | Fuente |
|---|---|---|---|
| Objetivo tactil y tonos | 24 px minimo (WCAG 2.2 2.5.8) y cuatro tonos | 44 px (AC-051.4 dice que no se exige); cinco tonos | biblia `requerimientos.md:1198-1215`, `biblia/notas.md:6`. ADR 0004 se cita SOLO para el mecanismo de densidad y esta superado en 44 px; lo reemplaza el ADR 0019 de HITO-001. ADR 0006 superado por ADR 0019 |
| Donde se declara la densidad | `data-density="comfortable\|compact"` en `document.documentElement` (patron de `applyTheme`, `packages/ui/src/stores/theme.ts:16-24`) o en un contenedor, con bloques de tokens `:root, [data-density='comfortable']` y `[data-density='compact']`; token informativo `--density` (ADR 0004); `NebulaProvider` expone la prop `density` | Prop por componente (duplica la configuracion en 138 componentes); solo el token `--density` como interruptor (CSS no selecciona reglas por el valor de una variable; se conserva como informativo y el atributo hace el cambio) | ADR 0004 (solo mecanismo), `theme.ts:16-24` |
| Diccionario de textos | Servicio propio con `provide/inject` y objeto reactivo, diccionarios `es` (defecto) y `en` incluidos; el generador pasa sus textos de dominio con `extend()` | vue-i18n (dependencia nueva: ADR 0014 exige un ADR corto con alternativa, peso y licencia para cualquier biblioteca nueva, `docs/adr/0014-rendimiento-y-dependencias-externas.md` seccion Decision Outcome; no la prohibe, simplemente no hay necesidad declarada); textos fijos (es el problema) | ADR 0008 (textos internos, etiquetas accesibles, meses y dias), AC-052.1/052.2 |
| Relacion idioma / formato regional | EJES INDEPENDIENTES: `locale` (es/en, diccionario) y `region` (mx/us/ca, formato). Por defecto `locale=es`, `region=mx`. La libreria NO deriva region del idioma | Derivar el formato del idioma (ADR 0008 "Neutral": el idioma gobierna formatos): rompe el caso es + EE. UU. y duplica US-070 | ADR 0008 consecuencia neutral; biblia AC-070.1/070.2. Diferencia con ADR 0008 se registra en el ADR 0020 como nota (pregunta abierta 4) |
| Dependencia de iconos | `@lucide/vue` 1.86.0 (ISC), reemplaza `lucide-vue-next`; AnimateIcons solo via `registerIcons` | lucide-vue-next (obsoleta en npm); integracion oficial de AnimateIcons (sin licencia declarada ni documentacion Vue, `docs/adr/0007-iconografia-lucide-base-animateicons-opcional.md:41`) | notas.md:8; ADR 0020 (nuevo, reemplaza lo de lucide-vue-next en ADR 0003:24 y ADR 0007) |
| Estados de negocio | `resolveStatus(subestado)` devuelve `{tone, icon, labelKey}`; los tonos reutilizan tokens existentes `--success-*`, `--info-*`, `--warning-*`, `--error-*` (`packages/tokens/css/tokens.css:68-71,97-100`) y cada sub-estado usa el icono que le asigna el catalogo de HITO-001, anadido al registro `icons` si falta | Anadir colores o un quinto tono (AC-053.3 prohibe anadir colores) | biblia AC-053.2/053.3; catalogo `docs/catalog/catalogo-subestados.md` (HITO-001) |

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

Cada celda "aplica" tiene paso en `plan.md`; la matriz de capturas (claro/oscuro x comodo/compacto x movimiento reducido), el contraste 4.5:1 / 3:1 y el lector de pantalla de los pilotos se ejecutan en HITO-003 (Histoire + Playwright + axe); en este hito se verifican de forma puntual en la demo (pasos 1.11, 3.6, 5.10). El presupuesto US-057 no se mide aqui (la medicion la instala HITO-003); ninguna dependencia nueva de runtime entra aparte de la sustitucion de Lucide.

## API publica que exporta este hito

Fuente unica de nombres y firmas para los demas hitos: citar esta seccion por su titulo, no por numero de linea. Todo se exporta desde `packages/ui/src/index.ts` salvo lo marcado como CSS. Los nombres quedan fijados por este plan; cambiarlos exige actualizar esta seccion.

### Densidad — `packages/ui/src/stores/density.ts` (US-051)

```ts
export type DensityMode = 'comfortable' | 'compact'
export interface DensityOptions { storageKey?: string; mode?: DensityMode }
export const density: { mode: DensityMode }
export function applyDensity(): void
export function initDensity(options?: DensityOptions): void
```

- `density` es reactivo. `applyDensity()` escribe `document.documentElement.dataset.density` y no hace nada si no existe `document`. `initDensity` aplica la precedencia guardado en `${storageKey}-density` > `options.mode` > `comfortable`, observa `density.mode` para aplicar y guardar, y trata todo valor invalido como `comfortable`. `storageKey` por defecto `nebula`.
- CSS (`@nebulafrw/tokens`): atributo `data-density="comfortable|compact"` en `<html>` o en cualquier contenedor; tokens `--density` (informativo: `comfortable` o `compact`), `--h-control`, `--h-control-sm`, `--h-control-lg`, `--h-row`, `--sp-2` a `--sp-6` y `--tap` (objetivo tactil minimo, 24px en ambos modos). No existen `--target-min` ni ningun otro token tactil. Los componentes consumen los tokens derivados; `--density` no se usa en calculos.

### Textos — `packages/ui/src/utils/i18n.ts` y `utils/i18n/{es,en}.ts` (US-052)

```ts
export type NebulaLocale = 'es' | 'en'
export type Dictionary = Record<string, string>
export type TranslateParams = Record<string, string | number>
export interface NebulaI18n { readonly locale: NebulaLocale; t(key: string, params?: TranslateParams): string }
export const NEBULA_I18N: InjectionKey<NebulaI18n>
export function createI18n(options?: { locale?: NebulaLocale; dictionaries?: Partial<Record<NebulaLocale, Dictionary>> }): NebulaI18n
export function useI18n(): NebulaI18n
export function setLocale(locale: NebulaLocale): void
export function extendDictionary(locale: NebulaLocale, entries: Dictionary): void
```

- `useI18n()` devuelve la instancia inyectada con `NEBULA_I18N` si la aplicacion la proporciono; si no (o fuera de `setup`), la instancia global, que es la que cambian `setLocale` y `NebulaProvider`. Se comprueba con `hasInjectionContext()`; los componentes la obtienen en el nivel superior de `setup`.
- `t` busca en el idioma activo, despues en `es` y, si no existe, devuelve la clave. `{param}` se interpola; un parametro ausente deja `{param}`. Un idioma desconocido cae a `es`. `extendDictionary` es global y reactivo. No hay motor de plurales: claves separadas (`...One`, `...Many`). Claves `nebula.<componente>.<texto>`; estados `nebula.status.<id>`.

### Formato regional — `packages/ui/src/utils/region.ts` (US-070)

```ts
export interface RegionalFormat { id: string; locale: string; currency: string; firstDayOfWeek: 0 | 1; phoneMask?: string; postalMask?: string }
export interface FormatContext { region?: string; lang?: NebulaLocale }
export const regionState: { active: string }
export function setRegion(id: string): void
export function useRegion(id?: string): RegionalFormat
export function registerRegion(format: RegionalFormat): void
export function loadRegions(config: string | RegionalFormat[]): void
export function formatDate(value: Date | string | number, options?: Intl.DateTimeFormatOptions, context?: FormatContext): string
export function formatNumber(value: number, options?: Intl.NumberFormatOptions, context?: FormatContext): string
export function formatMoney(value: number, options?: Intl.NumberFormatOptions, context?: FormatContext): string
export function getNumberSeparators(regionId?: string): { decimal: string; group: string }
```

| id | locale | currency | firstDayOfWeek | phoneMask | postalMask |
|---|---|---|---|---|---|
| `mx` (defecto) | es-MX | MXN | 1 | `###-###-####` | `#####` |
| `us` | en-US | USD | 0 | `(###) ###-####` | `#####` |
| `ca` | en-CA | CAD | 0 | `(###) ###-####` | `A#A #A#` |

- Valores de `firstDayOfWeek` y mascaras (`#` digito, `A` letra): supuesto — verificar (pregunta abierta 3). `mx` conserva el lunes que usa hoy `NDatePicker`.
- `useRegion` y `setRegion` con id desconocido caen a `mx` y avisan una sola vez por id con `console.warn`. `registerRegion` lanza `Error` si falta `id`, `locale`, `currency` o `firstDayOfWeek`, si `locale` o `currency` no son validos, o si el `id` ya existe. Validez: `locale` es invalido si `Intl.DateTimeFormat.supportedLocalesOf(locale)` lanza o devuelve vacio; `currency` si no esta en `Intl.supportedValuesOf('currency')` (los constructores de `Intl` aceptan `ZZZ` y `zz-ZZ` sin error; ensayo 2026-12-04). `loadRegions` acepta el texto JSON o el arreglo ya importado; es atomico: si una entrada falla no registra ninguna.
- Regla de etiqueta `Intl` en `formatDate`: sin partes textuales (sin `month` `long|short|narrow`, sin `weekday`, sin `dateStyle` `long|full|medium`) usa `region.locale`; con partes textuales usa `region.locale` si su idioma coincide con `lang` (por defecto, el idioma global) y `${lang}-${pais de region.locale}` si no. Asi el idioma gobierna las palabras y la region el orden numerico. Una cadena `YYYY-MM-DD` se interpreta a mediodia local; una fecha invalida devuelve cadena vacia.
- `formatNumber` y `formatMoney` usan `region.locale`; `formatMoney` usa `region.currency`. Con `style: 'percent'` el valor es fraccion (0.5 es 50 %), como en `Intl`. Tamanos en bytes: `style: 'unit'` de `Intl`.

### Estados — `packages/ui/src/utils/status.ts` (US-053)

```ts
export type StatusTone = 'success' | 'info' | 'warning' | 'error'
export interface StatusDefinition { tone: StatusTone; icon: string; labelKey: string }
export type StatusTable = Record<string, StatusDefinition>
export function resolveStatus(id: string): StatusDefinition
export function hasStatus(id: string): boolean
export function registerStatuses(table: StatusTable): void
```

- La tabla inicial reproduce `docs/catalog/catalogo-subestados.md` (ids, tono, icono por sub-estado, texto es y en). `resolveStatus` lanza `Error` con un id desconocido; quien quiera degradar sin error consulta antes `hasStatus`. `registerStatuses` es atomico y lanza si el tono no es uno de los cuatro o el id ya existe. `icon` es una clave del registro `icons`. El texto se obtiene con `useI18n().t(labelKey)`.
- CSS: clase `.n-num` en `packages/tokens/css/base.css` (cifras tabulares a la derecha).

### Iconos, Provider, plugin y archivo de regiones

- `icons`, `registerIcons(extra)` e `IconName` conservan nombre y firma (`icons/index.ts:29-33`). El registro no es reactivo: registrar antes de montar los componentes.
- `NebulaProvider`: props opcionales `density?: DensityMode`, `locale?: NebulaLocale`, `region?: string`. Una prop ausente no modifica el estado global; una presente lo fija y lo sigue reactivamente. Hay un solo Provider por aplicacion.
- `NDatePicker`: prop opcional `region?: string` que prevalece sobre la activa.
- `app.use(NebulaUI, { theme?, density?: DensityOptions, locale?: NebulaLocale, region?: string })`.
- Archivo `nebula.regions.json`: arreglo de `RegionalFormat`; la aplicacion lo importa y lo precarga con `loadRegions`.

## Riesgos y supuestos

- Cambiar `--h-control`, `--sp-*` y `--tap` toca a los 22 componentes y 4 graficas existentes y a la demo; el efecto se verifica en la demo (paso 1.9) y la actualizacion fina es HITO-019. Supuesto — verificar: `--h-control` se usa en 8 puntos de `packages/ui/src` (grep `var(--h-control`); `--tap` esta definido pero no se consume en ningun archivo (grep `--tap` solo devuelve `tokens.css:45`).
- Valores de compacto (alturas, espaciados, fila) no estan en la biblia: son supuesto — verificar y se calibran segun ADR 0016.
- Catalogo de sub-estados puede no estar aprobado (AC-067.1 a 067.3): se declara en spec.
- Entorno de pruebas: jsdom hoy; happy-dom llega en HITO-003 (supuesto — verificar que las pruebas escritas aqui no usan APIs exclusivas de jsdom).
- Ensayo en copia (2026-12-04): `tsx/cjs` + `tests/support/vue-sfc.cjs` montan `NIcon`, `NDatePicker`, `NObjectPicker` y `NebulaProvider` en cucumber; `@lucide/vue` 1.86.0 pasa typecheck, `build:lib` y build de la demo en dist; Stryker solo muta los `.vue` con el ignorer del plan, paso 1.0(e). Devdependencias nuevas en la raiz: `@happy-dom/global-registrator`, `happy-dom` (^21), `esbuild`, `@stryker-mutator/api`.
- Comentarios: ninguno en el codigo (`.claude/rules/comentarios.md`, hook `comment-check`). DESIGN.md no se modifica (CLAUDE.md).

## Preguntas abiertas para el usuario

1. Supuesto — verificar: valores de alturas y espaciados compactos (recomendado: los del paso 1.1). La declaracion queda fijada: atributo `data-density` mas token informativo `--density`.
2. AC-070.3 "precargado con un comando": se propone una funcion `registerRegion()` mas un archivo JSON `nebula.regions.json` importable. Confirmar si "comando" debe ser ademas un CLI (`npx nebula ...`) o basta la llamada de precarga.
3. Supuesto — verificar: primer dia de semana y mascaras de la tabla de regiones, y si Canada es solo `en-CA` (recomendado; `fr-CA` se anade por archivo de configuracion).
4. Relacion idioma/region: ejes independientes (propuesto). Implica una nota de aclaracion respecto de ADR 0008 ("el idioma gobierna formatos"); confirmar.
5. Si el catalogo de sub-estados de HITO-001 no esta aprobado al llegar a US-053, ¿se acepta implementar con el catalogo propuesto?
6. Migracion de textos de `NDatePicker` y `NObjectPicker` en este hito (propuesto, como pilotos) frente a dejarla toda en HITO-019.
7. Navegadores (AC-051.3): ¿se acepta verificar solo Chromium en este hito? HITO-003 paso 2.13 recoge Firefox y WebKit sobre el piloto y trata Edge como Chromium (supuesto — verificar; recomendado aceptar). AC-051.3 se reporta aqui como parcial.
8. La aprobacion humana del checklist (AC-066.2) y del catalogo de sub-estados (AC-067.2) puede seguir pendiente. Recomendado: no bloquear este hito (no crea componentes) y reportar AC-053.2 como pendiente de esa aprobacion.

## Prueba simultanea

Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.
