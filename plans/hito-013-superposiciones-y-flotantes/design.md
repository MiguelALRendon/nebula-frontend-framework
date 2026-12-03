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
| Composables compartidos | Crear `useFocusTrap`, `useDismiss` y `useFloating` en `packages/ui/src/utils/` y usarlos en los componentes nuevos | Copiar la logica de NModal/GlassMenu en cada componente nuevo (descartado: sumaria una quinta implementacion divergente, deuda TD-09) | ADR 0026 |
| NebulaContextMenu frente a GlassMenu y `v-ctx` | Componer: NebulaContextMenu es un envoltorio con slot por defecto que registra `contextmenu` y llama a `openMenu` del store existente; GlassMenu sigue siendo el unico renderizador del menu | Sustituir GlassMenu (descartado: mover el singleton rompe `v-ctx` y la demo); coexistir con un segundo menu propio (descartado: dos menus apilables sin dueno unico). La migracion de nombre de GlassMenu es de HITO-019 | ADR 0026 |
| NebulaWindowManager frente a NModal flotante | Coexistir: el administrador implementa su propio marco de ventana usando un composable `useDrag` nuevo; NModal no se toca salvo la integracion de capas | Reutilizar `NModal floating` (descartado: acopla modal, ventana y arrastre sin limites, deuda TD-22). La separacion `NebulaDialog`/`NebulaFloatingWindow` de NModal queda para HITO-005/019 | ADR 0026 |
| Tour y Popover | NebulaTour compone NebulaPopover para el globo del paso | Posicionador propio en Tour (descartado: duplica `useFloating`) | sin ADR (supuesto — verificar) |
| Atajos de HotkeysHelp | Registro en `packages/ui/src/utils/hotkeys.ts` (`registerHotkey`, `listHotkeys`); NebulaHotkeysHelp lista el registro y acepta una prop `items` que lo sustituye | Que el panel reciba siempre una lista escrita a mano (descartado: se desincroniza de los atajos reales); lista fija dentro de la libreria (descartado: viola el agnosticismo del dominio, `entendimiento.md:109`) | sin ADR (supuesto — verificar) |

## Estado de la deuda tecnica (docs/TECH_DEBT.md)

- TD-09 (`NSelect.vue:18-39`, `NDatePicker.vue:29-52`, `GlassMenu.vue:11-24`, `NModal.vue:14-34`): se paga parcialmente. Este hito crea los composables y los usa en lo nuevo; NModal y GlassMenu adoptan solo el servicio de capas. El refactor de NSelect y NDatePicker lo paga HITO-004/005; el de las partes internas de NModal y GlassMenu, HITO-019.
- TD-22 (`NModal.vue:7,15,39,54,71,77`): se paga solo la parte de arrastre (composable `useDrag` usado por NebulaWindowManager). La separacion de NModal es de HITO-005/019.

## Requisitos comunes por componente

Fuentes: densidad y 24 px, biblia US-051 AC-051.2 (`requerimientos.md:1198-1215`; AC-051.4 dice que 44 px no se exige) y `biblia/notas.md`; el ADR 0004 se cita solo para el mecanismo `--density` (superado en 44 px; lo reemplaza el ADR 0019 de HITO-001). Cuatro tonos: biblia y `notas.md`; ADR 0006 superado por ADR 0019.

| Componente | US-051 densidad y 24 px | US-052 textos | US-053 cifras / estados | US-054 catalogo y capturas | US-055 a11y | US-057 presupuesto | US-060 iconos | US-070 formato regional |
|---|---|---|---|---|---|---|---|---|
| NebulaDrawer | aplica: boton de cerrar y acciones >= 24 px; alturas con `--density` | aplica: etiqueta de cerrar y nombre del panel | no aplica: sin cifras ni estados de negocio | aplica | aplica: dialogo con trampa de foco, Escape, retorno de foco | aplica | aplica: icono de cerrar | no aplica: sin fechas, importes ni numeros |
| NebulaPopover | aplica: controles internos >= 24 px | aplica: etiqueta de cerrar si es descartable | no aplica: contenido libre sin cifras propias | aplica | aplica: `aria-expanded`/`aria-controls` en el disparador, Escape | aplica | no aplica: sin iconos propios (solo los del contenido libre) | no aplica: sin valores regionales propios |
| NebulaContextMenu | aplica: items >= 24 px (los dibuja GlassMenu; se verifica) | aplica: titulo por defecto del menu | no aplica: sin cifras ni estados | aplica | aplica: heredada de GlassMenu (`role="menu"`, teclado); tecla de menu y Mayus+F10 | aplica | no aplica: iconos por item los aporta quien usa el componente (`MenuItem.icon`) | no aplica: sin valores regionales |
| NebulaBottomSheet | aplica: asa de arrastre y acciones >= 24 px; alturas con `--density` | aplica: etiqueta del asa y de cerrar | no aplica: sin cifras | aplica | aplica: dialogo modal, alternativa por teclado al arrastre (Escape y boton cerrar) | aplica | aplica: icono de cerrar | no aplica: sin valores regionales |
| NebulaLightbox | aplica: flechas, cerrar y acercar >= 24 px | aplica: etiquetas de anterior, siguiente, cerrar; texto "n de m" | aplica solo cifras: contador "n / m" con `font-variant-numeric: tabular-nums` (AC-053.1); estados de negocio no aplican (supuesto — verificar si un contador cuenta como cantidad) | aplica | aplica: dialogo modal, foco, teclas de flecha, `alt` obligatorio | aplica | aplica: flechas y cerrar | no aplica: el contador es numerico simple, sin formato por pais (supuesto — verificar) |
| NebulaHotkeysHelp | aplica: boton de cerrar y filtro >= 24 px | aplica: titulo, texto de vacio y nombre de las teclas modificadoras | no aplica: sin cifras ni estados | aplica | aplica: dialogo, lista semantica de atajos, foco | aplica | aplica: icono de cerrar | no aplica: las teclas no dependen del pais |
| NebulaWindowManager | aplica: barra de titulo, minimizar/cerrar/maximizar >= 24 px; asa de redimensionado con alternativa por teclado | aplica: etiquetas de los botones de ventana | no aplica: sin cifras ni estados | aplica | aplica: ventana con foco, mover/redimensionar con teclado, `role="dialog"` no modal | aplica | aplica: iconos de ventana | no aplica: sin valores regionales |
| NebulaTour | aplica: Siguiente, Anterior, Omitir >= 24 px | aplica: textos de botones y contador de paso | aplica solo cifras: contador de paso con tabular-nums (supuesto — verificar igual que Lightbox) | aplica | aplica: foco al globo, Escape cierra, anuncia el paso con `aria-live` | aplica | aplica: iconos de navegacion | no aplica: sin valores regionales |

Cada fila "aplica" tiene un paso propio en plan.md (densidad, textos, cifras donde aplique, iconos, accesibilidad, catalogo y matriz de capturas, presupuesto). Las celdas "no aplica" no generan paso.

## Lineamientos comunes

- Estilos solo con variables CSS de `@nebula/tokens`; `DESIGN.md` es la fuente de verdad visual y no se modifica (CLAUDE.md). Los `z-index` salen del servicio de capas a partir de un token base (`--z-layer-base`, supuesto — verificar nombre; se agrega a `packages/tokens/css`).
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
4. Nombre y valor del token de capas (`--z-layer-base`) y si el escalon entre capas es 10.
5. Registro de atajos: `registerHotkey`/`listHotkeys` y una prop `items` sustituible; si los atajos los registra el generador o cada componente de la libreria.
6. NebulaTour: que pasa si el elemento resaltado no existe o no es visible (propuesta: omitir el paso y emitir `step-missing`).
7. Contadores "n / m" de Lightbox y Tour: si cuentan como cantidades de AC-053.1 (tabular-nums) o no.
8. Si el servicio de capas requiere un ADR aprobado antes de implementar (se redacta como `proposed` en el paso 1.1 y no se cierra el hito sin su aprobacion).
9. Si el filtro de busqueda de NebulaHotkeysHelp es parte del alcance (la biblia solo pide mostrar el panel).

## Prueba simultanea

Directiva del usuario (prueba de multitesting simultaneo): en el QA Increment, todas las pruebas que puedan probarse en simultaneo se prueban en simultaneo. Con `qa.mode = costoso` (decision del usuario: ningun componente sin probar) `qa-run` orquesta los casos obligatorios uno por uno, asi que el paralelismo se exige dentro de cada ejecutor: Vitest con archivos en paralelo, Playwright con varios workers (accesibilidad y regresion visual en la misma tanda de navegador) y Stryker con concurrencia. Lo que comparte estado o depende de orden se serializa con motivo escrito. El reporte declara que corrio en paralelo, que en serie y por que, con tiempos.
