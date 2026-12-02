# Investigación de código EPIC-2026-001

Repositorio: /home/mrendon/Documentos/Winter SaaS Framework. Rama `main`, revisión `e28eeebdfa6df81a13ba6ef74e3675f315714914`. Solo lectura; no se ejecutó nada. Todas las afirmaciones son categoría B (sistema actual); una lectura de código no demuestra uso en producción.

| Afirmación | Estado | Evidencia |
|---|---|---|
| 1. 22 componentes y 4 gráficas exportados | CORROBORADA | EV-001 |
| 2. Sin densidad compacta (`--density`) | PARCIAL | EV-002 |
| 3. Textos fijos en español, sin diccionario | CORROBORADA | EV-003 |
| 4. Sin cifras tabulares | PARCIAL | EV-004 |
| 5. Carcasa y tabla de proyectos en la demo | CORROBORADA | EV-005 |
| 6. Tema en la librería, `storageKey`, `registerIcons` | CORROBORADA | EV-006 |
| 7. Pruebas existentes y línea base | PARCIAL | EV-007 |
| 8. Pipeline activo | PARCIAL | EV-008 |
| 9. Sin Histoire, Changesets ni capturas Playwright | PARCIAL | EV-009 |
| 10. Dependencia de la carcasa respecto a la demo | CORROBORADA | EV-010 |

## Detalle

**1 (EV-001).** `packages/ui/src/index.ts` líneas 7-28 exporta 22 componentes (NebulaProvider, NButton, NIcon, NLoader, NBadge, NAvatar, NAvatarStack, NProgress, NSkeleton, NCard, NField, NSelect, NDatePicker, NObjectPicker, NSwitch, NCheckbox, NSegmented, NModal, FloatingBar, GlassMenu, ToastHost, TooltipHost) y 4 gráficas (AreaChart, BarChart, DonutChart, Sparkline). Limitación: no se compiló. No se cotejó el texto de `docs/catalog/ui-components.md`.

**2 (EV-002).** Búsqueda de `density` en `packages/` y `apps/demo/src`: sin resultados. Limitación: ausencia de hallazgo no prueba inexistencia; los componentes tienen tamaños (`size`) que no se evaluaron como densidad.

**3 (EV-003).** `NDatePicker.vue` usa `es-MX` fijo (líneas 21, 22, 77) y textos "Elegir fecha", "Hoy", "Borrar", "Mes anterior/siguiente". `NObjectPicker.vue`: "Sin selección", "Buscar…", "Cancelar", "Aplicar selección". `ToastHost.vue`: "Notificaciones", "Cerrar notificación". `NLoader.vue`: etiqueta por defecto "Cargando". `GlassMenu.vue`: "Menú". `NField.vue`: no se halló texto visible fijo. No hay diccionario i18n. Limitación: no se leyeron los 22 componentes completos.

**4 (EV-004).** Sin `tabular`, `tabular-nums` ni `font-variant-numeric` en `packages/` ni `apps/demo/src`. Limitación: igual que EV-002.

**5 (EV-005).** `apps/demo/src/components/layout/` contiene AppSidebar, NavNode, TabStrip, AppTopbar, navTree.ts. La tabla `table.tbl` está en `apps/demo/src/views/ProjectsView.vue` línea 137. Ninguno se exporta desde `@nebula/ui`.

**6 (EV-006).** `packages/ui/src/stores/theme.ts`: `theme` reactivo (mode, hue 158, motion), `initTheme({storageKey})` con clave por defecto `nebula`, `applyTheme`, `toggleTheme`. `registerIcons` en `packages/ui/src/icons/index.ts` línea 33. `plugin.ts` documenta `app.use(NebulaUI, { theme: { storageKey } })`.

**7 (EV-007).** `packages/ui/tests/components.test.ts`: NButton (3 pruebas), NAvatar (1), NField (2). `stores.test.ts`: notify (3), menú (1), tema (2). Sin pruebas: 19 de 22 componentes, gráficas, tooltip, ctx, pointer, useMedia, icons. Config: `vitest.config.ts` (jsdom, cobertura v8 sobre stores, utils y componentes); el script `test` ya corre con `--coverage`. Línea base numérica NO_VERIFICADA: no se ejecutó.

**8 (EV-008).** `pipeline.json`: build (typecheck), theme-check, gherkin, unit y mutation sin `enabled:false`; bdd `enabled:true` nivel CI. Desactivadas: format, arch, integration, e2e, docdrift. `.github/workflows/quality-gate.yml` solo corre `npm ci`, `typecheck` y `npm test -w @nebula/ui`. `tests/features` y `tests/steps` están vacíos. Mutation (`stryker-config.json`) solo muta `stores/` y `utils/`, umbral `break: 0`.

**9 (EV-009).** Sin menciones en los `package.json` y sin carpetas `.changeset` o `.histoire`. Existe `.playwright-mcp/` con capturas sueltas (no es configuración). `pipeline.json` tiene la etapa e2e con Playwright deshabilitada.

**10 (EV-010).**
- `NavNode.vue`: casi autónomo (props y eventos); solo importa `NIcon` y el tipo `NavItem` de `navTree.ts`; el menú contextual tiene textos fijos ("Abrir", "Contraer grupo").
- `AppSidebar.vue`: depende de `stores/ui`, `stores/workspace` (`ws`, `openView`), `stores/filters` y de `navTree.ts` (árbol con textos de la demo: Inicio, Proyectos, etc.).
- `TabStrip.vue`: depende por completo de `stores/workspace` (`ws`, `activate`, `closeTab`, `toggleGroup`, `visibleTabs`, `closeOthers`, `closeRight`, `childrenOf`).
- `AppTopbar.vue`: el más acoplado; usa `stores/ui`, `stores/workspace` y `data/mock` (proyectos, clientes, usuario, actividad, estados) y `utils/format`.
- Conclusión: NavNode es el más fácil de extraer; TabStrip y AppTopbar requieren cambiar el estado compartido por props/eventos y retirar los datos de ejemplo. Limitación: solo imports; no se midió el acoplamiento en plantilla/estilos.

## Riesgos de la revisión técnica

1. **La automatización de calidad en la nube es más pobre que la local (EV-008).** La revisión automática del servidor solo verifica tipos y pruebas unitarias; no corre las pruebas de comportamiento ni la de mutación aunque el pipeline las declare. Además la carpeta de escenarios está vacía. Se podría creer que el comportamiento está validado cuando no lo está.
2. **La mayor parte de lo existente no tiene pruebas (EV-007).** Solo 3 de 22 componentes y 3 servicios están probados. Los 100 componentes nuevos se apoyarán en una base poco protegida: cualquier cambio a esos componentes puede romper cosas sin aviso.
3. **El idioma está fijado en el código (EV-003).** Cambiar a otro idioma o formato de fecha exige tocar cada componente; mientras no exista un diccionario, los 100 componentes nuevos heredarán el mismo problema si no se decide antes.
4. **Las piezas más visibles (barra lateral, pestañas, barra superior, tabla) no son reutilizables hoy (EV-005, EV-010).** Convertirlas en componentes de la librería implica rediseñar cómo reciben sus datos; no es solo moverlas de carpeta.
5. **No hay herramientas de catálogo visual, versionado ni capturas (EV-009).** Hoy no hay forma automática de detectar cambios visuales ni de publicar versiones controladas.
6. **Densidad y cifras alineadas aún no existen (EV-002, EV-004).** Son requisitos nuevos que afectan a los 22 componentes existentes, no solo a los nuevos.

## Faltantes

- Línea base de pruebas y cobertura: NO_VERIFICADA (no se ejecutó nada).
- Cotejo del texto de `docs/catalog/ui-components.md` con el índice: NO_VERIFICADA.
- Contenido íntegro de NField, NSelect, NModal y los demás componentes para textos fijos: NO_VERIFICADA.
- Estado de ejecución del pipeline en CI real: NO_VERIFICADA.
- Se asumió que una etapa sin `enabled` está activa.

Sin discrepancias con el negocio en esta revisión: ninguna afirmación quedó CONTRADICHA. Matiz relevante: bdd figura habilitado pero sin escenarios y sin ejecutarse en el flujo de CI hallado (EV-008).
