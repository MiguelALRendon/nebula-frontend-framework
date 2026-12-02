# Hallazgos de la entrevista, primera pasada (EPIC-2026-001)

Fuentes leídas: FU-001 (nota de planeación), FU-002 (lista de 100 componentes), FU-003 (DESIGN.md), FU-004 (constitución), FU-005 (ADR 0001 a 0018). No existe `contexto/empresa.md`: no se asumen datos de la organización.
Apartados de plantilla: **EN-01 a EN-13** son las secciones del documento de Entendimiento (EN-01 problema, 02 contexto, 03 objetivo, 04 quién usa, 05 alcance, 06 fuera de alcance, 07 proceso actual, 08 proceso propuesto, 09 reglas, 10 dependencias y supuestos, 11 restricciones, 12 riesgos, 13 criterios de éxito). **RF** es el documento de Requerimientos funcionales (Épica, Feature, Historia, Criterios de aceptación, Prioridad, Trazabilidad).
Esta pasada no registra preguntas en `trazabilidad.json`; solo marca `confirma` en FU-001 a FU-005 y deja los temas en el último bloque.

## Comprobaciones FASE4 que las fuentes ya contestan (marcadas en `confirma`)

| Comprobación | Fuente | Qué la contesta |
|---|---|---|
| CH-EN-03.3 solicitante | FU-001 | «Fuente: Gestión de proyecto (usuario de la sesión)»; el aprobador de enmiendas es «el responsable» (FU-004). No se confirma que sean la misma persona (ver H-18). |
| CH-EN-05.1 detonante | FU-001 | «El proyecto parte de un documento de diseño (`DESIGN.md`)» y «El usuario pidió una lista de 100 componentes nuevos». |
| CH-EN-09.5 exclusiones | FU-001, FU-002, FU-004 | «Fuera de la versión 1: escritura de derecha a izquierda (RTL) e impresión y PDF» y la sección «Fuera de alcance» de la constitución. |
| CH-EN-10.1 proceso | FU-005 | ADR 0001 (necesidad, ADR, aprobación, enmienda) y ADR 0015 (PR, changeset, CI, aprobación, publicación). |
| CH-EN-12.3 umbrales y límites | FU-004, FU-005 | 80 % cobertura, 60 % mutación, 4.5:1 y 3:1 de contraste, 60 kB y 10 kB gzip, 60 fps, 44 px. |
| CH-EN-12.4 dueño de la regla | FU-001, FU-004, FU-005 | «solo el usuario autoriza esas enmiendas»; ADR 0001 regla 3. |
| CH-EN-13.2 responsable y condición | FU-001 | «el usuario se comprometió a verificar y reservar ese scope en npm»; condición: «Si estuviera ocupado se elegiría otro nombre». |
| CH-EN-13.6 dependencias | FU-004, FU-005 | Histoire, Playwright, `lucide-vue-next`, AnimateIcons, registro npm, CI. |
| CH-EN-14.1 restricción y fuente | FU-004, FU-005 | Sección «Restricciones» con su ADR. |
| CH-EN-14.2 obligatoria o negociable | FU-003, FU-004 | «La accesibilidad es obligatoria y no negociable» frente a «objetivo de referencia» en rendimiento. |
| CH-EN-14.3 políticas confirmadas | FU-004, FU-005 | Navegadores, licencia, versionado, proceso de entrega. No hay fechas ni presupuesto confirmados (ver H-01). |
| CH-EN-15.4 mitigación | FU-005 | Cada ADR trae «Negativa» y a menudo su mitigación (por ejemplo ADR 0014, regla de carga diferida). |

Quedan sin cubrir por las fuentes: CH-EN-07.3 (usuarios directos, indirectos, aprobadores), CH-EN-07.5 (permisos), CH-EN-13.4 (cómo y con quién se valida cada supuesto), CH-RF-09.4 y CH-RF-09.5 (prioridad), más las secciones EN-01 a EN-13 sin nada confirmado y la afirmación central del esqueleto.

## 1. Contradicciones entre fuentes

**C-01. Los renombres NSidebar, NTabStrip y NTopbar figuran como componentes «nuevos».** (EN-05, RF Features)
- FU-002 abre con «Son los 100 componentes nuevos, sin repetir las 26 exportaciones visuales que ya existen» y luego dice «NavNode, TabStrip y la barra superior de la demo se convierten en NSidebar, NTabStrip y NTopbar», pero las filas 47 «NSidebar (complejidad alta)», 48 «NTopbar» y 49 «NTabStrip (complejidad alta)» están dentro de los 100.
- Consecuencia: puede que los componentes realmente nuevos sean 98 (o 97), y que dos de los 26 existentes se cuenten dos veces. No se sabe si los nombres antiguos se conservan como alias. Por ADR 0009, renombrar es cambio mayor («Renombrar o eliminar cualquiera de ellos es un cambio mayor»).

**C-02. Lista de lo que queda fuera de los 100 frente a lo que la v1 incluye.** (EN-05, EN-06)
- FU-002: «Quedan fuera de esta lista, aunque la constitución los incluye en la versión 1 […]: Gantt, agenda de recursos, organigrama, editor de texto enriquecido, editor de flujos, tabla virtualizada, tabla dinámica y tablero de widgets».
- FU-001 decisión 20 incluye además «paleta de comandos», y FU-004 («Alcance de la v1») incluye «rejilla de renglones editable». Ninguno de los dos aparece en los 100 ni en la lista de excluidos.
- Falta definir si la épica EPIC-2026-001 cubre solo los 100 más la actualización de los 26, o también esos ocho elementos, la paleta y la rejilla.

**C-03. «Único consumidor directo» frente a adopción abierta.** (EN-04, EN-02)
- FU-004: «Ese framework vive en otro repositorio y es el **único consumidor directo** de esta librería».
- FU-005, ADR 0003: «Separar tokens permite que otros consumidores usen solo el lenguaje visual»; ADR 0009: «contrato claro para el generador y terceros»; «Publicación abierta en npm».
- Afecta a quién es «el usuario» de los componentes y a cuánta compatibilidad se debe a terceros.

**C-04. Neutro como quinto tono: DESIGN.md sigue describiendo cuatro.** (EN-09)
- FU-003 §3.4: «Los estados dispondrán de paletas semánticas independientes: éxito, información, advertencia y error», y en la misma sección la enmienda dice «uno de los cinco tonos (éxito, información, advertencia, error, neutro)». ADR 0006: «`DESIGN.md` §3.4 define cuatro estados semánticos».
- No consta qué es el tono neutro ni si ya existe como token.

**C-05. Familia monoespaciada.** (EN-09, EN-11)
- FU-003 §2: «Familia monoespaciada por seleccionar» y «La familia monoespaciada queda pendiente de selección; no asumir una fuente concreta».
- FU-004: «JetBrains Mono (datos técnicos)»; ADR 0016: «monoespaciada JetBrains Mono». La decisión está en el ADR 0016 pero no se enmendó DESIGN.md, aunque la constitución dice que `DESIGN.md` es la fuente de verdad.

**C-06. Iconografía: «fuente principal» frente a «integración opcional».** (EN-09)
- FU-003 §7.1 conserva «La fuente principal de iconografía será el MCP de AnimateIcons» y «No sustituir automáticamente la fuente principal», y añade en la misma sección «La librería base usa Lucide (trazo 2.5 px)».
- FU-004: «La librería no depende de ninguno de forma dura», pero ADR 0003 deja `lucide-vue-next` como externo (dependencia instalada por el consumidor).

**C-07. Objetivo táctil: mínimo o meta de diseño.** (EN-09, RF AC)
- FU-003 §2.1: «Los objetivos táctiles en móvil conservan un mínimo de 44 px»; ADR 0010: «objetivos táctiles de al menos 24×24 px (44 px en móvil como objetivo de diseño)». Un criterio de aceptación necesita un solo valor y saber si aplica también al modo compacto en escritorio.

**C-08. Detalles de tabla y consulta que DESIGN.md dice no tener aprobados, frente a componentes que los especifican.** (EN-09, RF AC de NTable, NPagination, NQueryBuilder)
- FU-003 §10.5: «Los detalles adicionales de paginación, selección múltiple, acciones por fila y comportamiento de encabezados no se han fijado todavía […] no tratarse como decisiones visuales aprobadas»; §11: «No asumir que esos comportamientos están aprobados».
- FU-002: NTable con «orden, selección, cabecera fija, totales, filas expandibles»; NPagination «Páginas, tamaño de página y salto directo»; NQueryBuilder «con grupos Y/O anidados». ADR 0016 los marca como «interpretación conservadora, no decisión visual aprobada».
- Hace falta saber si los criterios de aceptación de esos tres componentes pueden afirmar esos comportamientos o deben salir como pendientes.

**C-09. Componentes nuevos no definidos en DESIGN.md frente a la regla de ADR previo.** (EN-09, EN-12, RF Features)
- FU-003 §1.1: «No introducir colores, bordes, efectos o componentes que no estén definidos en este sistema»; FU-004, Core Tenet 2: «Si el sistema necesita algo que `DESIGN.md` no cubre, se escribe un ADR […] el responsable lo aprueba y solo entonces se enmienda `DESIGN.md`».
- Varios de los 100 no tienen equivalente en DESIGN.md (por ejemplo NBanner «Aviso global fijo», NDrawer, NTour, NLightbox, NBottomSheet, NAnchorNav, NTimeline, NDivider, NSortableList). No se sabe si la solicitud del usuario autoriza la lista como un todo o si cada uno exige su ADR y su enmienda.

**C-10. Estados por cinco tonos y gráficas.** (EN-09, RF AC de las 14 gráficas)
- FU-002 pide como requisito común «estados sobre cinco tonos», pero FU-003 §3.4: «Los gráficos administran sus propias paletas desde código y no quedan restringidos a la paleta semántica global». Falta decir qué requisitos comunes aplican a las gráficas, y cómo se cumple WCAG («el color nunca es el único canal») en series de color.

**C-11. «Documento» en NLightbox frente a «Impresión y PDF» fuera de alcance.** (EN-06)
- FU-002 fila 73: «Vista ampliada de imagen o documento con navegación»; FU-001 decisión 19: «Fuera de la versión 1: […] impresión y PDF». No se sabe qué tipos de documento admite.

**C-12. Agnóstico del dominio frente a componentes con vocabulario de negocio local.** (EN-09)
- FU-004 Tenet 7: «La librería no conoce modelos de negocio ni metadatos»; FU-002: NMaskedInput «(teléfono, RFC, CLABE, folios)», NStatusPipeline «(borrador → aprobado → pagado)», NApprovalTrail, NCurrencyInput «con moneda».
- RFC y CLABE son formatos de un país. No hay ningún dato sobre el país o los países de uso.

## 2. Ambigüedades

**A-01. No existe lista de los 26 componentes existentes.** (EN-05, RF Features de actualización)
- FU-001: «26 exportaciones visuales existentes en `@nebula/ui` (22 componentes y 4 gráficas)». Solo se nombran de forma suelta NObjectPicker, NModal, NIcon, `v-ctx`, NavNode, TabStrip. Sin la lista no se puede comprobar duplicidad con los 100 (por ejemplo: «etiquetas» y «esqueletos» como primitivos existentes en FU-004 frente a NTag, NChip y NSkeletonGroup; «cajones, barras flotantes» frente a NDrawer; NContextMenu «versión componente de v-ctx»; «constructor de consultas» presente en la demo según ADR 0016 frente a NQueryBuilder nuevo).
- Pendiente para el analizador de código; no se pregunta a negocio.

**A-02. «El mismo nivel de complejidad que los componentes actuales».** (EN-03, RF Épica)
- FU-001: «con el mismo nivel de complejidad que los componentes actuales»; FU-002: «Los marcados "complejidad alta" son comparables a NObjectPicker o NModal». No hay medida de complejidad; 12 de los 100 están marcados como altos.

**A-03. «Actualizar los componentes que ya existen para que cumplan los mismos requisitos».** (EN-05, RF Features, AC)
- FU-002: «densidad compacta, textos traducibles, cifras tabulares y estados sobre cinco tonos, pruebas hasta el umbral y documentación». No dice si cada componente existente debe pasar el conjunto completo de la Definición de calidad (estados, claro y oscuro, móvil, WCAG, capturas) ni qué hacer con los que no manejan cifras o estados.

**A-04. Umbral «sobre el código nuevo o modificado».** (EN-13, RF AC)
- FU-004 y ADR 0012: «80 % de cobertura y 60 % de mutación sobre el código nuevo o modificado»; «línea base actual (≈13 % de cobertura y ≈17 % de mutación sobre `stores` y `utils`)»; «el bloqueo por umbral se activa cuando la línea base lo permita». Al actualizar los 26, no se sabe si «modificado» es la línea cambiada o el archivo completo, ni si la mutación aplica a componentes puramente visuales (ADR 0012: «se complementan con capturas»). La línea base citada mide `stores` y `utils`, no componentes.

**A-05. Matriz de capturas.** (EN-13, EN-12, RF AC)
- ADR 0013: cada componente «en claro y oscuro, cómodo y compacto, y movimiento reducido» con capturas versionadas. No se dice si se exige la combinación completa o una muestra, lo que para unos 126 componentes es un volumen muy distinto.

**A-06. Presupuesto de rendimiento sin cifras por componente.** (EN-13, RF AC)
- FU-004: «objetivo de referencia JS ≤ 60 kB gzip y CSS ≤ 10 kB gzip para la base […] Los valores exactos se calibran con una línea base y se registran en ADR»; ADR 0014: «piezas pesadas con presupuesto propio». No hay presupuesto por punto de entrada, ni definición de «equipo de gama media» ni de «interacciones comunes». Hoy el CSS ocupa 6 kB gzip de los 10 kB (ADR 0014), lo que deja poca holgura para 100 componentes.

**A-07. «Comportamiento móvil» sin definición por componente.** (RF AC)
- FU-002: «comportamiento móvil» como requisito común; FU-004 Tenet 8: «Ninguna operación esencial queda oculta en móvil». No se dice qué significa en NWindowManager, NTour, NQueryBuilder o NSortableList. ADR 0011 no aclara si «últimas 2 versiones de […] Safari» incluye iOS Safari y Chrome Android.

**A-08. Componentes que implican transporte o almacenamiento.** (EN-06, RF AC)
- NFileUpload con «progreso», NAutosaveIndicator, NCombobox con «búsqueda asíncrona», NColumnChooser «con persistencia», NCommentThread con «adjuntos». FU-004 deja fuera «Backend, autenticación real o lógica de negocio dentro de la librería». Falta decir quién sube el archivo, quién guarda, dónde persiste.

**A-09. Idiomas y configuración regional.** (EN-09, RF AC)
- FU-001 decisión 12: «español por defecto e inglés incluido». No se indica qué variante regional del español, qué monedas y qué formatos se deben soportar en NCurrencyInput y NMaskedInput.

**A-10. «Pruebas y documentación con capturas» para los 100.** (EN-13)
- FU-002 usa el requisito común, pero ADR 0013 indica «Dependencias nuevas: `histoire`, `@playwright/test`. Requieren plan antes de instalarse». Se presenta como requisito común algo cuya herramienta aún no existe.

**A-11. Cómo se cuenta «100».** (EN-05)
- Las filas 1 «NRadio / NRadioGroup» y 98 «NStack / NGrid» agrupan dos componentes cada una, así que los componentes reales son 102 si se cuentan por nombre. Los totales por sección (22+6+14+13+12+8+14+7+4) suman 100 filas.

**A-12. Auditoría de accesibilidad: quién y con qué.** (EN-12, EN-13)
- FU-005 ADR 0010: «auditoría automática en CI más revisión manual con lector de pantalla antes de cada versión publicada» y «Hoy no se ha ejecutado una auditoría formal: es una deuda registrada en `DEMO-NOTES.md`». No se nombra herramienta ni responsable. Los valores de color, sombras y vidrio dependen de esa auditoría (ADR 0016: «Los HEX definitivos requieren una auditoría de contraste previa»).

## 3. Vacíos de información para el Entendimiento y los Requerimientos

**V-01. Esfuerzo, tiempo y fechas (EN-11, EN-13, RF Prioridad).**
- Ninguna fuente da estimación del equipo de desarrollo, fecha objetivo, presupuesto ni tamaño del equipo. El único indicio es la expresión «equipo pequeño» en ADR 0015 («añade herramientas y un flujo de revisión para un equipo pequeño»). Sin estimación no se puede razonar la prioridad (CH-RF-09.4, CH-RF-09.5) ni la estimabilidad de las historias. Quién estima y cuándo tampoco consta.

**V-02. Usuarios finales (EN-04, EN-01).**
- Quedan identificados el «framework generador» (consumidor directo) y el «responsable». No se dice quiénes usan las aplicaciones generadas (usuarios de un ERP), qué perfiles de desarrollador usan la librería a mano, ni cuántos consumidores externos se esperan. Tampoco hay permisos o segregación de funciones (CH-EN-07.5), aunque podrían no aplicar a una librería visual; hay que confirmarlo.

**V-03. Problema y objetivo (EN-01, EN-03).**
- Las fuentes dicen qué se construye («un sistema de diseño completo y genérico aquí») pero no el resultado de negocio que justifica ampliar con 100 componentes ni qué dolor del framework generador resuelven.

**V-04. Criterios de éxito medibles de la iniciativa (EN-13, RF Épica).**
- Lo existente son criterios por cambio (Definición de calidad, FU-004) y por pantalla (DESIGN.md §18, subjetivos: «Se reconoce la identidad jade/neumórfica», «El movimiento aporta respuesta y personalidad»). Falta qué condición da por cerrada la épica: número de componentes entregados, umbrales alcanzados en los 26, auditoría WCAG pasada, primer consumo por el generador.

**V-05. Orden y prioridad de entrega (RF Features, Prioridad, EN-05).**
- Los 100 se agrupan en nueve categorías sin orden. Tampoco se dice si actualizar los 26 va antes, después o en paralelo, ni qué entrega primero lo que el framework generador necesita. Los ocho elementos «complejos» y la paleta de comandos «aún sin plan de implementación» (ADR 0017 y 0018).

**V-06. Dependencias entre componentes (EN-10, RF Trazabilidad).**
- Las fuentes no las declaran. Se infieren de las descripciones (inferencia, no confirmada): NTable con NPagination, NTableToolbar, NColumnChooser, NFilterChips, NEmptyState y NSkeletonGroup; NForm con NFormField, NFormSection, NFormActions y NAutosaveIndicator; NWorkspace con NSidebar, NTopbar y NTabStrip; NTopbar y NPageHeader con NBreadcrumb; NTreeSelect con NTree; NMultiSelect y NTagInput con NTag o NChip; NConfirm y NPrompt con NModal; NTour con NPopover; NHotkeysHelp con NKbd; las gráficas 76 a 88 con ChartLegend (89); NStat con un sparkline; NNotificationCenter con NCounterBadge y el servicio `notify`.
- Dependencias previas que las fuentes sí sugieren: servicio de diccionario i18n (ADR 0008: hoy «escritos en español de forma fija»), token `--density` («Implementación pendiente de plan», ADR 0004), verificación de `tnum` en Onest (ADR 0005), Histoire y Playwright (ADR 0013), CI de capturas y de presupuesto (ADR 0013, 0014, 0015), reserva del scope `@nebula` (ADR 0003), auditoría de contraste (ADR 0010, 0016).

**V-07. Proceso actual y futuro (EN-07, EN-08).**
- Cómo se añade hoy un componente (la skill y el pipeline local de BossDream, ADR 0012) está descrito; no así el proceso con 100 componentes ni quién aprueba cada ADR de componente (ver C-09). Se consulta solo para completar pasos, no para verificar.

**V-08. Riesgos y supuestos (EN-12, EN-10).**
- Supuestos materiales sin cómo ni con quién validarlos (CH-EN-13.4): disponibilidad del scope `@nebula`; soporte `tnum` de Onest; licencia y disponibilidad de AnimateIcons («Pendiente: comprobar licencia y disponibilidad»); que el CI soporte capturas en un entorno fijo. Riesgo no citado en ninguna fuente: volumen de pruebas y capturas con línea base de cobertura ≈13 %.

**V-09. Datos de la organización (EN-02).**
- No hay `contexto/empresa.md`. El nombre del «responsable del proyecto» de la constitución y de los ADR no se identifica y no se sabe si es la misma persona que «Gestión de proyecto (usuario de la sesión)».

## 4. Términos sin definir o ambiguos

| Término | Dónde aparece | Problema |
|---|---|---|
| «responsable» / «responsable del proyecto» | FU-004, FU-005 | Rol sin persona ni relación con «Gestión de proyecto (usuario de la sesión)» |
| «complejidad alta» | FU-002 | Sin criterio |
| «mismo nivel de complejidad» | FU-001 | Sin medida |
| «equipo de gama media» | FU-004 | Sin especificación de hardware |
| «interacciones comunes» | FU-004, ADR 0014 | Sin lista |
| «punto de entrada» | ADR 0014 | Sin lista de puntos de entrada |
| «código nuevo o modificado» | ADR 0012 | Sin criterio de límite |
| «neutro» (tono) | ADR 0006 | Sin definición en DESIGN.md |
| «tablero de widgets» / «rejilla de renglones editable» | FU-001, FU-004 | Sin descripción funcional (el primero tiene ADR 0017) |
| «patrones de alto nivel» | FU-001 decisión 15 | Sin lista cerrada |
| «complejidad» de «comportamiento móvil» | FU-002 | Sin aceptación |
| «línea base calibrada» | FU-004 | No existe aún |
| «NObjectPicker» | FU-002, DESIGN.md §10.7 | Existe como componente; no se describe su comportamiento actual en las fuentes |

## 5. Temas que probablemente exigirán pregunta (para la segunda pasada)

Se formularán con origen en la comprobación, el hallazgo o el esqueleto, no con estos temas como origen. Aquí solo se orienta.

| Tema corto | Motivo | Quién podría responder |
|---|---|---|
| `esfuerzo-desarrollo` | Nada lo dice (V-01); necesario para prioridad y estimabilidad (CH-RF-09.4, CH-RF-21.4) | Equipo de desarrollo; Gestión de proyecto |
| `fechas-presupuesto-equipo` | Sin fechas ni capacidad (V-01); CH-EN-14.3 | Gestión de proyecto |
| `usuario-final-componentes` | Quién usa la librería y las apps generadas; C-03, V-02 (CH-EN-07.3, CH-EN-07.5) | Gestión de proyecto; responsable del framework generador |
| `exito-medible-epica` | V-04; EN-13 | Gestión de proyecto |
| `alcance-epica-elementos-complejos` | C-02: Gantt y similares, paleta, rejilla | Gestión de proyecto |
| `orden-entrega-100-y-26` | V-05 | Gestión de proyecto |
| `dependencias-entre-componentes` | V-06 (confirmar el orden inferido y los prerrequisitos) | Equipo de desarrollo; Gestión de proyecto |
| `renombres-api-publica` | C-01; ADR 0009 | Gestión de proyecto; responsable |
| `autorizacion-componentes-nuevos` | C-09: ¿ADR por componente o autorización global? | Responsable del proyecto |
| `detalle-tabla-consulta-paginacion` | C-08 | Responsable; diseño |
| `alcance-actualizacion-26` | A-03, A-04 | Gestión de proyecto; equipo de desarrollo |
| `matriz-capturas` | A-05 | Equipo de desarrollo |
| `presupuesto-rendimiento-por-entrada` | A-06 | Equipo de desarrollo |
| `locales-monedas-formatos` | A-09, C-12 | Gestión de proyecto |
| `lightbox-documentos` | C-11 | Gestión de proyecto |
| `graficas-accesibilidad-y-tonos` | C-10 | Responsable; diseño |
| `limite-libreria-transporte-persistencia` | A-08 | Responsable; equipo de desarrollo |
| `auditoria-wcag-responsable` | A-12 | Responsable; Informática |
| `supuestos-validacion` | V-08 (CH-EN-13.4) | Gestión de proyecto |
| `riesgos-mitigacion-propia` | V-08; EN-12 | Gestión de proyecto |
| `inventario-26-existentes` | A-01: pregunta técnica, dirigida a Informática, sin jerga hacia negocio | Informática / analizador de código |
