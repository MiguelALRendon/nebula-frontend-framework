# Glosario de EPIC-2026-001

| Término | Definición | Fuente | Sinónimos o usos en conflicto |
|---|---|---|---|
| Nébula | Nombre del sistema de diseño y de la librería; también el nombre de una aplicación ficticia de demostración que no es el producto. | FU-001, FU-004 | Uso doble: sistema de diseño y app demo (AF-001). |
| Sistema de diseño | Lenguaje visual (neumorfismo, vidrio, geometría orgánica, movimiento SVG), tokens y componentes entregados como librería. | FU-003, FU-004 | |
| Biblia | Conjunto de documentos fuente de verdad del proyecto; DESIGN.md forma parte. | FU-001 | |
| DESIGN.md | Especificación visual, fuente de verdad del diseño; solo se enmienda tras un ADR aprobado por el responsable. | FU-003, RN-001 | |
| ADR | Registro de decisión de arquitectura o de diseño en `docs/adr/`; hay 18 aceptados. | FU-005 | |
| Enmienda | Cambio aprobado a DESIGN.md (A1 a A6 ya aplicadas). | FU-001, DEC-024 | |
| Constitución | Documento rector del proyecto: tenets, restricciones, calidad y alcance de la v1. | FU-004 | |
| Framework generador | Framework ERP, en otro repositorio, que genera interfaces desde metadatos (estilo XAF); único consumidor directo de la librería. | FU-001, DEC-003 | «framework generador de interfaces», «framework ERP». |
| Metadatos | Configuración que describe una pantalla y de la que el generador la construye; la librería no los conoce. | FU-001, RN-007 | |
| `@nebula/tokens` | Paquete con tokens CSS y estilos base, claro y oscuro. | FU-004 | |
| `@nebula/ui` | Paquete con componentes, gráficas, servicios y directivas. | FU-004 | |
| Token | Variable CSS de identidad visual (color, radio, sombra, densidad); su nombre es API pública. | FU-004, RN-005 | |
| Componente agnóstico | Componente que no conoce modelos de negocio y se controla con props, slots y servicios. | FU-004, RN-007 | |
| Componente de alto nivel | Patrón compuesto visual y genérico (tabla, formulario, carcasa). | DEC-017 | |
| Densidad cómoda y compacta | Dos modos de espaciado; la cómoda es la predeterminada y la compacta se controla con `--density`. | DEC-009, RN-004 | |
| Cifras tabulares | Números de ancho uniforme, alineados a la derecha en tablas. | DEC-011, RN-003 | |
| Neumorfismo | Relieve suave para lo interactivo. | FU-003 | |
| Vidrio (glassmorphism) | Superficies translúcidas con blur, solo para lo flotante. | FU-003 | |
| Diccionario inyectable | Mecanismo de textos traducibles de la librería; español por defecto, inglés incluido. | DEC-014, RN-010 | |
| Lucide y AnimateIcons | Registro base de iconos y su integración opcional con animación mediante `registerIcons()`. | DEC-013 | |
| WCAG 2.2 AA | Nivel de accesibilidad exigible como criterio de aceptación. | DEC-008 | |
| API pública | Props, eventos, slots, servicios, directivas y nombres de tokens; sujeta a versionado semántico. | DEC-018 | |
| Cambio mayor y cambio menor | Cambio mayor (rompe API pública) y cambio menor (ajusta valores de tokens o añade). | RN-005 | |
| Changeset | Declaración del impacto de un cambio que genera el changelog. | DEC-020 | |
| Pipeline | Cadena de verificación: tipos, muro de estilos (`theme-check`), Gherkin, pruebas, mutación y BDD en CI. | FU-001, FU-005 | |
| Línea base | Medida actual (≈13 % y ≈17 %) de la que se parte. | FU-001 | |
| Histoire | Catálogo documental de componentes con cada estado en claro y oscuro. | DEC-016 | |
| Punto de entrada | Importación de un componente suelto, sobre la que se mide el peso. | FU-004 | |
| Scope npm | Nombre `@nebula` que debe reservarse en npm antes de publicar. | DEC-006 | |
| EPIC-2026-001 | Identificador de la iniciativa, clasificada Complejo. | DEC-001, DEC-002 | |
| Responsable / solicitante | Gestión de proyecto (usuario de la sesión): solicita, decide, autoriza enmiendas y aprueba el checklist y el catálogo de sub-estados. | FU-001, DEC-028, DEC-035 | «el usuario», «responsable del proyecto». |
| Cuatro tonos | Éxito, información, advertencia y error; todo estado de negocio se asigna a uno mediante un sub-estado, con icono y texto. Revierte los cinco tonos del ADR 0006 (no hay tono neutro). | DEC-012, RN-002, Q-017 | Uso en conflicto: ADR 0006, constitución y la lista antigua dicen «cinco tonos». |
| Sub-estado | Estado de negocio concreto que se aplica a uno de los cuatro tonos; por ejemplo, borrador es información y cancelado es error. El catálogo completo lo elabora el asistente y lo aprueba el solicitante. | DEC-054, Q-029 | |
| Checklist obligatorio | Lista no negociable de criterios y métricas generales derivada de DESIGN.md que todo componente debe pasar; sustituye a un ADR por componente. | DEC-035, Q-009 | «criterios y checklists». |
| Prefijo Nebula | Todos los componentes se nombran con el prefijo Nebula en lugar de la N inicial, con el resto en inglés (NebulaButton en vez de NButton). | DEC-033, Q-023 | «N[Nombre]» en la lista antigua FU-002; la lista antigua ya no manda en los nombres. |
| Nebula[Contenedor] | Forma en que el solicitante expresó la convención: Nebula seguido del nombre en inglés del componente. | Q-023 | |
| NebulaAppContainer | Contenedor de aplicación: une barra lateral, barra superior y pestañas y añade espacios propios para el título y el contenedor de módulos; preconfigurado, con versión móvil. Es la fila 50, antes NWorkspace. | DEC-034, DEC-048 | NWorkspace (nombre retirado), «AppContainer». |
| Contenedor de módulos | Espacio del contenedor de aplicación donde se renderizan listas, dashboards y el resto de la aplicación. | DEC-034 | |
| Inventario aprobado | Lista de 138 componentes: 26 existentes, 100 de la lista, 10 de mayor complejidad y 2 de impresión y documento; manda en los nombres. | DEC-050, FU-007 | Lista antigua de 100 (FU-002). |
| De aquí | Componente que ya existe en `@nebula/ui` (los 26 existentes). | FU-007 | |
| De allá | Pieza que existe solo en la demo (`apps/demo`) y se convierte en componente de la librería; son diez y ya están contados dentro de los 100. | FU-007, DEC-050 | «migrados» frente a «nuevos». |
| Componentes existentes (26) | 22 componentes y 4 gráficas exportadas hoy por `@nebula/ui`, que se actualizan a la definición de terminado completa. | FU-001, EV-001, DEC-043 | EV-001 cuenta NebulaProvider dentro de los 22. |
| Lista aprobada (100) | Los 100 componentes de la lista aprobada completa, en nueve familias; incluye los diez «de allá». | DEC-047, DEC-050 | |
| Nivel de mayor complejidad (10) | NebulaGanttChart, NebulaResourceScheduler, NebulaOrgChart, NebulaRichTextEditor, NebulaFlowEditor, NebulaVirtualTable, NebulaPivotTable, NebulaWidgetBoard, NebulaCommandPalette y NebulaEditableLineGrid; dentro de la épica, en paralelo, pueden ir al final de la lista de pendientes. | DEC-031, DEC-051, FU-007 | Los nombres los propuso el asistente y se aprobaron con el inventario. |
| Complejidad alta (⚙) | Marca del inventario para componentes comparables a NebulaObjectPicker o NebulaModal. | FU-007 | |
| NebulaPrintView y NebulaDocumentViewer | Componentes propios de impresión (hoja de estilo de impresión e imprimir del navegador) y de visor de documentos con páginas. | DEC-053, FU-007 | |
| NebulaLightbox | Vista ampliada solo de imágenes. | DEC-040 | Antes «imagen o documento». |
| Paleta de comandos (NebulaCommandPalette) | Búsqueda de navegación y acciones, sin buscar registros (ADR 0018). | DEC-022, FU-007 | |
| Tablero de widgets (NebulaWidgetBoard) | Panel reorganizable solo en modo de edición explícito (ADR 0017). | DEC-022, FU-007 | |
| Rejilla de renglones editable | NebulaEditableLineGrid: líneas de factura u orden que se editan en la rejilla. | DEC-031, FU-007 | |
| Formatos regionales | Tres formatos base (México, Estados Unidos y Canadá) aplicables a todos los componentes con diferencia por país; México es el predeterminado; se extienden desde un JSON configurado por una propiedad o precargado por un comando. | DEC-038, DEC-056 | No son tres componentes. |
| Objetivo táctil mínimo | 24×24 px CSS (WCAG 2.2, criterio 2.5.8, nivel AA), con excepción por espaciado. | DEC-057 | Los 44 px dejaron de ser requisito. |
| Presupuesto de rendimiento | Por punto de entrada: JS ≤ 60 kB y CSS ≤ 10 kB gzip como base, ampliable hasta 100 kB y 15 kB; 60 fps de referencia. No se definió la consecuencia de superarlo ni el equipo de referencia. | DEC-019, DEC-030 | |
| Cobertura y mutación | Porcentaje de código probado y de mutantes detectados; umbrales 80 % y 60 % sobre lo nuevo o modificado y en los 26 existentes. | RN-006, DEC-046 | |
| Matriz de capturas | Capturas en claro y oscuro, cómodo y compacto y movimiento reducido, exigidas en todos los componentes. | DEC-042 | «regresión visual», «capturas». |
| Regresión visual | Pruebas de capturas con Playwright que fallan si un componente cambia sin aprobación. | DEC-016 | |
| El desarrollador | Rol, no persona, que ejecuta la auditoría de accesibilidad automática y manual. | DEC-055, Q-030 | |
| Persistencia en la aplicación | La aplicación que usa los componentes envía, guarda y persiste los datos; los componentes solo muestran estados y avisan con eventos. | DEC-052, Q-027 | |
| Guías y manuales públicos | Documentación en este repositorio para que cualquier usuario arme componentes tras la publicación. | DEC-036 | |
| Desktop first | Diseño que parte de escritorio; en móvil lo que no quepa va a pantalla completa o en ventana emergente en contenedores pequeños. | DEC-039 | |
| Encargado de turno | Programador que hoy se ocupa de los cambios de componentes en el código legado; sin nombre definido. | AF-011, Q-022 | |
