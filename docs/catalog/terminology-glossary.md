---
id: ref-terminology-glossary
title: Glosario de terminología
type: reference
status: current
source: both
last_verified: 2026-11-28
symbols: [NebulaCard, NebulaObjectPicker, NebulaLoader, NebulaProvider]
related: [concept-visual-language, ref-design-tokens, adr-0002]
---

# Glosario de terminología

Un término canónico por concepto. La evidencia apunta al código o, cuando el código no tiene símbolo, al responsable del proyecto (USER-ASSERTED).

| Término canónico | Equivalentes / evitar | Definición | Evidencia |
|---|---|---|---|
| **Token** (variable CSS) | «variable de tema», «constante de estilo» | Propiedad personalizada CSS que define un valor del sistema (color, radio, sombra, duración). Es la única fuente de estilo. | `packages/tokens/css/tokens.css` |
| **Biblia** | «documentos fuente» | Conjunto de documentos que gobiernan el proyecto: `DESIGN.md` y `docs/constitution.md`. | USER-ASSERTED |
| **Carcasa** | *app shell* (equivalente técnico) | Estructura de aplicación formada por sidebar, barra superior y pestañas de trabajo. Hoy vive en la demo. | `apps/demo/src/components/layout/`; USER-ASSERTED |
| **Contenedor agrupador** | «tarjeta» cuando es de variante `card` | Contenedor que organiza campos o contenido en una a tres columnas. Variantes `card` (plano con sombra perimetral) y `simple`. | `NebulaCard` (`variant`, `columns`) |
| **Flotante** | *overlay* | Superficie que se superpone al contenido y usa vidrio: menú, tooltip, notificación, selector, barra flotante. El modal es un flotante de nivel 4. | `.glass` en `base.css`; `NebulaGlassMenu`, `NebulaToastHost`, `NebulaTooltipHost`, `NebulaDialog`, `NebulaFloatingWindow` |
| **Vidrio** | *glassmorphism* | Tratamiento incoloro con desenfoque, borde luminoso y sombra ambiental; solo para flotantes. | `--glass-bg`, `--glass-blur`, `--glass-edge` |
| **Elevado / hundido** | «relieve» / «inset» | Estado neumórfico de un control interactivo: elevado en reposo, hundido al pulsar o al conservar contenido. | `--elev-1`, `--elev-2`, `--inset`, `--inset-deep` |
| **Tono** | «color de estado» | Uno de cuatro valores semánticos para estados de negocio: éxito, información, advertencia, error (ADR 0019). | `DESIGN.md` §3.4; [catálogo de sub-estados](catalogo-subestados.md) |
| **Isotipo** | «logo animado», «loader» | Símbolo de gotas SVG que se fusionan y separan; sirve de indicador de carga. | `NebulaLoader` |
| **Selector de objetos** | *lookup* | Campo que abre una ventana flotante con una lista buscable para elegir registros. | `NebulaObjectPicker` |
| **Menú contextual** | «menú de clic derecho» | Menú de vidrio que se abre con clic derecho sobre una zona. | `vCtx`, `openMenu` |
| **Grupo de detalles** | «pestañas hijas» | Pestañas de detalle vinculadas visualmente a su pestaña de lista madre. Se abren con `openDetail`. | `apps/demo/src/stores/workspace.ts` |
| **Densidad** | — | Modo cómodo (predeterminado) o compacto. **Decidido, no implementado.** | ADR 0004 |
| **Provider** | «proveedor» | Componente que monta una vez los servicios flotantes y el fondo ambiental. | `NebulaProvider` |
