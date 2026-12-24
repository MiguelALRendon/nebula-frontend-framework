# Registro de decisiones de arquitectura (ADR)

Formato MADR. Los ADR `accepted` son inmutables: un cambio se registra con un ADR nuevo que los sustituye (`superseded-by`). Los `proposed` requieren aprobación del responsable.

| ADR | Decisión | Estado | Enmienda a DESIGN.md |
|---|---|---|---|
| [0001](0001-design-md-fuente-de-verdad.md) | DESIGN.md es la fuente de verdad y cambia solo por ADR | accepted | — |
| [0002](0002-alcance-del-repositorio.md) | Este repo es solo el sistema de diseño; el generador vive aparte | accepted | — |
| [0003](0003-monorepo-paquetes-licencia-npm.md) | Monorepo, `@nebula/tokens` y `@nebula/ui`, MIT, npm público | accepted (paquete de Lucide reemplazado por 0020; nombre del scope reemplazado por 0027) | — |
| [0004](0004-modo-de-densidad-compacto.md) | Modo de densidad compacto | accepted (44 px reemplazado por 0019) | aplicada |
| [0005](0005-cifras-tabulares.md) | Cifras tabulares y alineadas a la derecha | accepted | aplicada |
| [0006](0006-estados-de-negocio-sobre-cinco-tonos.md) | Estados de negocio sobre cinco tonos | superseded-by 0019 | aplicada |
| [0007](0007-iconografia-lucide-base-animateicons-opcional.md) | Lucide base, AnimateIcons opcional | accepted (paquete de Lucide reemplazado por 0020) | aplicada |
| [0008](0008-internacionalizacion-inyectable.md) | i18n inyectable, español por defecto | accepted | — |
| [0009](0009-api-publica-y-versionado-semantico.md) | API pública y versionado semántico | accepted | — |
| [0010](0010-accesibilidad-wcag-22-aa.md) | Accesibilidad WCAG 2.2 AA | accepted (44 px reemplazado por 0019) | — |
| [0011](0011-navegadores-evergreen.md) | Navegadores evergreen modernos | accepted (enmendado por 0030 en lo relativo a Firefox) | — |
| [0012](0012-umbrales-de-calidad-y-pipeline.md) | Umbrales de calidad y pipeline | accepted (enmendado el 2026-12-12: mutación solo en CI; enmendado por 0030 en lo relativo a Firefox) | — |
| [0013](0013-catalogo-histoire-y-regresion-visual.md) | Histoire y capturas visuales | accepted (precisado por 0029) | — |
| [0014](0014-rendimiento-y-dependencias-externas.md) | Presupuesto de rendimiento y dependencias | accepted | — |
| [0015](0015-proceso-de-entrega-changesets.md) | Changesets y publicación desde CI | accepted | — |
| [0016](0016-calibracion-de-valores-pendientes.md) | Calibración de valores pendientes (§17) | accepted | — |
| [0017](0017-tablero-de-widgets-arrastrables.md) | Widgets arrastrables en modo de edición | accepted | aplicada |
| [0018](0018-paleta-de-comandos.md) | Paleta de comandos de navegación y acciones | accepted | aplicada |
| [0019](0019-cuatro-tonos-y-objetivo-tactil-24px.md) | Cuatro tonos de estado y objetivo táctil de 24 px | accepted | aplicada |
| [0020](0020-lucide-vue-y-animateicons-punto-de-extension.md) | `@lucide/vue` como registro base y AnimateIcons solo como punto de extensión | accepted | — |
| [0021](0021-renombrado-prefijo-nebula-sin-alias.md) | Renombrado de los componentes existentes al prefijo `Nebula` sin alias | accepted | — |
| [0022](0022-pdfjs-dist-visor-de-documentos.md) | `pdfjs-dist` para el visor de documentos | accepted (enmendado por 0030 en lo relativo a Firefox) | — |
| [0023](0023-biblioteca-del-gantt.md) | `frappe-gantt` para el diagrama de Gantt | accepted | — |
| [0024](0024-tiptap-editor-de-texto-enriquecido.md) | Tiptap para el editor de texto enriquecido | accepted | — |
| [0025](0025-vue-flow-editor-de-flujos.md) | Vue Flow para el editor de flujos | accepted | — |
| [0026](0026-servicio-de-capas.md) | Servicio de capas para las superposiciones | accepted | — |
| [0027](0027-scope-nebulafrw-en-npm.md) | Scope `@nebulafrw` para los paquetes publicados en npm | accepted (enmendado por 0031 en lo relativo al registro y al scope) | — |
| [0028](0028-contraste-de-los-tratamientos-del-boton.md) | Tokens de contraste de los tratamientos del botón | accepted | aplicada |
| [0029](0029-referencias-de-capturas-versionadas-y-comparacion-en-ci.md) | Referencias de capturas versionadas y comparación visual solo en CI | accepted | — |
| [0030](0030-retiro-de-firefox.md) | Retiro del soporte oficial de Firefox | accepted | — |
| [0031](0031-publicacion-en-github-packages.md) | Publicación en GitHub Packages con scope `@miguelalrendon` | accepted | — |
| [0032](0032-japones-aportado-por-la-aplicacion.md) | Japonés aportado por la aplicación | proposed | — |
| [0033](0033-revision-con-lector-de-pantalla-no-bloqueante.md) | Revisión con lector de pantalla no bloqueante | accepted | — |

Plantilla: [0000-template.md](0000-template.md).
