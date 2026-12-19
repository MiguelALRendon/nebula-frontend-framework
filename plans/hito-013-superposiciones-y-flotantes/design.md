# Design — HITO-013 Superposiciones y flotantes

> Diseno del hito. Modulo: existente `packages/ui`. Cubre FEAT-006.

## Contexto

Hoy cada superposicion fija su `z-index` a mano y resuelve posicion, cierre al clic fuera y trampa de foco por su cuenta:

| Existente | z-index | Evidencia |
|---|---|---|
| FloatingBar | 800 | `packages/ui/src/components/FloatingBar.vue:12` |
| NSelect (listbox) | 900 | `packages/ui/src/components/NSelect.vue:83` |
| GlassMenu | 1000 | `packages/ui/src/components/GlassMenu.vue:55` |
| NModal (scrim / capa) | 1100 / 1101 | `packages/ui/src/components/NModal.vue:68-69` |
| TooltipHost | 1200 | `packages/ui/src/components/TooltipHost.vue:12` |
| ToastHost | 1300 | `packages/ui/src/components/ToastHost.vue:23` |

La trampa de foco de NModal vive en `NModal.vue:26-34` y su arrastre en `NModal.vue:35-37`. El menu contextual global es un singleton reactivo (`packages/ui/src/stores/menu.ts:6`, `openMenu` en `:8`), que consume la directiva `v-ctx` (`packages/ui/src/utils/ctx.ts:5-20` (directiva `vCtx` en `:6`)). El punto de quiebre movil es `BP.mobile = '(max-width: 720px)'` (`packages/ui/src/utils/useMedia.ts:3`). La biblia declara este hito como el mas fragil en accesibilidad: foco, capas y Escape (riesgo del planner; checklist de HITO-001).

## Decisiones (opcion elegida vs descartadas)

| Decision | Elegida | Descartadas + por que | ADR |
|---|---|---|---|
| Apilado de capas | Un servicio de capas unico en `packages/ui/src/utils/layers.ts`: pila ordenada, cada superposicion se registra al abrir y recibe su `z-index` calculado desde un token base; Escape cierra solo la superior | z-index por componente (descartado: choques entre superposiciones, es el estado actual); numeros fijos mas altos para lo nuevo (descartado: no escala y no resuelve el orden dinamico) | ADR 0026 (redactar `docs/adr/0026-servicio-de-capas.md` con la plantilla `docs/adr/0000-template.md`, status `proposed` hasta aprobacion del usuario) |
| Contrato de Escape y escala | Un solo `keydown` en `window` (burbuja) que respeta `defaultPrevented` y cierra la capa mas alta con `onEscape`; NModal, Confirm/Prompt, TreeSelect, SortableList y QueryPanel retiran sus capturas. Escala por tokens: `--z-sticky`, `--z-bar`, `--z-layer-base` (+10 por capa), `--z-pinned` | Escucha en `document` con `stopPropagation` (descartado: no detiene la captura que NModal tiene en el mismo nodo y cerraria el modal de abajo); toast, tooltip y barras dentro de la pila (descartado: su orden no depende de cuando se abren) | ADR 0026 |
| Composables compartidos | Crear `useFocusTrap`, `useDismiss` y `useFloating` en `packages/ui/src/utils/` y usarlos en los componentes nuevos | Copiar la logica de NModal/GlassMenu en cada componente nuevo (descartado: sumaria una quinta implementacion divergente, deuda TD-09) | ADR 0026 |
| NebulaContextMenu frente a GlassMenu y `v-ctx` | Componer: NebulaContextMenu es un envoltorio con slot por defecto que registra `contextmenu` y llama a `openMenu` del store existente; GlassMenu sigue siendo el unico renderizador del menu | Sustituir GlassMenu (descartado: mover el singleton rompe `v-ctx` y la demo); coexistir con un segundo menu propio (descartado: dos menus apilables sin dueno unico). La migracion de nombre de GlassMenu es de HITO-019 | ADR 0026 |
| NebulaWindowManager frente a NebulaFloatingWindow | Coexistir: el administrador maneja varias ventanas no modales; NebulaFloatingWindow es una sola ventana modal. Comparten el arrastre (`useDrag`, sobre `useWindowDrag`) | Componer el administrador con NebulaFloatingWindow (descartado: es modal) | ADR 0026 |
| Tour y Popover | NebulaTour compone NebulaPopover para el globo del paso | Posicionador propio en Tour (descartado: duplica `useFloating`) | sin ADR (supuesto — verificar) |
| Atajos de HotkeysHelp | Registro en `packages/ui/src/utils/hotkeys.ts` (`registerHotkey`, `listHotkeys`); NebulaHotkeysHelp lista el registro y acepta una prop `items` que lo sustituye | Que el panel reciba siempre una lista escrita a mano (descartado: se desincroniza de los atajos reales); lista fija dentro de la libreria (descartado: viola el agnosticismo del dominio, `entendimiento.md:109`) | sin ADR (supuesto — verificar) |

## Estado de la deuda tecnica (docs/TECH_DEBT.md)

- TD-09 (`NSelect.vue:18-39`, `NDatePicker.vue:29-52`, `GlassMenu.vue:11-24`, `NModal.vue:14-34`): se paga parcialmente. Este hito crea los composables y los usa en lo nuevo; NModal, GlassMenu, NSelect y NDatePicker adoptan solo capas y Escape. El refactor interno de posicion y cierre no lo hace HITO-004 ni HITO-005 y ningun plan lo tiene (pregunta 14).
- TD-22: pagada el 2026-12-12 (`NebulaDialog` y `NebulaFloatingWindow`). `useDrag` de NebulaWindowManager parte de `utils/useWindowDrag.ts`.
- TD-12 (`NModal.vue:51`): lo retira HITO-019 paso 2.17; aqui no se toca.
- TD-13: se paga solo en `stores/notifications.ts` y `stores/dialogs.ts` (plan 1.27).
- TD-11 (breakpoints) y TD-18 (atajos globales de la demo): no se pagan (preguntas 11 y 15).

## Pendientes de hitos previos que este hito absorbe

| Origen | Pendiente | Destino | Paso |
|---|---|---|---|
| Existentes | `z-index` de NModal, GlassMenu, NSelect, NDatePicker (900/950 bajo 1101), ToastHost, TooltipHost, FloatingBar | `useLayer` o token fijo | 1.9 a 1.13 |
| HITO-004 | `--z-popover` y `utils/pickerLayer.ts` | `pickerLayer` sobre `useLayer`; token retirado | 1.22 |
| HITO-005 | listbox/paneles de Combobox, MultiSelect, Cascader | `useLayer` | 1.23 |
| HITO-006 | `--z-form-actions` | `--z-bar` | 1.24 |
| HITO-007 | `--z-query-panel` (QueryPanel) | `useLayer` | 1.24 |
| HITO-009 | `--z-drawer-scrim`, `--z-drawer` (NebulaShellDrawer) | `useLayer` | 1.24 |
| HITO-008 | panel de NebulaTreeSelect, panel completo de NebulaSortableList y su captura de Escape | `useLayer` y `onEscape` | 1.25 |
| HITO-010 | GlassMenu: `aria-label` traducido, foco en item activo, `useAnchoredMenu`, `tests/GlassMenu.test.ts` | se conservan y amplian | 1.10, 1.19 |
| HITO-012 | `z-index: 1` de NebulaBanner y NebulaNotificationCenter; apilado y captura de Escape de Confirm/Prompt | `--z-sticky`, `useLayer` | 1.26 |
| HITO-012 | stores `notifications` y `dialogs` singleton (TD-13) | fabrica con `provide`/`inject` | 1.27 |

### Apilado local y consumidores de Escape que no son capas (inventario del paso 1.14)

| Elemento | Motivo |
|---|---|
| `z-index` 0 y 1 de `NebulaTable`, `NebulaAppContainer`, `NebulaTabs`, `NebulaTabStrip`, `NebulaRangeSlider`, `internal/PanelTab` y `base.css` | Orden dentro del propio componente o de la página, sin superficie flotante |
| `z-index` por posición de las ventanas de `NebulaWindowManager` | Orden dentro del contexto de apilado del administrador, que ocupa una sola capa |
| `NebulaBanner` (`--z-sticky`) | Aviso en flujo, se queda pegado al desplazar |
| `NebulaTopbar` resultados (`--z-dropdown`) y su Escape | Lista anclada al buscador, por debajo de cualquier capa; consume Escape con `preventDefault` |
| `FloatingBar` y `NebulaFormActions` (`--z-bar`, `--z-form-actions`) | Barras persistentes |
| `ToastHost` y `TooltipHost` (`--z-toast`, `--z-tooltip`) | Fijos por encima de toda capa |
| Escape de `NebulaSearchInput` | Limpia el texto y llama `preventDefault` |
| Escape de `utils/useReorderDrag` | Cancela un arrastre en curso, no es una superposición; llama `preventDefault` |
| Escape de `NSelect`, `NDatePicker`, `GlassMenu`, `useListbox` y los selectores | Su superficie ya es capa; el manejador local llama `preventDefault` |

## Requisitos comunes por componente

Fuentes: densidad y 24 px, biblia US-051 AC-051.2 (`requerimientos.md:1198-1215`; AC-051.4 dice que 44 px no se exige) y `biblia/notas.md`; el ADR 0004 se cita solo para el mecanismo `--density` (superado en 44 px; lo reemplaza el ADR 0019 de HITO-001). Cuatro tonos: biblia y `notas.md`; ADR 0006 superado por ADR 0019.

| Componente | US-051 densidad y 24 px | US-052 textos | US-053 cifras / estados | US-054 catalogo y capturas | US-055 a11y | US-057 presupuesto | US-060 iconos | US-070 formato regional |
|---|---|---|---|---|---|---|---|---|
| NebulaDrawer | aplica: boton de cerrar y acciones >= 24 px (`--tap`); alturas bajo `data-density` | aplica: etiqueta de cerrar y nombre del panel | no aplica: sin cifras ni estados de negocio | aplica | aplica: dialogo con trampa de foco, Escape, retorno de foco | aplica | aplica: icono de cerrar | no aplica: sin fechas, importes ni numeros |
| NebulaPopover | aplica: controles internos >= 24 px | aplica: etiqueta de cerrar si es descartable | no aplica: contenido libre sin cifras propias | aplica | aplica: `aria-expanded`/`aria-controls` en el disparador, Escape | aplica | no aplica: sin iconos propios (solo los del contenido libre) | no aplica: sin valores regionales propios |
| NebulaContextMenu | aplica: items >= 24 px (los dibuja GlassMenu; se verifica) | aplica: nombre accesible heredado de GlassMenu (sin titulo propio) | no aplica: sin cifras ni estados | aplica | aplica: heredada de GlassMenu (`role="menu"`, teclado); tecla de menu y Mayus+F10 | aplica | no aplica: iconos por item los aporta quien usa el componente (`MenuItem.icon`) | no aplica: sin valores regionales |
| NebulaBottomSheet | aplica: asa de arrastre y acciones >= 24 px (`--tap`); alturas bajo `data-density` | aplica: etiqueta del asa y de cerrar | no aplica: sin cifras | aplica | aplica: dialogo modal, alternativa por teclado al arrastre (Escape y boton cerrar) | aplica | aplica: icono de cerrar | no aplica: sin valores regionales |
| NebulaLightbox | aplica: flechas y cerrar >= 24 px | aplica: etiquetas de anterior, siguiente, cerrar; texto "n de m" | aplica solo cifras: contador "n / m" con `.n-num` (AC-053.1); estados de negocio no aplican (supuesto — verificar si un contador cuenta como cantidad) | aplica | aplica: dialogo modal, foco, teclas de flecha, `alt` obligatorio | aplica | aplica: flechas y cerrar | no aplica: el contador es numerico simple, sin formato por pais (supuesto — verificar) |
| NebulaHotkeysHelp | aplica: boton de cerrar >= 24 px | aplica: titulo, texto de vacio y nombre de las teclas modificadoras | no aplica: sin cifras ni estados | aplica | aplica: dialogo, lista semantica de atajos, foco | aplica | aplica: icono de cerrar | no aplica: las teclas no dependen del pais |
| NebulaWindowManager | aplica: barra de titulo y cerrar >= 24 px; asa de redimensionado con alternativa por teclado | aplica: etiquetas de los botones de ventana | no aplica: sin cifras ni estados | aplica | aplica: ventana con foco, mover/redimensionar con teclado, `role="dialog"` no modal | aplica | aplica: iconos de ventana | no aplica: sin valores regionales |
| NebulaTour | aplica: Siguiente, Anterior, Omitir >= 24 px | aplica: textos de botones y contador de paso | aplica solo cifras: contador de paso con `.n-num` (supuesto — verificar igual que Lightbox) | aplica | aplica: foco al globo, Escape cierra, anuncia el paso con `aria-live` | aplica | aplica: iconos de navegacion | no aplica: sin valores regionales |

Cada fila "aplica" tiene un paso propio en plan.md (densidad, textos, cifras donde aplique, iconos, accesibilidad, catalogo y matriz de capturas, presupuesto). Las celdas "no aplica" no generan paso.

## Lineamientos comunes

- Estilos solo con variables CSS de `@nebulafrw/tokens`; `DESIGN.md` es la fuente de verdad visual y no se modifica (CLAUDE.md). Los `z-index` salen del servicio de capas o de la escala de tokens (supuesto — verificar nombres; plan 1.2). Textos con `useI18n()`, densidad con `data-density` y `--tap`, cifras con `.n-num`; `useRegion` no aplica.
- Los componentes nuevos se llaman Nebula* y viven en `packages/ui/src/components/Nebula<Nombre>.vue`. Hasta HITO-019 los existentes se usan con su nombre actual (NModal, GlassMenu, ToastHost, TooltipHost, NSelect, FloatingBar, NIcon). Los exports se agregan con grep del nombre real en `packages/ui/src/index.ts`, sin rangos de linea.
- Estados de negocio sobre cuatro tonos: no aplica a este hito (no hay estados de negocio).
- Sin comentarios en el codigo (regla `.claude/rules/comentarios.md`).

## Umbrales y definiciones que la biblia no fija

Todos son "supuesto — verificar" y se listan abajo como preguntas abiertas.

- Movil = `BP.mobile` (<= 720 px, `useMedia.ts:3`) y "contenedor pequeno" = contenedor de menos de 480 px de ancho medido con `ResizeObserver`.
- Umbral de cierre del BottomSheet: arrastrar mas del 40 % de su altura o soltar con velocidad > 0.5 px/ms.
- Tamano minimo de una ventana del administrador: 240 x 160 px.

## Preguntas abiertas para el usuario

1. Umbral de "contenedor pequeno" (AC-037.2, AC-038.2): propuesta 480 px de ancho del contenedor. Hace falta confirmarlo.
2. Cierre del BottomSheet (AC-036.1): propuesta 40 % de la altura o velocidad > 0.5 px/ms; altura inicial y puntos de anclaje (media altura, completa).
3. Tamano minimo de ventana en NebulaWindowManager y si se permite minimizar y maximizar (la biblia solo pide foco, arrastre y redimensionado).
4. Nombres y valores de la escala (`--z-sticky` 1, `--z-bar` 800, `--z-layer-base` 1100, `--z-pinned` 9000) y escalon 10 (supuesto — verificar; recomendado aceptar).
5. Registro de atajos: `registerHotkey`/`listHotkeys` y una prop `items` sustituible; si los atajos los registra el generador o cada componente de la libreria.
6. NebulaTour: que pasa si el elemento resaltado no existe o no es visible (propuesta: omitir el paso y emitir `step-missing`).
7. Contadores "n / m" de Lightbox y Tour: si cuentan como cantidades de AC-053.1 (tabular-nums) o no.
8. Si el servicio de capas requiere un ADR aprobado antes de implementar (se redacta como `proposed` en el paso 1.1 y no se cierra el hito sin su aprobacion).
9. Si el filtro de busqueda de NebulaHotkeysHelp es parte del alcance (la biblia solo pide mostrar el panel). Recomendacion: no; el plan no lo incluye (supuesto — verificar).
10. NebulaContextMenu: area enfocable por defecto para abrir por teclado. Recomendacion: `tabindex="0"` solo si el contenido no es enfocable (supuesto — verificar).
11. HITO-009 dejo el atajo global (Ctrl K) «hasta HITO-013»: el registro de atajos solo declara, no enlaza. Recomendacion: la aplicacion enlaza; servicio de atajos fuera de alcance (supuesto — verificar).
12. TD-13: convertir en fabrica tambien `menu`, `toasts`, `theme` y `tooltip`. Recomendacion: no en este hito (supuesto — verificar).
13. NebulaTour en movil (AC-038.2). Recomendacion: anclado si cabe y pantalla completa si no, aunque oculte el elemento resaltado (supuesto — verificar).
14. Resuelta: el refactor interno de NSelect/NDatePicker (TD-09) es de HITO-019 (2.12a, 2.13a) y la separacion de NModal (TD-22) se hizo el 2026-12-12.
15. Breakpoints 720/640 (TD-11, asignada en parte aqui por HITO-012). Recomendacion: HITO-014 o HITO-019; unificarlos cambia el aspecto de componentes ajenos (supuesto — verificar).

## Prueba simultanea

Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.
