# DEMO-NOTES — Nébula (demo del sistema de diseño)

> Bitácora de supuestos y ambigüedades recientes (referenciada por `CLAUDE.md` y la constitución). Contenido duradero reorganizado en `docs/concepts/calibration-assumptions.md`, `docs/concepts/library-demo-boundary.md`, `docs/catalog/design-tokens.md` y `docs/adr/0016-calibracion-de-valores-pendientes.md`. Si hay discrepancia, mandan esos documentos.

Aplicación ficticia en Vue 3 + Vite + TypeScript que usa `DESIGN.md` como sistema de diseño.
`DESIGN.md` no se modificó. No hay backend: los datos son locales (`src/data/mock.ts`).

## Ejecutar

```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # librería + demo
```

Atajos: `Ctrl K` enfoca la búsqueda, `T` cambia de tema, clic derecho en una fila abre sus acciones.

## Estructura (monorepo)

| Ruta | Contenido |
|---|---|
| `packages/tokens/css` | Fuente de verdad visual: `tokens.css`, `base.css`, `motion.css`, `layout.css`. |
| `packages/ui/src` | Librería `@nebula/ui`: `components/`, `charts/`, `stores/` (toasts, menu, theme), `utils/`, `icons/`. |
| `apps/demo/src` | Demo Nébula: carcasa (`components/layout`), `views/`, `data/`, `stores/`, adaptadores `UserAvatar*`. |

Ver `README.md` (raíz) y `packages/ui/README.md` para el uso de la librería.

## Valores pendientes de calibración que se resolvieron (DESIGN.md §17)

| Pendiente | Decisión en la demo |
|---|---|
| HEX del jade | Se deriva de un único matiz `--hue: 158` con HSL; `--p-400` ≈ `#80C9B1` solo como referencia. El secundario (`--s-600…800`) es la misma tonalidad más oscura, sin entrada independiente (§3.3). |
| Semánticos | Éxito 150°, información 214°, advertencia 36°, error 6°; fondo, texto, icono y énfasis por tema. Texto de estado diseñado para contraste ≥ 4.5:1 sobre su fondo tintado (comprobado a ojo y por construcción; no se ejecutó una auditoría formal). |
| Monoespaciada | JetBrains Mono (`@fontsource-variable`). |
| Escala tipográfica | 12 / 13 / 15 / 17 / 22 / 28 / 36 px. Sora solo en encabezados y cifras destacadas; Onest en todo el resto. |
| Sombras | Neumorfismo con par claro/oscuro + sombra definida (`--elev-1/2`, `--inset`); tarjetas con sombra perimetral combinada (`--card-shadow`); vidrio con `--float-shadow` y `--modal-shadow`. |
| Blur | 26 px (claro) / 30 px (oscuro) en vidrio; 10 px en el fondo del modal. |
| Curvas | `--ease-spring` (rebote suave), `--ease-out`, `--ease-soft`. Interfaz 100–150 ms; orgánicas 260–560 ms. |
| Breakpoints | Móvil ≤ 720 px, tableta ≤ 1100 px (sidebar se colapsa automáticamente). |
| Paginación, selección múltiple, acciones por fila, consulta visual | Paginación simple (5/8/12 por página), selección con barra flotante, menú de acciones por fila y constructor de consultas con condiciones Y/O. Son interpretaciones conservadoras, no decisiones aprobadas. |

## Supuestos y desviaciones

- **Iconos:** AnimateIcons no está disponible como MCP en este entorno; se usa **Lucide** (alternativa prevista en §7.1) con trazo 2.5 px. Los iconos «rellenos» se logran con un relleno translúcido del color actual.
- **Botones bordered:** son el único componente con borde de 1.5 px (permitido por §10.1); no se extendió a otros componentes.
- **Divisores de tabla:** 1 px muy tenue (`--divider`), único uso de líneas estructurales (§4).
- **Aurora:** los tonos cian y violeta aparecen únicamente en el fondo ambiental del tema oscuro (§3.5); no se usan como acento de componentes.
- **Gráficas:** usan jade, secundario y semánticos desde código (§3.4 permite paletas propias para gráficos).
- **Pestañas:** el indicador líquido estira primero el borde delantero y luego el trasero (efecto de gota). Los detalles se agrupan junto a su lista madre con conector, control de colapso y contador compacto (§9.3).
- **Ventanas flotantes:** el selector de objetos es arrastrable por la cabecera y redimensionable (`resize: both`). Otros modales no son arrastrables.
- **Modal:** escala desde el último punto de interacción (ratón o foco de teclado).
- **Sidebar colapsado:** los agrupadores abren un menú de vidrio con sus subelementos, así que sigue siendo navegable.
- **Movimiento reducido:** `prefers-reduced-motion` elimina rebotes, aurora y morfología; el isotipo de carga pasa a un pulso de opacidad.
- **Datos:** fecha «actual» fija en 20-nov-2026 para que los vencimientos sean coherentes. Cambios (estado, tareas, altas, bajas) viven en memoria y se pierden al recargar. Tema y color principal sí se guardan en `localStorage`.
- **Vidrio sobre fondo claro:** al ser incoloro, su separación depende sobre todo de borde luminoso y sombra; se subió la opacidad para priorizar legibilidad.

## Verificación realizada

- `vue-tsc` y `vite build` sin errores.
- Recorrido en navegador: todas las vistas, cambio de tema, menú contextual (clic derecho), menús de acciones, modales (confirmación y selector flotante), notificaciones, formulario con validaciones y flujo de creación exitosa, pestañas agrupadas, tablero de tareas.
- Resoluciones revisadas: 1440×900 y 1280×800 (escritorio), 900×800 (tableta), 390×844 (teléfono).
- Errores corregidos durante la revisión: orden de declaración en la lista de proyectos, regla `:global` que invertía colores en oscuro, modal que no abría (origen de escala), botones circulares del catálogo, fechas desfasadas por zona horaria, menú contextual cortado en el borde inferior.

## Ronda de revisión 1

- Indicador líquido de pestañas: se mide con `getBoundingClientRect` relativo a la tira (antes usaba `offsetLeft` del grupo).
- Navegación entre pestañas: botones anterior/siguiente, menú «todas las pestañas» y rueda del ratón para desplazar.
- `NDatePicker`: calendario propio (vidrio, teclado, mínimo, «Hoy»/«Borrar»). `NField` ya no admite `type="date"`.
- Preferencias → Movimiento: control real de tres estados (Sistema / Completo / Reducido).
- Clic derecho: directiva `v-ctx` por zona (pestañas, sidebar, filas, tarjetas, detalle, formulario, calendario, tablero) y menú general de respaldo (`utils/appMenu.ts`). Los campos de texto conservan el menú nativo.
- Corregidos: «seleccionar todos» (alternaba mal), avatares de Equipos.

## Pendientes conocidos

- No se hizo una auditoría de contraste automatizada ni pruebas con lector de pantalla.
- No se probó en navegadores distintos de Chromium ni en dispositivos táctiles reales.
- Arrastrar tarjetas del tablero usa HTML5 Drag & Drop (no funciona en táctil; el menú de cada tarjeta es la alternativa).
- Para dispositivos que no sostengan `backdrop-filter`, el vidrio degrada a un fondo semitransparente.

## Empaquetado como librería

- `@nebula/ui` se construye con Vite en modo librería (ESM, `vue` y `@lucide/vue` externos) y emite `dist/style.css` y tipos `.d.ts` con `vue-tsc`.
- Se desacopló de la demo: `NAvatar`/`NAvatarStack`/`NObjectPicker` reciben `name` y `hue` (no ids de usuarios ficticios); el tema vive en `theme` (con `storageKey`); `NDatePicker` acepta `today`; los servicios flotantes se montan con `NebulaProvider`.
- Validado: `vue-tsc` en ambos paquetes y la demo compila contra el paquete construido (`NEBULA_DIST=1`).
- Fuera de la librería (siguen en la demo): carcasa de aplicación (sidebar, pestañas, barra superior), tabla de proyectos, constructor de consultas, formularios.

## Ambigüedades de gobierno

- Ambigüedad: `DESIGN.md:53` (44 px en móvil) y `DESIGN.md:101` (cinco tonos) contradicen la biblia (24×24 px CSS y cuatro tonos). Resuelta por el ADR 0019, aprobado por Gestión de proyecto el 2026-12-05 y aplicado a `DESIGN.md`.
- Ambigüedad: el ADR 0008 dice que el idioma elegido también gobierna el formato de fechas y números; la biblia (US-070) define el formato regional como eje propio con México por defecto. La nota de ejes independientes está en el [ADR 0020](docs/adr/0020-lucide-vue-y-animateicons-punto-de-extension.md), en estado `proposed`, pendiente de aprobación.

## Objetivos táctiles (HITO-002)

- `TasksView.vue`, `button.proj` (18 px de alto): se acepta por la excepción de espaciado de WCAG 2.2, criterio 2.5.8.
- `TabStrip.vue`, botón de cerrar pestaña (`.x`): mide al menos 24×24 px CSS y está dentro de un elemento `role="tab"` clicable; la lectura estricta del anidamiento queda pendiente de la auditoría de accesibilidad.

## Pendientes de la auditoría visual (HITO-002, increment 1)

- No hay control de densidad en la interfaz de la demo; el parámetro `?density` queda guardado como preferencia.
- `--h-row` está definido pero ningún componente lo consume: las filas de tabla solo se reducen por el espaciado.
- Pestañas, chips, filas y buscador del selector de objetos tienen alturas fijas que no cambian en compacto.
- `NObjectPicker` pierde el foco al cancelar, aplicar o quitar un chip (WCAG 2.4.3).
- A 375 px y 320 px la tira de pestañas deja pestañas cortadas, con su botón de cerrar sin título visible o fuera de la zona visible.
- La auditoría con axe no se ejecutó: el servidor de accesibilidad no pudo lanzar su navegador.

## Pendientes de QA (HITO-002, increment 2)

- `NModal` («Cerrar ventana») y otros textos fijos quedan para HITO-019: `NProgress`, `GlassMenu`, `NLoader`, `FloatingBar` y `ToastHost`.
- El atributo `lang` del documento lo fija la aplicación consumidora; la demo lo deja en `es` aun con `?locale=en` (WCAG 3.1.2).
- Pérdida de foco: Tab dentro del calendario, y «Cancelar» o «Aplicar» en el selector de objetos.
- A 320 px el calendario se sale por la izquierda y el selector de objetos tiene desplazamiento horizontal interno.
- Una búsqueda larga sin espacios desborda la lista del selector de objetos.

## Pendientes de QA (HITO-002, increment 3)

- En las tablas de la demo, `.n-num` aplicado a un `th` no alinea a la derecha: gana el estilo de cabecera de `ProjectsView.vue`.
- `registerStatuses` acepta un icono aún no registrado, para no imponer orden respecto a `registerIcons`; la aplicación debe registrarlo.

## Pendientes de QA (HITO-002, increment 4)

- `IconName` sigue cerrado a los nombres de fábrica en las props `icon` de varios componentes; un nombre registrado por la aplicación requiere un cast.
- El ADR 0020 incluye, además de los iconos, la decisión de idioma y región; se aprueba o rechaza en bloque.
- `packages/ui/package.json` declara `@lucide/vue` como `^1.86.0`; el lock fija 1.86.0.
- `NIcon` acepta `size` y `stroke` negativos, y `registerIcons` no valida entradas fuera de tipo.
- Tras cerrar notificaciones con Escape, una capa siguió interceptando el clic en «Menú de perfil» (observado una vez, sin investigar).

## Pendientes de la auditoría visual (HITO-002, increment 5)

- `DESIGN.md` pide que las cifras de indicadores sean tabulares y se alineen a la derecha; es ambiguo si aplica a la cifra destacada de las tarjetas de Inicio, cuya composición (icono, rótulo, cifra) está alineada a la izquierda. Se aplican cifras tabulares y la alineación no se cambia.
- Entre 1101 y 1199 px la tarjeta de «Ingreso recurrente» no admite el importe al tamaño del título de página; la cifra se reduce para no salirse.

## Pendientes de calidad (HITO-003, increment 2)

- WebKit no arranca por librerías del sistema ausentes; la persona debe ejecutar `sudo npx playwright install-deps webkit`. Hasta entonces AC-051.3 queda pendiente para WebKit (paso 2.13) y el flujo de CI (paso 2.8) solo está verificado en parte.
- La historia de NButton no define el filtro `#nebula-goo` de `NLoader`: el estado cargando se captura sin ese efecto.
- La enmienda del ADR 0013 por Histoire sigue pendiente.

## Decisiones a revisar (HITO-003, increment 3)

- Para cumplir contraste, el piloto NButton usa tokens nuevos (`--filled-danger-bg`, `--text-on-danger`, `--link-strong`, `--danger-text`, `--ring-primary`, `--ring-error`). En oscuro, el botón de peligro relleno cambia el texto a `--text-on-primary` y su degradado va de `--error-ic` a `--error-em`. `DESIGN.md` no fija esos colores: requiere revisión de Gestión de proyecto.
- Las referencias locales de capturas quedaron desactualizadas por ese cambio de color; se regeneran con `test:visual -- --update-snapshots`.
- WebKit sin verificar en accesibilidad por falta de librerías del sistema.

## Pendientes de la auditoría SOLID y smoker (HITO-003)

- `forceState` sigue como prop de la API pública de `NButton`; solo lo usan las historias y las capturas.
- Duplicación sin refactorizar: `parseFlags` entre `thresholds.ts` y `budget.ts`, las constantes `ESTADOS` y la construcción de URL repetidas en los specs de `e2e/`, y `e2e/a11y.ts` mezcla auditoría axe y medición de contraste (conviene partirlo).
- `budget.ts` mezcla nombres en español (`evaluarPresupuesto`, `entradas`, `tope`, `motivo`) e inglés (`detectHeavy`, `splitChunks`); se mantienen por los contratos del plan.
- Las fixtures con fallos intencionales (`e2e/fixtures/*.story.vue`) entran al catálogo de Histoire y se publicarían con él.
- La demo (Catálogo visual) no tiene la fila `danger` de los botones.
- `vueStyles.ts` acepta `border-radius: 50%` (círculo) aunque la exención «porcentajes» de `bossdream.json` es más amplia; cualquier otro porcentaje no cero se marca.

## Deuda de la auditoría SOLID y smoker (HITO-004)

- El chrome de campo (etiqueta, contenedor hundido, anillo de foco, mensaje) se repite en 11 componentes; falta extraer `FieldShell` y un `PickerField` para los cuatro selectores.
- `clamp` existe en `slider.ts` y en `useNumericField.ts`; conviene unificar `slider.ts` y un módulo numérico común.
- `calendar.ts` mezcla fechas, meses, horas y rangos; conviene partirlo.
- `NDatePicker`, `NSelect` y `GlassMenu` siguen con su propia capa; falta migrarlos a `usePickerLayer` (HITO-013 la integra al servicio de capas).
- `NebulaMaskedInput` no admite registrar máscaras nuevas (`registerMask` extensible).
- El símbolo `%` de `NebulaPercentInput` no varía por región.
- `NebulaNumberInput` no responde a `PageUp` ni `PageDown`.
- `NebulaTimePicker` muestra siempre 24 horas (`hourCycle: 'h23'`), también en la región de Estados Unidos.
- El favicon de la demo responde 404.
- La demo no usa ningún componente nuevo de HITO-004.

- Pendiente ajeno a HITO-004: en la demo, el nombre accesible de un porcentaje se anuncia sin redondear.
