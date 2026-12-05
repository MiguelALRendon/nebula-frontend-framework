# Arquitectura

> Overview de alto nivel + puntos de entrada al código. Se mantiene contra el código real; lo que ya vive en el código se enlaza, no se duplica.

## Vista general

Nébula es un sistema de diseño para interfaces SaaS empresariales, publicado como librería Vue 3. Su identidad visual (neumorfismo, vidrio, geometría orgánica, movimiento SVG) está definida en `DESIGN.md` y se implementa con **variables CSS como fuente de verdad**. El repositorio es un monorepo con npm workspaces (ADR 0003) y **no** contiene el framework generador de interfaces por metadatos, que lo consumirá desde otro repositorio (ADR 0002).

Tres piezas:

- **`@nebula/tokens`** — tokens (color, tipografía, geometría, profundidad, vidrio, movimiento, espaciado), tema claro y oscuro, reglas base, animaciones compartidas y clases de composición. Es CSS puro.
- **`@nebula/ui`** — componentes Vue, gráficas SVG, servicios (`notify`, `openMenu`, `theme`) y directivas (`v-tooltip`, `v-ctx`). Se construye con Vite en modo librería (ESM; `vue` y `lucide-vue-next` externos) y emite CSS y tipos.
- **`apps/demo`** — «Nébula», aplicación ficticia que valida el sistema. Contiene la carcasa (sidebar, pestañas, barra superior), vistas y datos de ejemplo. Consume la librería desde el código fuente o desde el paquete construido (`NEBULA_DIST=1`).

Principios de diseño de la arquitectura:

- Los componentes no conocen modelos de negocio: todo llega por props, slots o servicios.
- Los servicios flotantes (menús de vidrio, notificaciones, tooltips) son **singletons con estado reactivo** que se montan una sola vez con `NebulaProvider`.
- El tema (`theme.mode`, `theme.hue`, `theme.motion`) es estado global reactivo que se refleja en `data-theme`, `data-motion` y `--hue` del documento.
- Los estilos de cada componente usan únicamente tokens; el pipeline lo verifica (`theme-check`).

## Diagramas C4

- Contexto y contenedores: @docs/architecture/context.mmd

## Puntos de entrada

| Para entender… | Empezar en |
|---|---|
| El lenguaje visual completo | `DESIGN.md` y `packages/tokens/css/tokens.css` |
| Estilos globales y clases compartidas | `packages/tokens/css/base.css`, `layout.css`, `motion.css` |
| API pública de la librería | `packages/ui/src/index.ts` |
| Un componente (por ejemplo, el botón) | `packages/ui/src/components/NButton.vue` |
| Servicios flotantes | `packages/ui/src/stores/` (`toasts.ts`, `menu.ts`, `theme.ts`) y `components/NebulaProvider.vue` |
| Directivas | `packages/ui/src/utils/tooltip.ts`, `utils/ctx.ts` |
| Registro de iconos | `packages/ui/src/icons/index.ts` |
| Pruebas | `packages/ui/tests/` y `packages/ui/vitest.config.ts` |
| Cómo se usa la librería en una aplicación | `apps/demo/src/main.ts` y `apps/demo/src/App.vue` |
| Carcasa de la demo (pestañas, sidebar) | `apps/demo/src/components/layout/` y `apps/demo/src/stores/workspace.ts` |
| Pipeline de calidad | `pipeline.json`, `bossdream.json`, `stryker-config.json`, `cucumber.js` |

## Flujo de construcción

- `npm run dev` levanta la demo con la librería desde su código fuente.
- `npm run build:lib` genera `packages/ui/dist` (`nebula-ui.js`, `style.css`, declaraciones `.d.ts`).
- `NEBULA_DIST=1 npm run build -w @nebula/demo` compila la demo contra el paquete construido para validar el empaquetado.
- `npm run typecheck` ejecuta `vue-tsc` en la librería y en la demo.

## Decisiones

Las decisiones significativas viven como ADRs en @docs/adr/. Ver el índice en @docs/adr/README.md. La constitución del proyecto está en @docs/constitution.md.

Validación de componentes: [checklist](catalog/checklist-validacion-componentes.md) y [plantilla](catalog/registro-validacion/_plantilla.md).

Estados de negocio: [catálogo de sub-estados](catalog/catalogo-subestados.md).

Gobierno de diseño: [concepto](concepts/gobierno-de-diseno-por-adr.md), [procedimiento](to-skills/proponer-cambio-de-diseno-con-adr.md) y [ADR 0019](adr/0019-cuatro-tonos-y-objetivo-tactil-24px.md).

## Estado y deuda conocida

- Cobertura de pruebas y mutación bajas (línea base); ver ADR 0012.
- Sin auditoría formal de accesibilidad; ver ADR 0010.
- Los patrones de alto nivel (tabla, formulario, carcasa) viven hoy en `apps/demo` y deben extraerse a `@nebula/ui` como componentes genéricos (ADR 0002).
