# DEMO-NOTES — Nébula (demo del sistema de diseño)

> Bitácora de supuestos y ambigüedades recientes (referenciada por `CLAUDE.md` y la constitución). Contenido duradero reorganizado en `docs/concepts/calibration-assumptions.md`, `docs/concepts/library-demo-boundary.md`, `docs/catalog/design-tokens.md` y `docs/adr/0016-calibracion-de-valores-pendientes.md`. Si hay discrepancia, mandan esos documentos.

Aplicación ficticia en Vue 3 + Vite + TypeScript que usa `DESIGN.md` como sistema de diseño.
`DESIGN.md` solo cambia mediante ADR aprobado (ver su historial de enmiendas). No hay backend: los datos son locales (`src/data/mock.ts`).

## Ejecutar

```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # librería + demo
```

Atajos: `Ctrl K` abre la paleta de comandos, `T` cambia de tema, clic derecho en una fila abre sus acciones.

## Estructura (monorepo)

| Ruta | Contenido |
|---|---|
| `packages/tokens/css` | Fuente de verdad visual: `tokens.css`, `base.css`, `motion.css`, `layout.css`. |
| `packages/ui/src` | Librería `@miguelalrendon/ui`: `components/`, `charts/`, `stores/` (toasts, menu, theme), `utils/`, `icons/`. |
| `apps/demo/src` | Demo Nébula: `App.vue` (compone la carcasa de `@miguelalrendon/ui`), `views/`, `data/`, `stores/`, adaptadores `UserAvatar*`. |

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

- La accesibilidad con lector de pantalla y las pruebas en dispositivos táctiles reales requieren revisión humana.
- Resuelto: auditoría con axe de la demo (Inicio, Proyectos y Nuevo proyecto, claro y oscuro) sin violaciones críticas ni serias. La de los componentes anteriores a HITO-004 es el paso 3.18 de `plans/hito-019-actualizacion-26-existentes/tasks.md`.
- Resuelto: el tablero de tareas arrastra con puntero, también en táctil por el asa de cada tarjeta.
- Para dispositivos que no sostengan `backdrop-filter`, el vidrio degrada a un fondo semitransparente.

## Empaquetado como librería

- `@miguelalrendon/ui` se construye con Vite en modo librería (ESM, `vue` y `@lucide/vue` externos) y emite `dist/style.css` y tipos `.d.ts` con `vue-tsc`.
- Se desacopló de la demo: `NAvatar`/`NAvatarStack`/`NObjectPicker` reciben `name` y `hue` (no ids de usuarios ficticios); el tema vive en `theme` (con `storageKey`); `NDatePicker` acepta `today`; los servicios flotantes se montan con `NebulaProvider`.
- Validado: `vue-tsc` en ambos paquetes y la demo compila contra el paquete construido (`NEBULA_DIST=1`).
- Carcasa, tabla, constructor de consultas y formularios de la demo usan los componentes de la librería; en la demo quedan los datos, el estado y la evaluación de filtros.

## Ambigüedades de gobierno

- Ambigüedad: `DESIGN.md:53` (44 px en móvil) y `DESIGN.md:101` (cinco tonos) contradicen la biblia (24×24 px CSS y cuatro tonos). Resuelta por el ADR 0019, aprobado por Gestión de proyecto el 2026-12-05 y aplicado a `DESIGN.md`.
- Ambigüedad: el ADR 0008 dice que el idioma elegido también gobierna el formato de fechas y números; la biblia (US-070) define el formato regional como eje propio con México por defecto. La nota de ejes independientes está en el [ADR 0020](docs/adr/0020-lucide-vue-y-animateicons-punto-de-extension.md), aprobado por Gestión de proyecto el 2026-12-12.

## Objetivos táctiles (HITO-002)

- Resuelto: `TasksView.vue`, `button.proj` mide al menos `--tap`.
- Resuelto: la demo usa `NebulaTabStrip`; el botón de cerrar mide al menos 24×24 px CSS y ya no se anida dentro de `role="tab"`.

## Pendientes de la auditoría visual (HITO-002, increment 1)

- Resuelto: control de densidad en Preferencias; las filas de la tabla de la demo consumen `--h-row`; pestañas, chips y buscadores siguen los tokens de densidad. Las filas y chips del selector de objetos son de `plans/hito-019-actualizacion-26-existentes/tasks.md`, 2.14.
- Resuelto: `NObjectPicker` devuelve el foco al cancelar, aplicar o quitar un chip.
- Resuelto: hasta 480 px la tira muestra solo la pestaña activa completa y «Todas las pestañas» da acceso al resto.

## Pendientes de QA (HITO-002, increment 2)

- Los textos fijos de `NProgress`, `GlassMenu`, `NLoader`, `FloatingBar` y `ToastHost` son de `plans/hito-019-actualizacion-26-existentes/tasks.md`, 3.1 a 3.5 y 3.7a.
- Resuelto: la demo fija `lang` según `?locale`; Tab se queda dentro del calendario; el selector de objetos devuelve el foco; a 320 px ni el calendario ni el selector se salen y una búsqueda larga se parte.

## Pendientes de QA (HITO-002, increment 3)

- Resuelto: `.n-num` alinea a la derecha la cabecera y las celdas de la tabla de la demo.
- Resuelto: `registerStatuses` sigue sin imponer orden y `NIcon` avisa en consola al pintar un icono sin registrar.

## Pendientes de QA (HITO-002, increment 4)

- Resuelto: un nombre propio de icono se declara ampliando la interfaz `NebulaIconRegistry` y ya no requiere cast.
- Resuelto: ADR 0020 aprobado; `@lucide/vue` fijado en `1.86.0`; `NIcon` ignora `size` y `stroke` no positivos y `registerIcons` rechaza entradas no válidas.
- Resuelto: el panel de notificaciones de la demo se cierra con Escape, devuelve el foco a la campana y retira la capa que interceptaba el clic en «Menú de perfil».

## Pendientes de la auditoría visual (HITO-002, increment 5)

- Resuelto (decisión del responsable, 2026-12-12): la cifra destacada de las tarjetas de Inicio queda alineada a la izquierda, con cifras tabulares.
- Entre 1101 y 1199 px la tarjeta de «Ingreso recurrente» no admite el importe al tamaño del título de página; la cifra se reduce para no salirse.

## Pendientes de calidad (HITO-003, increment 2)

- Resuelto: la historia de `NButton` monta `NebulaProvider` y el estado cargando usa el filtro `#nebula-goo`.
- Resuelto: enmienda del ADR 0013 aprobada el 2026-12-12 ([ADR 0029](docs/adr/0029-referencias-de-capturas-versionadas-y-comparacion-en-ci.md)): referencias versionadas y comparación visual solo en CI.

## Decisiones a revisar (HITO-003, increment 3)

- Resuelto: los tokens de contraste de `NButton` quedaron aprobados y formalizados en el ADR 0028 y en `DESIGN.md` §10.1.

## Pendientes de la auditoría SOLID y smoker (HITO-003)

- Resuelto: `forceState` sale de `NButton` y `NField`; las muestras usan las clases `f-hover`, `f-pressed`, `f-focus` y `sunk focus`.
- Resuelto: `parseFlags` compartido (`utils/quality/flags.ts`), listas de variantes en `e2e/variants.ts`, `a11y.ts` separado de `contrast-measure.ts`, `budget.ts` y `perf-budget.json` en inglés (`cap`, `entries`, `reason`), fixtures fuera del catálogo publicado y fila de peligro en el catálogo de la demo.
- `vueStyles.ts` acepta como radio en porcentaje solo `50%` (círculo): es intencional, porque otro porcentaje sería un radio fuera de los tokens.

## Deuda de la auditoría SOLID y smoker (HITO-004)

- Resuelto: `FieldShell` y `PickerField`; `clamp` en `utils/number.ts`; `calendar.ts` repartido en `utils/date/`; `registerMask`; signo de porcentaje y ciclo de 12 o 24 horas por región; `PageUp` y `PageDown` en campos numéricos; favicon; componentes de HITO-004 en el catálogo de la demo; porcentaje redondeado en `NProgress`.
- La migración de `NDatePicker`, `NSelect` y `GlassMenu` a capas es de `plans/hito-013-superposiciones-y-flotantes/tasks.md`, 1.10, 1.13 y 1.22, y de `plans/hito-019-actualizacion-26-existentes/tasks.md`, 2.12a y 2.13a.

## Deuda resuelta: contorno de controles (CL-04, 2026-12-07)

- Los 12 componentes de HITO-004 con CL-04 «no cumple» y NebulaCombobox definían el límite del campo y de sus botones solo con sombra neumórfica: a lo sumo 1.58:1 en claro y 1.15:1 en oscuro contra el fondo (cálculo con los valores de `--sh`, `--sh-def` y `--hl` a opacidad plena).
- Solución sin bordes estructurales: `--ring-primary` (sombra inset de 1.5 px, permitida por DESIGN.md §10.4 y §6.2) pasa a usar `--link` en claro (antes `--primary-lo`, 2.28:1) y se suma a la sombra de campos, disparadores, botones internos, `NCheckbox`, días y horas elegidos del calendario, meses elegidos y opciones activas. Medido en Chromium: 4.25 a 4.40:1 en claro y 6.67 a 7.36:1 en oscuro contra la superficie exterior (`expectControlRings` en los specs de accesibilidad).
- `NCheckbox` cambia la marca de `--s-700` (2.44:1 en oscuro) a `--link-strong`, y su radio de 9 px a `calc(var(--r-sm) * 0.65)`.
- El cambio de `--ring-primary` también afecta a `NButton` con `variant="bordered"` (sube de 2.28:1 a 4.25:1 en claro); el filled principal suma el mismo contorno. Su registro quedó evaluado el 2026-12-07.
- El anillo de foco de `NebulaRadio` usa `--link-strong` y el halo de la perilla de `NebulaSlider` y `NebulaRangeSlider` crece `--sp-1`; en oscuro el degradado del botón de peligro relleno pasa a `--error-fg` → `--error-ic` (texto 6.27:1 como mínimo). La suite `@a11y` completa pasa en Chromium.

## Pendientes de la regresión entre navegadores (2026-12-07)

- Resuelto: la suite e2e completa pasa en Chromium y WebKit, con referencias visuales locales.
- Paso del responsable: ejecutar `visual-baseline.yml` en GitHub, descargar el artefacto `visual-references` y commitearlo en `packages/ui/e2e/__screenshots__/`. En local ya no hay comparación visual (ADR 0029).

## Ambigüedades de HITO-005

- Resuelto (AC-008.2): dos etiquetas que solo difieren en mayúsculas son duplicadas y se conserva la primera grafía; los acentos distinguen. `maxLength` cuenta grafemas (`Intl.Segmenter`).

## Auditorías smoker y SOLID de HITO-005 (2026-12-08)

- Resuelto: `NebulaCascader` recalcula su superficie al abrir o cerrar un nivel; Escape cierra desde cualquier punto del diálogo; con todos los nodos de un nivel deshabilitados el foco queda en el diálogo.
- Resuelto: `NebulaCombobox` y `NebulaMultiSelect` aplican `maxHeight` con `placeBeside` (lado con más espacio, sin tapar el campo) y desplazamiento interno de la lista.
- Resuelto: `usePickerLayer` pasa a `usePopoverLayer` (`popoverLayer.ts`, `field` en `LayerOptions`, `deferCheck` compartido); `useListbox` reúne teclas, apertura y clic del campo, y lo usan también `NSelect` y la búsqueda de `NObjectPicker` (`matchesText`); `TagChip` usa clases estables; hoja compartida `field-listbox.css`.
- Resuelto: tokens `--fw-soft`, `--fw-medium`, `--fw-strong`, `--fw-bold`, `--fw-heavy`, `--op-disabled` y sus variantes `-cell`, `-item`, `-control` e `-input`, `--press-scale`, `--dur-press`, `--dur-shake`, `--dur-spring`, `--dur-lift`, `--dur-swing`, `--dur-pop`, `--fs-2xs` y halos `--halo-focus`, `--halo-error`, `--halo-error-strong` y `--halo-success`; fuera de las definiciones de `tokens.css` no quedan literales de peso, opacidad deshabilitada, 360 ms ni `scale(0.94)` en `packages/ui/src` ni en `packages/tokens/css`. Sin comentarios en `packages/ui/src` (queda la directiva `/// <reference types="vite/client" />` de `env.d.ts`, que no es comentario sino instrucción del compilador).
- Al tocar componentes heredados por estos cambios, quedaron con pruebas propias: gráficas, `GlassMenu` (que además ya retira su escucha de clic fuera al desmontarse), `NModal`, `TooltipHost`, `vTooltip`, `vCtx`, `lastPointer`, `theme`, `useMedia`, `NAvatarStack`, `NBadge`, `NCard`, `NField`, `NLoader`, `NSegmented`, `NSwitch` y `NSelect`.
- `applyCombo` de los specs espera a que terminen las transiciones del cambio de tema: se medían colores a medio camino.

## Segunda ronda de auditorías de HITO-005 (2026-12-09)

- Resuelto en `NebulaOtpInput`: Tab sale del grupo (el foco solo se reubica con clic), el autorrelleno sustituye el código, `complete` vuelve a emitirse tras quedar incompleto y pegar conserva el resto.
- Resuelto: el foco entra en `GlassMenu`; `NSelect` sin opciones no falla y Tab no deja el foco en el documento; `NebulaCascader` vuelve con ← desde un nivel deshabilitado; `NebulaRating` apaga las estrellas al limpiar.
- Resuelto en `NebulaFileUpload`: textos largos sin espacios se parten, el foco pasa a la fila vecina al quitar o cancelar y los valores no numéricos se muestran como cero. Sus reglas viven en `utils/fileRules.ts` y el tamaño en `formatSize` (`utils/region.ts`).
- `NProgress` pasa a relleno sólido con contorno `--ring-primary` (tonos `-ic`), y `NebulaFileUpload` lo reutiliza. Afecta a las barras de la demo.
- Las listas flotantes y los selectores (decisión de HITO-010) garantizan alto para una opción. Con menos de 68 px libres pasan a modo ajustado (sin separación y relleno vertical `--sp-1`, 60 px): a 1280x200 `NebulaMultiSelect` con etiquetas (campo de 51.5 a 139.5 px, 60.5 px libres debajo) ya no tapa el campo. Si ningún lado tiene 60 px pero el campo y una opción caben en la ventana, el campo se desplaza al borde superior antes de colocar la lista; solo en una ventana más baja que esa suma la superficie se superpone al campo.

## Separación del modal (TD-22, 2026-12-12)

- `NModal` se sustituye sin alias por `NebulaDialog` y `NebulaFloatingWindow` (renombrado sin alias, paquete sin publicar). La prop `width` pasa a `size`: `sm` 460, `md` 560 y `lg` 620 px; el modal del catálogo de la demo pasa de 480 a 460 px.

## Doble anillo de foco y verificación local (2026-12-12)

- Resuelto: el anillo global de `base.css` usa `:where(:focus-visible)`, así que el `outline: 0` de cada campo gana con cualquier orden de carga; un `NField` con estado de éxito muestra además el foco (`--halo-success-strong`). Lo cubre `apps/demo/e2e/focus.spec.ts`.
- Decisión del responsable: en local el e2e corre solo en Chromium y sin mutación; la mutación y WebKit van en CI (enmienda del ADR 0012).

## Decisiones de HITO-007 (2026-12-13)

- `DESIGN.md` §10.5 y §11 no fijan paginación, acciones masivas ni grupos lógicos; este hito los toma de US-015 a US-018 sin modificar `DESIGN.md`.
- Decisión del responsable: `NebulaTable` ordena localmente y además emite el orden; la prop `manual-sort` apaga el orden local.
- Decisión del responsable: los totales los aporta la aplicación (prop `totals`, por clave de columna); la tabla no suma.
- Decisión del responsable: el selector de columnas usa botones subir y bajar más arrastre.
- Decisión del responsable: la paginación se oculta con menos de 5 filas y la selección se conserva al cambiar de página.
- Decisión del responsable: el constructor de consultas admite 4 niveles y pasa a modo angosto bajo 480 px; un valor vacío no bloquea «Aplicar».
- Decisión del responsable, operadores: texto `contains|eq|neq`; número `eq|neq|gte|lte`; enumeración `eq|neq`; fecha `eq|before|after`.
- Resuelto: la opción elegida de `NSegmented` daba 4.24:1 en claro; usa `--link-strong`.
- Resuelto: el disparador de `NDatePicker` incluye la fecha elegida en su nombre accesible (axe `label-content-name-mismatch`), igual que `NSelect`.
- Pendiente de revisión manual: `aria-modal` del panel de `NebulaQueryBuilder` puede ocultar al lector de pantalla los desplegables teletransportados.
- Resuelto: el panel de `NebulaQueryBuilder` toma su capa de la pila de modales (`--z-modal` más su nivel), así que dentro de `NebulaDialog` queda delante; `--z-query-panel` se retira.

## Decisiones de HITO-008 (2026-12-13)

- Decisión del responsable: la lista seleccionable no tiene acciones por fila (un `option` no admite controles).
- Decisión del responsable: `NebulaTransfer` permite reordenar la lista de asignados, por teclado y por arrastre reutilizando `utils/useReorderDrag`; amplía el plan.
- Decisión del responsable: el estado vacío tiene tres ilustraciones SVG propias con tokens (lista vacía, sin resultados y error).
- Decisión del responsable: aprobados los nombres de API del plan; el selector de árbol usa ventana bajo 480 px de contenedor y pantalla completa con viewport de 720 px o menos; la animación es solo CSS; el estado de negocio es opcional en la lista.
- Interpretación conservadora (US-019): `activate` solo se emite en listas seleccionables, porque sin selección las filas no reciben foco y el doble clic quedaría sin alternativa de teclado; ahí se opera con las acciones de fila.
- Interpretación conservadora (US-019): `NebulaListItem` suma el slot `status` para que `NebulaList` pinte el sub-estado.
- Interpretación conservadora (US-020): un nodo deshabilitado no se selecciona, pero sí se puede expandir.
- Interpretación conservadora (US-021): el contador «n de m» de `NebulaTransfer` es elementos de esa lista sobre el total; subir y bajar actúan cuando hay exactamente un asignado seleccionado; limpiar `NebulaTreeSelect` emite `null`, como `NebulaCombobox` (decisión del responsable).
- Interpretación conservadora (US-022): el arrastre de `NebulaSortableList` reutiliza `utils/useReorderDrag` (previsualiza el orden y emite al soltar); «Reordenar lista» no aparece en un contenedor ancho de escritorio, donde basta el desplazamiento; Enter equivale a Espacio en el asa y salir con Tab cancela.
- Decisión del responsable: aprobadas las interpretaciones conservadoras anteriores.
- Ids repetidos: `NebulaTree` y `NebulaTransfer` muestran solo la primera aparición; `NebulaSortableList` conserva todos, porque descartarlos perdería datos al reordenar. Los tres avisan en consola.

## Decisiones de HITO-009 (2026-12-13)

- Decisión del responsable: las migas de `NebulaTopbar` son enlaces navegables y la aplicación decide el destino (`href` de cada miga o evento `crumb-click`).
- Decisión del responsable: las pestañas declaran `closable`; sustituye a la prop `pinned` del plan (se aplica en el increment de `NebulaTabStrip`).
- Decisión del responsable: un cuarto nivel de la barra lateral no se pinta y deja aviso en consola.
- Decisión del responsable: aprobado el resto de «Preguntas abiertas» del diseño con su recomendación: `provide`/`inject` con piezas utilizables sueltas, nombres del contrato mínimo, `NavNode` interno, tokens de capa propios para el panel, elegir un ítem abre la pestaña con `resolveTab` como escape, sin atajo global en la librería, barra contraída en `BP.tablet`, botones del `tablist` fuera del árbol accesible y `overflow: hidden` de `base.css` sin tocar. Capturas de referencia y lector de pantalla quedan pendientes.
- Decisión del responsable: las capas de los paneles encajan en la escala existente de `tokens.css`, no en los 850/851 del plan.
- Forma de las migas: `{ id?, label, href? }`. Con `interactive`, una miga con `id` y sin `href` enlaza a `#`, cancela la navegación y solo avisa; sin `id` ni `href` (grupo) es texto.
- Interpretación conservadora: un elemento deshabilitado de `NebulaSidebar` ni se elige ni se expande. `NebulaTree` sí expande sus nodos deshabilitados.
- Decisión del responsable: `NebulaTopbar` admite `searchPlaceholder` para el texto de ejemplo del buscador; sin la prop sale del diccionario.
- El anillo de foco de los botones internos de campo (`.n-field-action`: contraseña, número, hora, búsqueda, combobox y árbol) va por dentro del botón (`styles/field-shell.css`): por fuera se montaba sobre el contorno del campo (mínimo 1.63:1 en claro y 2.30:1 en oscuro).
- `ShellTab.closable` vale `true` si no se declara. Cerrar una madre cierra sus detalles aunque alguno declare `closable: false`; «cerrar las demás» y «cerrar las de la derecha» sí los conservan.
- Decisión del responsable: al cerrar la pestaña activa sin madre ni anterior se activa la siguiente.
- Decisión del responsable: cerrar una madre cierra también sus hijas `closable: false`.
- Decisión del responsable: un elemento deshabilitado de la barra lateral no se despliega.
- `NebulaAppContainer` reemite `crumb-click` para que la aplicación decida el destino sin sustituir la barra superior.
- `NebulaTabStrip` no declara `aria-controls`: no es dueña de ningún panel.
- El panel móvil toma su capa del servicio de capas (HITO-013).

## Decisiones de HITO-010 (responsable, 2026-12-13)

- El menú desplegable se cierra al hacer scroll; no sigue al botón.
- El paso «pendiente» de `NebulaSteps` es neutro, sin tono.
- `NebulaTopbar` pinta sus migas con `NebulaBreadcrumb` (sin duplicado) y conserva `ShellCrumb` y `crumb-click`.
- Aprobadas las recomendaciones de las preguntas abiertas: nombres de props y eventos, acordeón de una sección con `multiple` opcional, colapso de migas con 720 px o menos, `NebulaLink` como `<a>` con slot de reemplazo, sub-estados `completado`, `en-proceso` y `fallido`, `headingLevel: 2` dentro de la carcasa y presupuesto de peso base.

- Resuelto: el anillo de foco del `NButton` circular relleno medía 2.82:1 en claro por su sombra de reposo; con foco usa `--elev-1` (3.27:1).
- Decisión del responsable: en `NebulaAnchorNav`, al llegar al final de la página o al elegirla, queda marcada la última sección elegida (no la anterior). Se aplica así: al final del desplazamiento se marca la última sección, y una sección elegida en el índice sigue marcada hasta la siguiente rueda, toque, pulsación de puntero o tecla.
- Decisión del responsable: los selectores de fecha y hora (incluido `NDatePicker`) y `NebulaCascader` tampoco cubren su campo; cuando no caben ni arriba ni abajo se abren del lado con más sitio, recortados y con desplazamiento interno, igual que los menús. Sustituye al acotado anterior a la ventana (`placePopover`, retirado): todos usan `placeBeside`.

## Decisiones de HITO-011 (responsable, 2026-12-13)

- La demo se prueba con Gherkin, Playwright y build; el 80 % de cobertura aplica solo a `packages/ui` y la demo no tiene pruebas unitarias.
- El formulario de proyecto usa `NebulaForm`; `navTree` pasa a `apps/demo/src/data/`.
- Los atajos `Ctrl K` y `T` se quedan en la demo.
- `Nebula*` y `N*` conviven hasta HITO-019.
- Se retira `overflow: hidden` de `body` en `packages/tokens/css/base.css`.
- La tabla pierde `Espacio` para seleccionar fila y la transición de filas; no se añaden a la librería.
- `NebulaTopbar` conserva el texto «Buscar proyectos y clientes…» con `searchPlaceholder` y pinta sus migas con `NebulaBreadcrumb`.
- Las acciones de la demo que abren un menú desde un botón pasan `anchorTop`.

## Adopción de la carcasa, la tabla y el formulario (HITO-011)

- Ajustes de la librería que pidió la demo: `NavItem.expanded` y `NavItem.expandOnSelect`; `NebulaTable` con `compactSort` (la demo ordena con su propio desplegable, que incluye Presupuesto); el buscador de `NebulaTopbar` se estrecha antes de saltar de fila; la marca de obligatorio de `NebulaFormField` usa el color de error; la región de avisos de `ToastHost` declara `role="region"`.
- La pestaña de inicio se fija con `ShellTab.closable: false` (la librería no tiene `pinned`).
- El botón de perfil se nombra con las iniciales visibles y «Menú de perfil».
- Diferencias visibles que trae el aspecto de la librería: el contenido queda 8 px dentro de la región; cabeceras de tabla sin mayúsculas y con icono de orden; paginación fuera de la tarjeta de la tabla y con números de página; en móvil la tabla añade «Seleccionar todas» y el filtro de Estado; encabezados de sección y mensajes de error de `NebulaForm`; 3 filas de esqueleto en lugar de 6.

## Correcciones de la adopción (HITO-011)

- Resuelto (decisión del responsable): Proyectos usa `NebulaQueryBuilder` en lugar del constructor propio; la demo conserva solo la evaluación (`data/projectQuery.ts`) y no filtra hasta pulsar «Aplicar» (en escritorio, el botón de la demo; en móvil, el del panel del componente). Las condiciones sin valor se ignoran.
- Resuelto (decisión del responsable): las migas son las de `NebulaAppContainer` y desde un detalle devuelven a la lista.
- La barra de selección cuenta y opera solo sobre los seleccionados que la búsqueda o los filtros dejan visibles; la selección oculta se conserva.
- El nombre de un proyecto admite hasta 80 caracteres.

## Decisiones de HITO-012 (responsable, 2026-12-13)

- `NebulaCounterBadge`: con 0 no se pinta la burbuja (prop `showZero` para pintarlo), sobre 99 muestra «99+» y el lector de pantalla oye el valor real.
- Todo `notify()` entra al historial del centro de notificaciones; `history: false` lo excluye.
- `NebulaProvider` monta `NebulaConfirm` y `NebulaPrompt`.
- Sub-estados de presencia aprobados: `en-linea` éxito, `ocupado` advertencia, `desconectado` error.
- Aprobados los nombres de props del plan.
- El historial de notificaciones vive solo en memoria y `pushNotification` no anuncia nada a lector de pantalla.
- `NModal` ya no existe: los diálogos de servicio usan `NebulaDialog`, cuyo apilado (`useModalFocus`) los deja sobre las ventanas ya abiertas.


## Adopción del centro de notificaciones en la demo (HITO-012)

- La campana usa `NebulaNotificationCenter` sobre el historial de la librería: la actividad de ejemplo se siembra en él y los `notify()` de la demo aparecen en la bandeja. Se conservan la lista, lo no leído, «Marcar todo como leído», Escape y el ajuste en móvil; se ganan leer y quitar por aviso.
- Cambia la presentación: en lugar de avatar, nombre en negrita e icono por tipo de actividad, cada fila lleva el icono del tono y la fecha regional sustituye al «hace N min». El contador pasa de 3 a 2: el tercer no leído del contador anterior (`a10`) no estaba entre los seis avisos listados.
- La bandeja toma su capa del servicio de capas en lugar del `z-index: 1` local del plan.

## Correcciones de la auditoría de HITO-012

- Decisión del responsable: la campana de la demo se queda con el aspecto del componente; `NebulaNotificationCenter` no gana un slot.
- Decisión del responsable: sin `substate` ni texto propio, `NebulaStatusDot`, `NebulaTag` y `NebulaChip` muestran el nombre del tono (Éxito, Información, Advertencia, Error); el botón de quitar del chip nunca queda sin nombre.
- Las ventanas reciben el foco al montarse, no al terminar la transición, y un Enter que sigue pulsado no activa sus botones.

## Decisiones de HITO-013 (responsable, 2026-12-13)

- El ADR del servicio de capas queda aprobado: [ADR 0026](docs/adr/0026-servicio-de-capas.md), `accepted`.
- Las ventanas flotantes no se minimizan ni se maximizan.
- El recorrido guiado salta los pasos cuyo elemento no existe y emite `step-missing`.
- Aprobado el resto de «Preguntas abiertas» del diseño de HITO-013 con su recomendación.
- Los tres tokens de capa sin consumidor (panel, barra lateral y selectores) se borran: el paquete no está publicado. `--z-layer-base` sigue igual.

## Panel lateral, superficie anclada y menú contextual (HITO-013, US-035)

- El ancho por defecto de `NebulaDrawer` es `--window-w-sm`; sin `title` se nombra «Panel lateral».
- `NebulaPopover` abierto desde su `trigger` recibe el foco, porque la superficie se monta en `body` y sin ello el teclado no la alcanza; Tab desde el último elemento la cierra. Con ancla externa también recibe el foco y marca el ancla con `aria-expanded` y `aria-controls`.
- El catálogo de la demo muestra los tres en «Retroalimentación».
- Resuelto: `useFloating` deja con el borde de la ventana el margen de los menús (12 px, `POINT_MARGIN`).

## Hoja inferior, vista ampliada y ayuda de atajos (HITO-013, US-036)

- `NebulaBottomSheet` y `NebulaLightbox` también cierran al pulsar el velo, como las demás ventanas modales.
- La hoja no tiene puntos de anclaje intermedios: su altura es la del contenido, con desplazamiento interno. Con más de 720 px es un panel centrado sin asa.
- `NebulaLightbox`: `index` es la posición en `images`; si apunta a una fuente omitida se muestra la siguiente válida. El contador «n / m» usa cifras tabulares y cuenta solo las válidas.
- `NebulaHotkeysHelp` se compone sobre `NebulaDialog` (su botón se nombra «Cerrar ventana»). `scope` solo filtra el registro, no `items`.
- El catálogo de la demo muestra los tres en «Retroalimentación» y registra ahí `Ctrl+K` y `T`, que la demo sigue enlazando.

## Administrador de ventanas y recorrido guiado (HITO-013, US-037 y US-038)

- Decisión del responsable: las ventanas no se minimizan ni maximizan y tienen tamaño mínimo (240 x 160 px).
- Decisión del responsable: el recorrido salta los pasos sin elemento o no visibles y emite `step-missing`; en móvil el globo queda anclado si cabe y ocupa la pantalla si no.
- Interpretación conservadora: la emergente de contenedor pequeño tiene velo que no cierra al pulsarlo; abrir una ventana no le mueve el foco.
- Interpretación conservadora: al cerrar la última ventana el foco vuelve a quien lo tenía antes de entrar al administrador.
- Interpretación conservadora: el recorrido no bloquea los clics de la página (el recorte es solo visual) y el contador cuenta todos los pasos, también los omitidos. Sin ningún elemento visible al abrir se cierra sin emitir `finish`.
- Resuelto (decisión del responsable, 2026-12-15): mover y redimensionar ventanas tiene alternativa de un solo puntero sin arrastrar (WCAG 2.2, 2.5.7) con el menú de la cabecera, en `NebulaWindowManager` y en `NebulaFloatingWindow`; ver «Correcciones de la auditoría de HITO-013».
- El catálogo de la demo muestra ambos en «Retroalimentación».

## Correcciones de la auditoría de HITO-013 (responsable, 2026-12-15)

- Decisión del responsable: mover y redimensionar ventanas sin arrastrar (WCAG 2.5.7). `NebulaWindowManager` y `NebulaFloatingWindow` llevan en la cabecera un menú con mover a la izquierda, al centro o a la derecha y tamaño pequeño, mediano o grande. En `NebulaWindowManager` los tamaños son 360 × 240, 540 × 360 y 720 × 480 px, ajustados al contenedor; en `NebulaFloatingWindow` son `sm`, `md` y `lg`, y elegir uno descarta el tamaño puesto con el asa. La ventana emergente o a pantalla completa de `NebulaWindowManager` no lo ofrece, porque no se mueve.
- Decisión del responsable: el recorrido guiado no bloquea los clics, su contador incluye los pasos saltados y, si ningún paso tiene elemento visible, se cierra sin emitir `finish`.
- Decisión del responsable: abrir una ventana de `NebulaWindowManager` no le mueve el foco.
- Decisión del responsable: pulsar fuera del globo del recorrido no lo cierra (`dismissible` apagado).
- Decisión del responsable: `NebulaBottomSheet` tiene una sola altura, la de su contenido.
- Decisión del responsable: el anfitrión de `NebulaWindowManager` ya no es una capa: queda en el flujo con `isolation: isolate` y no tapa resultados de búsqueda, barras flotantes ni diálogos abiertos. El [ADR 0026](docs/adr/0026-servicio-de-capas.md) lo recoge.
- Un clic en el velo cierra solo la capa de arriba: se decide al presionar, antes de que una capa que esté encima se cierre por pulsar fuera.
- Al cerrarse una capa con otra encima, la de encima hereda el origen del foco; el foco no queda en `body` al cambiar una capa por otra en el mismo tick.
- `NebulaPopover`: `dismissible` se lee en vivo; con el ancla fuera de pantalla se cierra (si no es descartable, sigue pegado al borde); un clic en un aviso no lo cierra; la etiqueta del asa de redimensionar menciona Mayús + flechas.
- `NebulaTour` detecta con un observador de mutaciones que el elemento del paso desapareció, sin esperar a un desplazamiento.
- `NebulaLightbox`: `index` se reaplica al reabrir, un valor no numérico abre en la primera imagen y al recortar `images` se emite `update:index`.
- `NebulaWindowManager`: un `id` repetido se descarta con aviso en consola y las medidas no numéricas vuelven a su valor por defecto. `NebulaHotkeysHelp` ignora combinaciones sin teclas.


## Decisiones de HITO-014 (responsable, 2026-12-18)

- Los colores de las series ciclan variables existentes (`utils/chartPalette.ts`); no se crean tokens `--chart-*`. Un color pasado por el consumidor manda sobre el ciclo.
- Los umbrales de `NebulaGaugeChart` y de los rangos de `NebulaBulletChart` usan los tonos de estado (icono, texto y color); un `color` propio los sustituye.
- La alternativa accesible de cada gráfica es una tabla de datos visualmente oculta, hermana del `<svg>`.
- Aprobado el resto de las «Preguntas abiertas»: nombres de props del plan (`series`, `values`, `hiddenIds`), `hiddenIds` en las gráficas de series para unirse a la leyenda, calendario compacto con celdas de 24 px y desplazamiento horizontal, primer día de la semana por región, marcas diminutas con proporción conservada y la misma selección desde un listado, y las cuatro gráficas existentes se actualizan en el paso correspondiente de HITO-019.

## Gráficas de calor, jerarquía, radar, dispersión, calendario y leyenda (HITO-014, US-041 y US-042)

- `rampColor(t)` mezcla `--link` con `--card-sunken` (de 0 a 1, recortado). Como la intensidad baja no llega a 3:1 contra el fondo, cada celda de `NebulaHeatmapChart` y de `NebulaCalendarHeatmap` lleva un contorno `--text-3`; las vacías lo llevan punteado.
- Interpretación conservadora: una celda del mapa de calor sin dato es una marca más del teclado, pero no emite `select`; el calendario emite `select` también en días sin dato (el consumidor decide).
- Interpretación conservadora: en `NebulaTreemapChart` solo las hojas son marcas; el padre es un contorno del color de su rama y los hijos heredan el color del padre. Las etiquetas aparecen solo en rectángulos de 64 × 24 unidades o más, con halo del color de la tarjeta; los diminutos conservan su proporción y se eligen desde la tabla de datos.
- `useRovingMarks` admite pasos por eje (`across`, `down`): el mapa de calor usa 1 y el número de columnas, el calendario 7 y 1.
- `NebulaChartLegend` suma una prop `ariaLabel` opcional (por defecto «Series») y un slot `item`; no permite duplicar ids y respeta `minActive` (0 por defecto).

## Correcciones de la auditoría de HITO-014 (responsable, 2026-12-18)

- Decisión del responsable: `NebulaStackedBarChart` y `NebulaWaterfallChart` ganan la prop opcional `dataToggle`. Con ella aparece el botón «Ver datos» (en inglés «View data»; «Ocultar datos» al abrir) que muestra una tabla visible con los mismos valores y, desde ella, también se elige; sirve a quien usa ratón o dedo y no alcanza los segmentos diminutos. Sin la prop la tabla sigue oculta para lector de pantalla.
- Magnitudes: un valor con módulo mayor que 1e15 se trata como no válido en todas las gráficas (hueco, ceros o marca omitida) y avisa una vez en consola; en el treemap, además, un valor positivo menor que 1e-12 se descarta.
- `NebulaTreemapChart` dibuja hasta 12 niveles; los nodos más profundos se recortan (el último nivel se dibuja como hoja) y se avisa una vez en consola.
- Interpretación conservadora: en `NebulaStackedBarChart` las flechas siguen la forma de la pila. Arriba y abajo recorren los segmentos de la misma columna; izquierda y derecha pasan a la columna vecina con segmentos, a la serie más cercana. Inicio y Fin van al primer y último segmento: las celdas en cero no tienen marca, así que la primera parada es el primer segmento visible (sus valores en cero siguen en la tabla de datos).
- Interno: `NebulaLineChart` y `NebulaComboChart` comparten `internal/ChartCursorPlot.vue`; los ejes verticales salen de `internal/ChartYAxis.vue`, las listas de umbrales de `internal/ChartThresholdList.vue`, las constantes de eje y `labelStep` de `utils/chartScale.ts`, `hasColor` e `intensityScale` de `utils/chartPalette.ts`, `formatShare` de `utils/chartFormat.ts` y la tríada de foco y teclado de `useActiveMark` (`utils/useRovingMarks.ts`).
- Contraste de la paleta (responsable, 2026-12-18): `CHART_COLORS` sigue ciclando variables existentes y no cambia. Medido en Chromium, los ocho colores por defecto llegan a 3:1 en claro y oscuro (los specs `ocho-series` de `NebulaLineChart`, `NebulaStackedBarChart` y los demás pasan). Los fallos eran de los colores propios de las historias `NebulaChartLegend` «ocho» (2.36:1 en oscuro, `hsl(… 60% 38%)` fijo) y `NebulaScatterChart` «doce-puntos» (2.71:1 en claro). Esas historias ahora usan mezclas de `--*-ic`, `--link` y `--text-2`, que miden de 4.6:1 a 6.6:1 en claro y de 7.5:1 a 11.2:1 en oscuro; las series contiguas alternan tono (éxito, información, advertencia, error) y luego sus mezclas.

## Decisiones de HITO-015 (responsable, 2026-12-18)

- `NebulaStat`: `comparison` es `{ value, label }` y la librería calcula la variación porcentual; el color de la tendencia lo da el consumidor con la prop `tone` (la flecha solo indica dirección).
- Las tarjetas de indicador de Inicio de la demo pasan a `NebulaStat` en este hito (TD-24, pagada); conservan aspecto y datos y la copia local de estilos se retira.
- Aprobado: `NebulaTimeline` acepta tipos libres con `icon` y `tone`; `NebulaStatusPipeline` es horizontal en ancho, vertical en estrecho y de solo lectura; `NebulaActivityFeed` agrupa por día con la fecha local del navegador; `NebulaDiffViewer` compara por campo con el valor completo; las menciones de `NebulaCommentThread` las entrega la aplicación.
- `NebulaCommentThread`: sin adjuntos en respuestas, sin envío de solo adjuntos y sin descarga de adjuntos publicados; sin límite de tipo o tamaño salvo los de `NebulaFileUpload`.
- Interpretación conservadora (`NebulaCommentThread`): el texto de `submit` y `reply` se emite sin espacios al inicio ni al final; el hilo no limpia `v-model`, `replyDraft` ni `pendingAttachments` al enviar, eso lo hace la aplicación. Una mención conocida se pinta como `@etiqueta` y la puntuación final pegada al token (`@ana,`) queda fuera del chip. Los adjuntos publicados se listan en solo lectura para cualquier comentario, y con `attachments` en `false` tampoco se listan.
- Interpretación conservadora (`NebulaDiffViewer`): objetos y arreglos se comparan por su JSON (sensible al orden de claves) y se muestran como JSON; en un contenedor de 480 px o menos cada fila se apila con su etiqueta visible.
- Interpretación conservadora (`NebulaActivityFeed`): dentro de un día el evento más reciente va primero; el encabezado del día usa «Hoy», «Ayer» o la fecha regional con día de la semana.
- Interno: `CommentComposer` y `CommentItem` (`components/internal/`) sirven al hilo; la lógica de menciones vive en `utils/mentions.ts` y `toDate` sale de `utils/stamp.ts`. Los iconos `reply` y `equal` se suman al registro.
- Corrección de auditoría (`NebulaCommentThread`): el mismo texto no se emite dos veces seguidas hasta que el borrador cambia; Ctrl+Enter o Cmd+Enter envía; `maxLength` opcional con contador. `resolveState` compone `statusLook`.
- Corrección de auditoría (texto largo): las historias de los siete componentes ya no heredan `overflow-wrap` de la raíz y tienen una variante `extremo` de 300 caracteres sin espacios; el spec `textOverflowSuite` mide que ningún texto sobrepase su caja a 320 px.

## Decisiones de HITO-016 (responsable, 2026-12-18)

- Enmienda de la constitución aprobada expresamente: «Impresión y PDF» sale de «Fuera de alcance» y la vista de impresión y el visor de documentos PDF entran en el alcance de la v1 (US-047 y US-065), con nota fechada en `docs/constitution.md`.
- [ADR 0022](docs/adr/0022-pdfjs-dist-visor-de-documentos.md) aprobado (`accepted`): `pdfjs-dist` con carga diferida, solo PDF en la v1, subruta `@miguelalrendon/ui/document-viewer` y worker aportado por la aplicación con `configurePdfViewer`. La alternativa para lector de pantalla es el texto de la página en un contenedor solo para lectores; un PDF escaneado sin texto no tiene alternativa y se declara en la auditoría.
- Presupuesto del visor: la entrada estática entra en 60 kB de JS y 10 kB de CSS; el chunk diferido de pdfjs y el worker se miden y se anotan sin límite. Si el build estándar de pdfjs no cumple los navegadores mínimos del ADR 0011, se usa el build `legacy` según la medición.
- Impresión: se fuerza el tema claro mientras dura. Imprimir desde el menú del navegador, sin el botón o `print()` del componente, no aísla el contenido ni fuerza el tema claro.
- Aprobada la API de los siete componentes (`NebulaDivider`, `NebulaStack`, `NebulaGrid`, `NebulaScrollArea`, `NebulaKbd`, `NebulaPrintView`, `NebulaDocumentViewer`) como en el plan.
- `NebulaHotkeysHelp` (HITO-013) dibuja sus teclas con `NebulaKbd` en este hito.
- Medición de pdfjs (2026-12-18): el build estándar de `pdfjs-dist` 6.5.438 abre, dibuja y navega el PDF de ejemplo en Chromium 159; la compatibilidad de `Map.prototype.getOrInsertComputed` con las últimas dos versiones de Chrome, Edge y Safari sale de la compatibilidad publicada, no se verificó en este repositorio, y WebKit se comprueba en CI. El respaldo es el build `legacy` (ADR 0022).
- Interpretación conservadora (`NebulaPrintView`): al imprimir se oculta todo lo que no sea el contenido, sus ancestros ni sus descendientes, y los ancestros pasan a `display: block`, sin altura ni recorte; solo imprime una instancia a la vez (una segunda llamada mientras otra imprime se ignora). No aplica al menú de impresión del navegador.
- Interpretación conservadora (`NebulaDocumentViewer`): escala acotada a 0,25 a 4 y lienzo acotado a 16 777 216 píxeles conservando la proporción; texto de página acotado a 50 000 caracteres; un PDF con contraseña muestra su propio mensaje (no hay petición de contraseña); una página sin texto lo declara con «Esta página no tiene texto disponible».
- Interpretación conservadora (`NebulaScrollArea`): el contenido lleva un relleno de `--sp-2`; en `x` y `both` el contenido ocupa su ancho natural. `NebulaGrid` acepta un número en texto como número de columnas y descarta plantillas con caracteres que no sean de una plantilla de columnas.
- `NebulaHotkeysHelp` ahora separa las teclas con un «+» visible (y lo lee como «+» oculto al lector); las claves `nebula.hotkeys.ctrl`, `shift` y `alt` se retiran en favor de `nebula.kbd.*`.
- Interno: las entradas de subruta (`src/entries/`) no cuentan para la cobertura ni para `check:changed` (solo reexportan); `tests/entries.test.ts` las valida. Las pruebas de la línea base ya no exigen que las piezas internas (`components/internal/`) estén exportadas, y la de iconos usa el total del registro en lugar de un número fijo (deuda heredada de HITO-014 y HITO-015 resuelta).
- El catálogo de la demo suma la familia «Disposición y documento» con el PDF de ejemplo local (`apps/demo/src/assets/muestra.pdf`, inventado) y el worker de `pdfjs-dist` aportado por la demo.

## Correcciones de la auditoría de HITO-016 (responsable, 2026-12-18)

- `NebulaDocumentViewer`: abrir otro `src` invalida el dibujo en vuelo (sin error espurio), el texto de página se corta al llegar a 50 000 caracteres sin armar el acumulado completo y `page` y `scale` aceptan texto numérico («3»). `getDocument` recibe solo la fuente: en `pdfjs-dist` 6.5.438 no existe `isEvalSupported` y los scripts de PDF no se ejecutan sin la capa de anotaciones ni el entorno aislado (ADR 0022, «Endurecimiento»).
- `NebulaPrintView`: el aviso de error de impresión y el «más» que lee `NebulaKbd` salen del diccionario (`nebula.printview.error`, `nebula.kbd.plus`). Si el navegador no dispara `afterprint`, la página se restaura 1 s después de que `print()` vuelva si la ventana tiene el foco, o al recuperarlo.
- `NebulaGrid` y `NebulaStack` parten palabras largas (`overflow-wrap: anywhere`) y sus hijos tienen `min-width: 0`. `NebulaScrollArea` sin `label` no declara `role="region"` ni `aria-label` y avisa en consola.
- Las cabeceras y pies de `NebulaDialog`, `NebulaFloatingWindow`, `NebulaDrawer`, `NebulaBottomSheet` y `NebulaLightbox` pasan de `<header>` y `<footer>` a `<div>`: dentro de un diálogo se tomaban por banner y contentinfo repetidos (`landmark-no-duplicate-banner`); el aviso es anterior a este hito.

## Decisiones de HITO-017 (responsable, 2026-12-18)

- Aprobado el criterio de la puerta del Gantt (G1 a G5, un día de spike sobre `frappe-gantt` 1.2.2); si falla algún criterio, el Gantt es propio (rama B).
- Los ADR 0023, 0024 y 0025 de las bibliotecas externas quedan aprobados (`accepted`); el 0023 se redacta según el resultado del spike.
- Presupuesto: lo diferido de cada biblioteca se mide aparte (tope 100 kB de JS y 15 kB de CSS gzip, con motivo si se supera) y la entrada estática cumple 60 kB y 10 kB.
- `NebulaGanttChart`, además de mostrar dependencias y mover o redimensionar barras (ratón y flechas de ±1 día), permite crear y borrar dependencias, con alternativa sin arrastrar y por teclado.
- Datos del Gantt: `tasks[]` `{ id, name, start, end, progress?, dependencies? }` con fechas ISO `YYYY-MM-DD`.
- Subrutas públicas por componente (`@miguelalrendon/ui/gantt-chart`) además de la raíz, con el contrato de entradas de HITO-016 (`lib-entries.ts` y `src/entries`); la biblioteca no se importa de forma estática desde la raíz.
- Capturas de referencia pendientes de CI.
- Datos de la agenda: `resources[]` `{ id, name }` y `events[]` `{ id, resourceId, start, end, title }` con fecha-hora ISO; del organigrama: `nodes[]` `{ id, parentId, name, title?, hue? }`, con iniciales y fotos por el slot `node`.
- Agenda de recursos: vista día y semana, ranuras de 30 minutos, de 08:00 a 18:00 por defecto, primer día de la semana según el formato regional y sin arrastrar ni redimensionar eventos; agenda y organigrama son HTML y CSS con roles ARIA (no SVG); subrutas `@miguelalrendon/ui/resource-scheduler` y `@miguelalrendon/ui/org-chart` además de la raíz.
- Interpretación conservadora (agenda y organigrama): la fecha-hora de un evento es local, sin zona (`YYYY-MM-DDTHH:mm[:ss]`); `slotMinutes` debe dividir el rango de horas; los motivos de error añadidos a los del plan son `invalid-resource`, `invalid-date` y `too-many-items` (agenda) y `invalid-node`, `too-many-nodes` y `too-deep` (organigrama, 5 000 nodos y 50 niveles); en la semana, un evento corto ocupa al menos 24 px de ancho y su título se recorta con puntos suspensivos (el nombre completo va en el nombre accesible y en `title`); el nombre accesible de cada nodo del organigrama sale de su contenido (no de `aria-label`, por la regla `label-content-name-mismatch`) e incluye el botón de expandir.
- Editor de texto (HITO-017): formatos negrita, cursiva, subrayado, encabezados 2 y 3, listas con viñetas y numeradas, enlace, deshacer y rehacer; `v-model` en HTML saneado, enlaces solo `http`, `https` y `mailto`; la lista blanca del saneamiento es propia (`utils/richTextHtml.ts`), porque `utils/markup` solo retira marcado de texto plano y no sirve para HTML con formato.
- Editor de flujos (HITO-017): nodos genéricos de una etiqueta, conexión, zoom y ajustar vista, `v-model` de `{ nodes, edges }`, teclado para mover (flechas, 10 px; Mayús, 50), borrar (Supr) y conectar (`C`), y alternativa sin arrastrar con un panel; se rechazan aristas duplicadas, a sí mismo y a nodos inexistentes.
- Interpretación conservadora (editores): `readonly` del flujo oculta añadir nodo y el panel, pero deja zoom y ajustar vista; «Añadir nodo» ajusta la vista para que el nodo nuevo se vea; el flujo no usa la hoja de estilos de Vue Flow (tiene colores literales) y reescribe sus reglas estructurales con tokens; lo diferido de Tiptap pesa 152.6 kB de JS gzip (supera 100 kB con motivo, ADR 0024) y el de Vue Flow 56.59 kB (ADR 0025).

## Correcciones de la auditoría de HITO-017 (2026-12-18)

- `NebulaGanttChart`: tras soltar una barra se repinta siempre desde `tasks` (si el padre rechaza el cambio la vista no queda divergente); `viewMode` tiene estado local y el padre posterior manda, como en la agenda; con `tasks` vacío se descarta el cuadro y se reconstruye al volver a tener tareas; sin candidatas a dependencia el panel lo explica.
- `NebulaRichTextEditor`: los bloques desconocidos (`div`, tablas, `h1`, `h4` a `h6`…) se pegan separados por un espacio y los encabezados que no son 2 o 3 pasan a texto; el historial de deshacer se reinicia cuando el padre asigna otro documento; un enlace con espacios se rechaza. El saneamiento compara con `localName`, así que el contenido de `svg` y `math` se descarta.
- `NebulaOrgChart`: el grupo `role="group"` es hijo de su `role="treeitem"` (estructura ARIA de árbol anidado); el nombre del elemento sale de su contenido y, por estar anidado, incluye el de sus descendientes, como en el patrón de árbol de la guía de prácticas ARIA. El anillo de foco se pinta sobre la tarjeta.
- `NebulaResourceScheduler`: «hoy» se actualiza a medianoche y al volver a ser visible la página (`utils/useToday.ts`).
- Tokens nuevos de trazo, nodo, avatar y holgura del Gantt documentados en `docs/catalog/design-tokens.md`; `startOfWeek`, `weekdayOffset`, `inRange`, `MIN_ISO` y `DAYS_PER_WEEK` viven en `utils/date/iso.ts`.

## Decisiones de HITO-018 (responsable, 2026-12-18)

- Aprobadas todas las «Preguntas abiertas» del diseño con su recomendación.
- `NebulaVirtualTable`: umbral de 10 000 filas a 60 fps y a lo sumo (altura / altura de fila + 2 * overscan) filas de datos en el DOM; altura de fila fija por densidad (`--h-row`), con prop `rowHeight` opcional; en móvil se desplaza de lado, sin tarjetas; sin selección, totales ni filas expandibles; marcado propio (`role="grid"`) sin componer `NebulaTable`.
- `NebulaPivotTable`: suma, conteo, promedio, mínimo y máximo con totales por fila, por columna y general; los ejes se cambian por props (sin arrastrar campos); varios `colFields` se aplanan en una cabecera («2026 / Enero»), sin cabeceras agrupadas, sin expandir ni ordenar.
- `NebulaEditableLineGrid`: columnas de texto, número o selección; obligatorio y número mayor o igual a 0 como validaciones; columnas calculadas con `compute(row)`; total como suma de las columnas con `total`; agregar y quitar renglones (la aplicación aporta `newRow()`); teclado en dos modos, navegación y edición (patrón grid de APG).
- Subrutas públicas por componente además de la raíz (contrato de HITO-016: `lib-entries.ts` y `src/entries`); capturas de referencia pendientes de CI.
- `NebulaWidgetBoard`: 12 columnas, el widget desplazado baja al chocar, en móvil una columna por orden `y`, `x` y en edición solo subir y bajar; modo de edición explícito con copia que restaura al cancelar (ADR 0017, DESIGN.md §9.5).
- `NebulaCommandPalette`: `Ctrl+K` o `Cmd+K` registrado en el registro de atajos, vidrio flotante, solo módulos y acciones (ADR 0018), `modules` igual que la barra lateral con ítems navegables y no deshabilitados.
- Interpretación conservadora: la paleta compone `NebulaSearchInput`, así que Escape limpia el texto y, con el campo vacío, cierra; lista como máximo `maxResults` (50) opciones y avisa cuando hay más; `select` entrega `{ kind, item | action }`.
- Interpretación conservadora: el tablero ordena el DOM por el arreglo del modelo (el apilado móvil usa `order` de CSS) para no perder el foco al mover; `y` se acota a 48 filas y `h` a 24.
- La demo monta la paleta en `App.vue` y es la dueña de `Ctrl+K`: se retira el `Ctrl+K` que enfocaba la búsqueda, que pasa a ser la acción «Buscar proyectos y clientes» de la paleta; el buscador de la barra superior se conserva sin la pista `Ctrl K`, y la barra suma un botón para abrir la paleta (también en móvil).

## Decisiones de HITO-019 (responsable, 2026-12-19)

- `NebulaBadge` pierde el tono `neutral`: el defecto pasa a `info`, la demo se ajusta y `primary` queda solo como énfasis fuera de los estados de negocio.
- Los `@media (max-width: 640px)` de `NebulaToastHost`, `NebulaFloatingBar` y los que queden en 720 px se unifican en `BP.mobile` (720 px).
- Las cuatro gráficas antiguas conservan sus props (`a`/`b`, `data`, `items`) y solo ganan protecciones contra datos raros, `chartScale`, `chartPalette` y `color` opcional en `NebulaDonutChart`.
- Las cifras tabulares se marcan «no aplica: motivo» donde no hay cifras; la minigráfica mapea subida y bajada a éxito y error con icono y texto accesible.
- El 80 % de cobertura y el 60 % de mutación se miden por archivo; las capturas de referencia solo se generan en CI; `NebulaField` convive con `NebulaFormField`.
- Se paga aquí TD-09 (`NebulaSelect` y `NebulaDatePicker` sobre `useFloating`, `useDismiss` y las capas) con pruebas de caracterización previas, y se resuelve toda la deuda abierta asignada a este hito o sin dueño.
- Los 25 existentes pasan al prefijo `Nebula` sin alias (paquete sin publicar), con changeset mayor: `NebulaButton`, `NebulaIcon`, `NebulaLoader`, `NebulaBadge`, `NebulaAvatar`, `NebulaAvatarStack`, `NebulaProgress`, `NebulaSkeleton`, `NebulaCard`, `NebulaField`, `NebulaSelect`, `NebulaDatePicker`, `NebulaObjectPicker`, `NebulaSwitch`, `NebulaCheckbox`, `NebulaSegmented`, `NebulaFloatingBar`, `NebulaGlassMenu`, `NebulaToastHost`, `NebulaTooltipHost`, `NebulaAreaChart`, `NebulaBarChart`, `NebulaDonutChart` y `NebulaSparkline`.

## Densidad, cifras y estados de los 26 (HITO-019, incremento 2)

- La demo deja de usar el tono `neutral`: `Tone` queda en los cuatro tonos y los estados que eran neutros pasan a información (`planificacion`, `pendiente`, `comentario` y `archivo`); `toastTone` se retira. La vista Kit muestra el distintivo por `status` en lugar del neutro.
- Interpretación conservadora: `NebulaSelect` y `NebulaDatePicker` posicionan y cierran con `usePopoverLayer` (capas y `outsidePress`, la misma pieza que `useDismiss` usa por debajo) en lugar de `useFloating`, porque `useFloating` no calcula alto máximo ni evita cubrir el campo (HITO-010). La lista del selector toma el ancho del campo (antes era su mínimo).
- Interpretación conservadora: `NebulaProgress` con `warning`, `error` o `success` pinta el icono de su tono y el texto como texto solo para lector de pantalla (también en `aria-valuetext`); no añade texto visible junto a la barra.
- Interpretación conservadora: los valores de las barras de `NebulaBarChart` siguen en el `title` nativo, que no admite estilo; «cifras tabulares: no aplica» queda anotado en su registro.
- `NebulaDatePicker` usa `CalendarGrid`: los días son botones con foco real, los nombres de día salen de `Intl` (letra inicial) y se retiran las claves `nebula.datepicker.prevMonth`, `nextMonth` y `weekdays` (sustituidas por `nebula.calendar.*`).
- Anillo de foco por debajo de 3:1 en tema claro que queda pendiente de decisión: `NebulaSegmented` con el segmento elegido (2.5:1) y el botón de elegir de `NebulaObjectPicker` sin valor (2.46:1) miden menos de 3:1 porque el anillo cae sobre su propia sombra; el segmento no elegido y el botón con valor miden 3.15:1 y 3.27:1 y son los que cubren las pruebas.

## Decisiones del responsable de HITO-019 (2026-12-19)

- Aprobado el [ADR 0021](docs/adr/0021-renombrado-prefijo-nebula-sin-alias.md) (renombrado al prefijo `Nebula` sin alias): `accepted`.
- Aprobadas las interpretaciones del hito: `NebulaSelect` y `NebulaDatePicker` con `usePopoverLayer` y la lista al ancho del campo; el texto de estado de `NebulaProgress` solo para lector de pantalla con el icono visible; `NebulaAreaChart` con foco no abre el tooltip (solo las flechas); píxeles sueltos a la escala `--sp-*` (3 y 5 a 4, 6 a 8, 10 a 12) con las capturas comparadas en CI; los textos con cifras de la demo salen del diccionario y el resto de etiquetas de la demo sigue en español fijo; valores negativos de barras y dona no válidos con aviso; `Infinity` acotado a 100; `warnChart` renombrado a `warnOnce`.
- `NebulaBarChart` gana la prop opcional `dataToggle`: botón «Ver datos» («View data»; «Ocultar datos» al abrir) con una tabla visible con los mismos valores, igual que `NebulaStackedBarChart` y `NebulaWaterfallChart` (comparte `internal/ChartDataTable.vue`). Sin la prop no hay tabla; el resumen oculto y el `title` de cada barra siguen. La tabla no es seleccionable porque la gráfica no emite `select`. Raíz nueva `.bar-chart` que envuelve la gráfica (`role="img"`) y la tabla.
- `NebulaCheckbox`, `NebulaSegmented` y `NebulaObjectPicker` ganan `disabled` (CL-14 pasa a cumple): `disabled` real en el botón, `--op-disabled`, sin hover ni presionado, fuera del orden de Tab. `NebulaSegmented` también admite `disabled` por opción y declara `aria-disabled` en el grupo cuando se deshabilita completo. `NebulaObjectPicker` deshabilitado no abre la ventana y bloquea el botón de quitar de cada chip.

## Decisiones de HITO-020 (responsable, 2026-12-19)

- Scope de npm: la organización creada es `nebulafrw`, así que los paquetes pasan a `@miguelalrendon/tokens` y `@miguelalrendon/ui` sin alias ([ADR 0027](docs/adr/0027-scope-nebulafrw-en-npm.md), que sustituye a 0003 solo en el nombre). Repositorio: `MiguelALRendon/nebula-frontend-framework` (público).
- La primera versión publicada es `0.1.1`: los 16 changesets de hitos anteriores pasaron de `minor` y `major` a `patch` (su texto se conserva en el changelog) y se añadió `.changeset/primera-publicacion.md` para ambos paquetes. Desde ahí, un cambio de nombres, props, eventos, slots, servicios, directivas o tokens es `major` y un ajuste solo de valores de tokens es `minor`; el peer de tokens (`>=0.1.0 <1.0.0`) evita que un `minor` de tokens vuelva mayor a la librería.
- Autenticación: publicación de confianza OIDC con provenance y entorno `npm-publish` con revisores; la primera publicación es manual (`npm login` y 2FA) porque el publicador de confianza solo se configura en un paquete ya existente. Titular del `LICENSE`: «Nébula contributors» (ajustable por el responsable).
- Hecho por el responsable en GitHub (2026-12-19): entorno `npm-publish` con el revisor `MiguelALRendon` y «Allow GitHub Actions to create and approve pull requests» activado; la organización npm `nebulafrw` existe.
- Pendiente del responsable, con instrucciones exactas en `docs/to-skills/publicar-con-changesets.md`: primera publicación manual, publicador de confianza, protección de `main` tras el primer push (exige `RELEASE_PR_TOKEN`), referencias de capturas y firmas de accesibilidad.
- La firma de la auditoría con lector de pantalla se comprueba en el job `audit-signoff` de `release.yml`, del que depende solo `publish` (corre antes de la aprobación del entorno y no bloquea la apertura del PR de versiones); faltan 141 firmas y es el comportamiento deseado (la constitución exige revisión manual antes de cada versión publicada). La primera publicación manual no pasa por esa compuerta (ADR 0027).
- Las acciones externas de los tres workflows se fijan por SHA completo y los workflows declaran `permissions: contents: read` en la raíz.

## Publicación en GitHub Packages (responsable, 2026-12-20)

- Decisión del responsable: los paquetes se publican en GitHub Packages (`https://npm.pkg.github.com`) con scope `@miguelalrendon`, no en npm público con el scope anterior, porque la cuenta de npm quedó suspendida. Nada se había publicado, así que el renombrado es sin alias ([ADR 0031](docs/adr/0031-publicacion-en-github-packages.md)).
- La primera publicación es el workflow manual `publish-manual.yml` (entorno `npm-publish`); `release.yml` publica el resto con `GITHUB_TOKEN`, sin provenance ni publicador de confianza. Las notas de HITO-020 sobre npm público, OIDC y la organización `nebulafrw` quedan sustituidas por esta.

## Retiro de Firefox (responsable, 2026-12-20)

- Decisión del responsable: Firefox deja de ser un navegador soportado; quedan Chrome, Edge y Safari (últimas 2 versiones). Constitución enmendada y [ADR 0030](docs/adr/0030-retiro-de-firefox.md); se retiran los proyectos de Firefox de Playwright y de CI.
- Se conservan los ajustes visuales de tokens (anillos de `NebulaRadio` y `NebulaSlider`, degradado del peligro en oscuro) porque forman parte del sistema en todos los navegadores.

## Soporte pedido por Winter (2026-12-24)

- NEB-REQ-02: `NebulaField` acepta `autocomplete` (cadena libre), en el `<input>` y en el `<textarea>`.
- NEB-REQ-01: `NebulaLocale` suma `ja`. Nebula no incluye diccionario japonés; la aplicación lo aporta con `extendDictionary('ja', …)` o `createI18n`. Cadena de respaldo `ja → en → es` (decisión del responsable); la de `es` y `en` no cambia. Tipografía: el japonés usa la fuente del sistema, sin tocar `DESIGN.md`. [ADR 0032](docs/adr/0032-japones-aportado-por-la-aplicacion.md), pendiente de aprobación.

## Revisión con lector de pantalla no bloqueante (responsable, 2026-12-24)

- Decisión del responsable: la revisión manual con lector de pantalla deja de ser un requisito previo a cada publicación y pasa a ser una verificación pendiente. El job `audit-signoff` de `release.yml` avisa y no bloquea; `publish` ya no depende de él. Constitución enmendada y [ADR 0033](docs/adr/0033-revision-con-lector-de-pantalla-no-bloqueante.md). La auditoría automática (axe, contraste, teclado y movimiento reducido) sigue obligatoria. Las 141 fichas siguen con la revisión pendiente, para cerrarla más adelante con el responsable.
