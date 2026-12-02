# Preguntas y respuestas, EPIC-2026-001

Sincronizado desde trazabilidad.json el 2026-12-02. Quien respondió: Gestión de proyecto (usuario de la sesión), solicitante, decisor y único autorizador (DEC-028). Las respuestas completas están en fuentes/respuestas_2026-12-02.md (FU-006) y fuentes/respuestas_ronda2_2026-12-02.md (FU-008).

Total: 32 preguntas, todas RESUELTAS (22 de la primera ronda y 10 sub-preguntas de la segunda).

## Primera ronda

### Q-001 · aprobacion-lista-100

La lista de 100 componentes (FU-002) la redactó el asistente en esta sesión; hoy consta que usted pidió que se hiciera, no que la revisó componente por componente. ¿Cómo la considera? (a) Aprobada completa, tal como está; (b) aprobada con recortes (indique cuáles componentes se quitan); (c) aprobada con añadidos (indique cuáles y qué hacen); (d) aprobada solo por categorías (indique cuáles de las nueve) y el resto queda en revisión.

- **Estado:** RESUELTA
- **Origen:** nota:FU-002#aprobacion-lista
- **Clase:** específica · bloqueante
- **Apartados afectados:** EN-05, EN-06, RF Épica, RF Features
- **Quién responde:** Gestión de proyecto (usuario de la sesión)
- **Respuesta registrada:** Aprobada completa: la lista de 100 componentes ya había sido revisada por el solicitante antes (respuesta: «aprobada, ya la había revisado antes»).

### Q-002 · conteo-migracion-carcasa

La barra lateral (NSidebar, fila 47), la barra superior (NTopbar, 48) y las pestañas (NTabStrip, 49) son la conversión de piezas que hoy existen solo dentro de la aplicación de demostración. Indique: (1) ¿cuentan como componentes nuevos de la librería (100) o como migración (quedarían 97 nuevos)?; (2) ¿la migración incluye desacoplarlas de los datos propios de la demostración para que la librería no dependa de ella?; (3) ¿la demostración pasa a usar los componentes de la librería y se eliminan sus copias locales, también la tabla de proyectos?; (4) los nombres actuales de la barra lateral y de las pestañas en la demostración ¿se conservan como alias o se renombran asumiendo un cambio de versión mayor, como dice el ADR 0009?

- **Estado:** RESUELTA
- **Origen:** pendiente:DEC-029 (fusionados: esqueleto:E-8, esqueleto:E-9, esqueleto:E-122)
- **Clase:** específica · bloqueante
- **Apartados afectados:** EN-05, EN-13, RF Features, RF Criterios de aceptación
- **Quién responde:** Gestión de proyecto (usuario de la sesión)
- **Respuesta registrada:** Las piezas de carcasa (barra lateral, barra superior y pestañas) son componentes de la librería, no una mera migración: respuesta «Obviamente son componentes». El conteo es 100 componentes nuevos más los que ya hay o habría (el solicitante pide un inventario completo que distinga qué viene de la librería actual y qué viene de la demo). Además se necesita un componente contenedor de aplicación (AppContainer, con toda la nomenclatura en inglés) con espacios exclusivos para la barra, las pestañas, el título y el contenedor de módulos donde se renderizan listas, dashboards y el resto de la aplicación, de modo que por preconfiguración todo quede conectado con solo juntar componentes de Vue. El solicitante anticipó que esta respuesta abre una segunda ronda; quedan abiertas la adopción por la demo, los alias o renombres, y el nombre del contenedor frente a NWorkspace.

### Q-003 · alcance-nivel-complejo

La versión 1 incluye ocho elementos de mayor complejidad (Gantt, agenda de recursos, organigrama, editor de texto enriquecido, editor de flujos, tabla virtualizada, tabla dinámica y tablero de widgets), la paleta de comandos y la rejilla de renglones editable; ninguno está entre los 100. ¿Los construye esta épica? (a) No: esta épica son los 100 más la actualización de los 26 y esos diez elementos van en una épica posterior (indique en qué orden); (b) sí, todos dentro de esta épica (indique si antes o después de los 100); (c) solo algunos (indique cuáles). Para los que entren, diga en una frase qué debe hacer cada uno, en especial la rejilla de renglones editable y el tablero de widgets, que no tienen descripción funcional.

- **Estado:** RESUELTA
- **Origen:** pendiente:DEC-031 (fusionados: esqueleto:E-11)
- **Clase:** específica · bloqueante
- **Apartados afectados:** EN-05, EN-06, RF Épica, RF Features
- **Quién responde:** Gestión de proyecto (usuario de la sesión)
- **Respuesta registrada:** Opción (b): todo dentro de esta épica (respuesta: «TODO»): Gantt, agenda de recursos, organigrama, editor de texto enriquecido, editor de flujos, tabla virtualizada, tabla dinámica, tablero de widgets, paleta de comandos y rejilla de renglones editable. No se indicó el orden ni se describió qué debe hacer cada uno.

### Q-004 · orden-prioridad-plazos

¿En qué orden y con qué prioridad se entrega? Indique: (1) el orden entre actualizar los 26 existentes, construir los 100 y el nivel de mayor complejidad (uno antes que otro, o en paralelo); (2) qué categorías o componentes necesita primero el generador de interfaces del ERP; (3) la prioridad (Alta, Media o Baja) de cada una de las nueve categorías y de la actualización de los 26; (4) fechas objetivo o plazos, si existen (y si no existen, dígalo).

- **Estado:** RESUELTA
- **Origen:** pendiente:DEC-032 (fusionados: esqueleto:E-25, esqueleto:E-54, CH-RF-09.5)
- **Clase:** genérica · bloqueante
- **Apartados afectados:** EN-05, EN-11, EN-13, RF Features, RF Prioridad
- **Quién responde:** Gestión de proyecto (usuario de la sesión)
- **Respuesta registrada:** El orden puede variar: se pueden desarrollar varios componentes al mismo tiempo y probarlos en una sola ronda. No hay plazo: «el tiempo es infinito». No se dio prioridad por categoría.

### Q-005 · esfuerzo-equipo-desarrollo

¿Cuánto esfuerzo o tiempo estima el equipo de desarrollo para el cambio completo (100 componentes y actualización de los 26)? (a) Hay una cifra: indíquela por categoría o global; (b) aún no hay estimación: ¿quién la hará y cuándo? Indique además la capacidad del equipo (personas y dedicación) y qué información le faltaría al equipo para estimar (por ejemplo, definición de los componentes de complejidad alta, inventario de los 26 o criterios de aceptación).

- **Estado:** RESUELTA
- **Origen:** CH-RF-09.4 (fusionados: CH-RF-21.4)
- **Clase:** genérica · bloqueante
- **Apartados afectados:** EN-11, EN-13, RF Prioridad, RF Criterios de aceptación
- **Quién responde:** Gestión de proyecto (usuario de la sesión)
- **Respuesta registrada:** No hay plazo fijo ni estimación de esfuerzo acotada: se puede dar una estimación de esfuerzo ilimitado y las historias pueden abarcar el 100 % de los casos aplicables. No se indicó la capacidad del equipo.

### Q-006 · usuario-final-consumidores

La constitución dice que el generador de interfaces del ERP es el único consumidor directo, pero los ADR prevén publicación abierta en npm y que terceros usen solo los tokens. (1) ¿Quién usa los componentes y a quién sirven al final: desarrolladores del equipo, usuarios finales de las aplicaciones generadas (qué perfiles)? (2) ¿Se espera algún consumidor externo? (a) Ninguno en la v1: se publica sin compromiso con terceros; (b) sí (cuántos y quiénes). (3) Si hay terceros, ¿qué compatibilidad se les debe: el mismo versionado semántico de DEC-018 u otra? (4) ¿Existe algún perfil con permisos o aprobaciones distintas además de usted como único autorizador?

- **Estado:** RESUELTA
- **Origen:** esqueleto:E-14
- **Clase:** genérica · bloqueante
- **Apartados afectados:** EN-02, EN-04, EN-05, EN-11
- **Quién responde:** Gestión de proyecto (usuario de la sesión)
- **Respuesta registrada:** El usuario final hoy es el futuro generador de formularios y del ERP. Tras publicarse, cualquier usuario podrá armar componentes siguiendo las guías y manuales que se generen en este repositorio, para que no quede en un único uso sino para el público en general. No se respondió la compatibilidad para terceros ni otros perfiles de aprobación.

### Q-007 · objetivo-negocio

¿Qué problema concreto del generador de interfaces del ERP resuelven los 100 componentes? Confirme o corrija esta redacción: «que el generador pueda componer pantallas completas usando solo @nebula/ui, sin construir piezas a mano». Indique también un ejemplo de pantalla que hoy no se puede componer y qué resultado de negocio espera.

- **Estado:** RESUELTA
- **Origen:** esqueleto:E-3
- **Clase:** genérica · bloqueante
- **Apartados afectados:** EN-01, EN-03
- **Quién responde:** Gestión de proyecto (usuario de la sesión)
- **Respuesta registrada:** Hoy hay sistemas armados a mano en Vue que han alcanzado su tope operativo; hace falta agregar un módulo grande que, de implementarse así, tomaría muchísimo tiempo y con reusabilidad nula de componentes. Por eso se optó por un generador de ERP que resuelva el problema e incremente la escalabilidad de cualquier proyecto. Esta es la fase 1: determinar y definir los elementos visuales y los componentes reutilizables de Vue, lo que ya resuelve en parte el problema. No se dio un ejemplo de pantalla concreta.

### Q-008 · cierre-epica-medible

¿Qué condición medible da por terminada la épica? Marque las que apliquen y fije el valor: (a) número de componentes entregados (100, o el que resulte tras recortes); (b) los 26 existentes alcanzan 80 % de cobertura y 60 % de mutación sobre el código nuevo o modificado; (c) auditoría de accesibilidad WCAG 2.2 AA pasada; (d) primer consumo real por el generador de interfaces; (e) presupuesto de rendimiento cumplido; (f) otra. ¿Cuál es la fecha objetivo?

- **Estado:** RESUELTA
- **Origen:** esqueleto:E-51
- **Clase:** genérica · bloqueante
- **Apartados afectados:** EN-13, RF Épica
- **Quién responde:** Gestión de proyecto (usuario de la sesión)
- **Respuesta registrada:** La épica se da por terminada con (a) número de componentes entregados, (b) los 26 existentes con 80 % de cobertura y 60 % de mutación sobre el código nuevo o modificado, (c) auditoría de accesibilidad WCAG 2.2 AA pasada y (e) presupuesto de rendimiento cumplido, las cuatro por igual. Se omite (d): el consumo real por el generador se consulta en otro plan de ajuste de este apartado visual al ejecutarlo en el generador. No se dio fecha objetivo.

### Q-009 · autorizacion-componentes-nuevos

Su regla exige un ADR aprobado antes de añadir algo que DESIGN.md no define, y varios de los 100 (por ejemplo NBanner, NDrawer, NTour, NLightbox, NBottomSheet, NAnchorNav, NTimeline, NDivider, NSortableList) no tienen equivalente en DESIGN.md. ¿Cómo se autoriza? (a) Su aprobación de la lista (Q-001) los autoriza como un todo y basta una enmienda o un ADR global; (b) un ADR por cada componente sin definición en DESIGN.md; (c) un ADR por categoría.

- **Estado:** RESUELTA
- **Origen:** esqueleto:E-19
- **Clase:** específica · bloqueante
- **Apartados afectados:** EN-08, EN-09, EN-12, RF Features
- **Quién responde:** Gestión de proyecto (usuario de la sesión)
- **Respuesta registrada:** No se autoriza con un ADR por componente. Se analiza DESIGN.md para sacar métricas generales y un checklist obligatorio, no negociable, que cada componente debe cumplir para validar que está bien planeado; si un componente no está incluido en DESIGN.md pero cumple los requerimientos, puede estar. Esa tarea queda a cargo del asistente (con subagentes, retomando la segunda ronda de preguntas) y el solicitante aprobará los criterios y checklists.

### Q-010 · detalles-tabla-consulta-aprobados

DESIGN.md dice que los detalles de paginación, selección múltiple, acciones por fila y encabezados de tabla no están aprobados, y la lista de 100 especifica para NTable orden, selección, cabecera fija, totales y filas expandibles, y para NQueryBuilder grupos Y/O anidados. ¿(a) Los aprueba ahora como decisión visual (se enmendará DESIGN.md); (b) siguen como interpretación conservadora y los criterios de aceptación los marcan como pendientes de aprobación; (c) aprueba solo algunos (indique cuáles)?

- **Estado:** RESUELTA
- **Origen:** esqueleto:E-43 (fusionados: esqueleto:E-104, esqueleto:E-105)
- **Clase:** específica · bloqueante
- **Apartados afectados:** EN-09, RF Criterios de aceptación
- **Quién responde:** Gestión de proyecto (usuario de la sesión)
- **Respuesta registrada:** Los detalles de paginación, selección múltiple, acciones por fila, encabezados de tabla, y los grupos Y/O anidados del constructor de consultas quedan aprobados como decisión visual, pero igualmente deben pasar por la revisión del checklist obligatorio de la pregunta anterior.

### Q-011 · reglas-visibilidad-paginacion-contador

Dos reglas de visibilidad. (1) Paginación: con menos filas que el tamaño de página mínimo (5), ¿se oculta o se muestra la paginación? ¿Se permiten tamaños distintos de 5, 8 y 12? (2) Distintivo contador: con valor 0, ¿se oculta o se muestra «0»? Por encima de 99, ¿qué muestra?

- **Estado:** RESUELTA
- **Origen:** esqueleto:E-103 (fusionados: esqueleto:E-107)
- **Clase:** específica · posterior
- **Apartados afectados:** RF Criterios de aceptación
- **Quién responde:** Gestión de proyecto (usuario de la sesión)
- **Respuesta registrada:** Decisión delegada al asistente: aplicar la regla que más se ajuste a buenas prácticas de código y de accesibilidad (respuesta: «lo dejo a tu criterio»). El solicitante no fijó la regla concreta.

### Q-012 · limite-libreria-persistencia

La librería no incluye servidor ni almacenamiento. Para NFileUpload (subir archivos), NCombobox (búsqueda asíncrona), NColumnChooser (guardar columnas), NAutosaveIndicator (autoguardado) y NCommentThread (adjuntos): (a) ¿el componente solo muestra estados y avisa con eventos, y quien envía, guarda y persiste es siempre la aplicación que lo usa?; (b) ¿o alguno incluye almacenamiento propio (indique cuál y dónde, por ejemplo la memoria local del navegador para las columnas)?

- **Estado:** RESUELTA
- **Origen:** esqueleto:E-109
- **Clase:** específica · posterior
- **Apartados afectados:** EN-06, EN-09, RF Criterios de aceptación
- **Quién responde:** Gestión de proyecto (usuario de la sesión)
- **Respuesta registrada:** Las funciones de NFileUpload, NCombobox (búsqueda asíncrona), NColumnChooser, NAutosaveIndicator y NCommentThread (adjuntos) quedan aprobadas para agregarse por defecto, todas con opción de desactivarse: sin valor definido están activadas y, si se quiere, se ajusta el valor a mano. El componente de formulario ya genera por defecto una sanitización básica de datos.

### Q-013 · formatos-regionales-idiomas

La librería debe ser genérica, pero NMaskedInput menciona teléfono, RFC, CLABE y folios y NCurrencyInput «con moneda». (1) ¿En qué países se usará (solo México, o también otros: cuáles)? (2) ¿Vienen máscaras predefinidas (teléfono, RFC, CLABE) o la librería ofrece solo una máscara configurable y quien la usa define el formato? (3) ¿Qué monedas soporta (solo MXN y USD, o cualquier código de moneda)? (4) ¿Qué variante del español es la predeterminada (es-MX, es-ES, neutra) y cómo cambian fechas, números y monedas al pasar a inglés?

- **Estado:** RESUELTA
- **Origen:** esqueleto:E-110 (fusionados: esqueleto:E-111, esqueleto:E-128)
- **Clase:** específica · posterior
- **Apartados afectados:** EN-09, EN-06, RF Criterios de aceptación
- **Quién responde:** Gestión de proyecto (usuario de la sesión)
- **Respuesta registrada:** Se definen al menos 3 formatos base y la librería se puede extender: quien la use puede incluir su propio formato por país mediante un archivo JSON configurado por una propiedad más del componente de Vue, con valor por defecto México, o mediante un comando que precargue instrucciones desde el JSON. No se indicaron los 3 formatos, las monedas ni la variante del español.

### Q-014 · comportamiento-movil-tactil

(1) ¿Qué debe hacer en pantalla móvil cada uno de NWindowManager, NTour, NQueryBuilder y NSortableList? (a) Misma operación con otra presentación (por ejemplo ventanas a pantalla completa, arrastre con botones alternativos); (b) versión reducida (indique qué se pierde); (c) no se soporta en móvil (excepción a que ninguna operación esencial quede oculta). (2) ¿«Móvil» incluye Safari en iPhone y Chrome en Android? (3) Los 44 px táctiles, ¿son un mínimo obligatorio de aceptación o una meta de diseño (el ADR 0010 exige 24×24 px y fija 44 px como objetivo)? ¿Aplican también al modo compacto en escritorio?

- **Estado:** RESUELTA
- **Origen:** esqueleto:E-112 (fusionados: esqueleto:E-126)
- **Clase:** específica · posterior
- **Apartados afectados:** EN-09, EN-11, RF Criterios de aceptación
- **Quién responde:** Gestión de proyecto (usuario de la sesión)
- **Respuesta registrada:** En móvil se usa pantalla completa para lo que no quepa en ventanas o contenedores más pequeños; en contenedores más pequeños puede ser una ventana emergente. Por eso se especificó desktop first. No se respondió si «móvil» incluye iPhone y Android ni si los 44 px son mínimo obligatorio.

### Q-015 · lightbox-tipos-documento

NLightbox muestra «imagen o documento», pero impresión y PDF quedan fuera de la v1. ¿Qué tipos admite? (a) Solo imágenes; (b) imágenes y vista previa de PDF con el visor del navegador; (c) otros (indique cuáles).

- **Estado:** RESUELTA
- **Origen:** esqueleto:E-113
- **Clase:** específica · posterior
- **Apartados afectados:** EN-06, RF Criterios de aceptación
- **Quién responde:** Gestión de proyecto (usuario de la sesión)
- **Respuesta registrada:** NLightbox admite imágenes, impresión y documento (respuesta: «esto ya supera los 100, no pasa nada, entre más mejor»). Esto entra en tensión con la exclusión de impresión y PDF de la versión 1.

### Q-016 · graficas-tonos-color-no-unico-canal

Las 14 gráficas nuevas administran su propia paleta, pero el requisito común pide estados sobre cinco tonos. (1) ¿Qué requisitos comunes aplican a las gráficas? (a) Los cinco tonos solo donde la gráfica muestra estados y paleta propia en las demás; (b) los cinco tonos en todas; (c) paleta propia en todas. (2) ¿Cómo se cumple que el color no sea el único canal: etiquetas de valor, formas o patrones, tabla de datos alternativa, o todas?

- **Estado:** RESUELTA
- **Origen:** esqueleto:E-114
- **Clase:** específica · posterior
- **Apartados afectados:** EN-09, RF Criterios de aceptación
- **Quién responde:** Gestión de proyecto (usuario de la sesión)
- **Respuesta registrada:** Las gráficas muestran sus propios colores y todo es personalizable (full custom): si hay 5 colores por defecto, tiene que poder haber más para más espacio y más puntos, cada uno con su propio color. No se respondió cómo se evita que el color sea el único canal.

### Q-017 · tono-neutro-definicion

El ADR 0006 y su decisión hablan de cinco tonos con «neutro», pero DESIGN.md §3.4 describe cuatro estados. ¿Qué es el tono neutro (qué color y para qué estados)? ¿Autoriza enmendar DESIGN.md para definirlo como token: (a) usted indica el color y el uso; (b) lo propone el diseño y usted lo aprueba mediante ADR?

- **Estado:** RESUELTA
- **Origen:** esqueleto:E-131
- **Clase:** específica · posterior
- **Apartados afectados:** EN-09, RF Criterios de aceptación
- **Quién responde:** Gestión de proyecto (usuario de la sesión)
- **Respuesta registrada:** Se regresa a cuatro tonos (éxito, información, advertencia, error): se revierte el quinto tono neutro. No se indicó cómo se muestran los estados que no son ninguno de los cuatro.

### Q-018 · alcance-actualizacion-26

Para actualizar los 26 existentes: (1) ¿cada uno debe cumplir toda la definición de terminado (estados, claro y oscuro, móvil, WCAG 2.2 AA, capturas) o solo los requisitos comunes (densidad compacta, textos traducibles, cifras tabulares, cinco tonos, pruebas y documentación)? (2) Si un componente no maneja cifras o estados, ¿queda exento de ese requisito? (3) «Código nuevo o modificado» para el 80 % de cobertura y 60 % de mutación: ¿solo las líneas cambiadas, el archivo que se toca o el componente completo?

- **Estado:** RESUELTA
- **Origen:** esqueleto:E-120
- **Clase:** específica · bloqueante
- **Apartados afectados:** EN-05, EN-13, RF Features, RF Criterios de aceptación
- **Quién responde:** Gestión de proyecto (usuario de la sesión)
- **Respuesta registrada:** Cada uno de los 26 existentes debe cumplir la definición de terminado completa, porque hay cosas que se les pueden estar escapando y no los dejan aptos para ser un framework visual completo que empate con el generador. No se respondió si hay exenciones ni el alcance de «código nuevo o modificado».

### Q-019 · matriz-capturas-catalogo

Para cada uno de los cerca de 126 componentes, ¿se exige la matriz completa de capturas (claro y oscuro, cómodo y compacto, movimiento reducido) o una muestra? (a) Matriz completa en todos; (b) matriz completa solo en los de complejidad alta y los que cambian con la densidad, y una captura base en el resto; (c) otro criterio (indique).

- **Estado:** RESUELTA
- **Origen:** esqueleto:E-133
- **Clase:** específica · posterior
- **Apartados afectados:** EN-12, EN-13, RF Criterios de aceptación
- **Quién responde:** Gestión de proyecto (usuario de la sesión)
- **Respuesta registrada:** Opción (a): matriz completa de capturas en todos los componentes.

### Q-020 · auditoria-accesibilidad-responsable

¿Quién ejecuta antes de cada versión (1) la auditoría automática de accesibilidad y (2) la revisión manual con lector de pantalla, con qué herramientas y quién da el visto bueno? Hoy no se ha hecho una auditoría formal: ¿debe pasar antes de cerrar la épica? Si no tiene preferencia de herramientas, indíquelo y se pedirá una propuesta a Informática.

- **Estado:** RESUELTA
- **Origen:** esqueleto:E-136
- **Clase:** genérica · posterior
- **Apartados afectados:** EN-11, EN-12, EN-13, RF Criterios de aceptación
- **Quién responde:** Gestión de proyecto (usuario de la sesión)
- **Respuesta registrada:** Quien ejecuta la auditoría de accesibilidad, tanto la automática como la revisión manual con lector de pantalla, es «El desarrollador», definido como un rol y no como una persona en concreto (respuesta a Q-030, opción a). No se indicaron herramientas.

### Q-021 · presupuesto-rendimiento-punto-entrada

El presupuesto de referencia es JS ≤ 60 kB y CSS ≤ 10 kB gzip para la base y 60 fps. (1) ¿Los aprueba como límite por cada punto de entrada, o primero se calibran con una línea base (quién y cuándo)? (2) Si un punto de entrada lo supera, ¿bloquea la integración, requiere su aprobación mediante ADR o solo informa? (3) ¿Qué equipo de gama media se usa como referencia para los 60 fps?

- **Estado:** RESUELTA
- **Origen:** pendiente:DEC-030 (fusionados: esqueleto:E-49, esqueleto:E-141)
- **Clase:** específica · posterior
- **Apartados afectados:** EN-09, EN-13, RF Criterios de aceptación
- **Quién responde:** Gestión de proyecto (usuario de la sesión)
- **Respuesta registrada:** Aprobado el presupuesto de rendimiento: JS ≤ 60 kB y CSS ≤ 10 kB gzip como base, pudiendo extenderse hasta 100 kB de JS y hasta 15 kB de CSS. No se respondió la consecuencia de superarlo ni el equipo de referencia para los 60 fps.

### Q-022 · proceso-actual-componentes

Describa cómo se añade o cambia hoy un componente: quién lo pide, quién lo diseña, quién lo aprueba, quién lo construye, con qué herramientas y dónde se registra, incluidos pasos manuales o con herramientas ajenas al sistema. Si hoy no hay proceso (una sola persona lo hace todo), diga «no aplica» e indique quién lo hace.

- **Estado:** RESUELTA
- **Origen:** seccion:EN-07
- **Clase:** genérica · bloqueante
- **Apartados afectados:** EN-07
- **Quién responde:** Gestión de proyecto (usuario de la sesión)
- **Respuesta registrada:** El proceso actual es muy caótico: al ser código legado nadie sabe qué hace al 100 % cada componente y a veces, hasta para un input, se prefiere crear uno nuevo desde cero, de modo que en casos exagerados hay hasta 4 inputs de texto que seguramente hacen lo mismo. Todo queda en manos de un programador, el encargado de turno; no se define un nombre.

## Segunda ronda (sub-preguntas)

### Q-023 · nombres-appcontainer

(1) AppContainer, ¿es el mismo componente que NWorkspace (fila 50 de la lista, la carcasa que une barra lateral, barra superior y pestañas) con otro nombre, o es un componente adicional? (2) Convención de nombres, toda en inglés: ¿llevan todos el prefijo N (NSidebar, NTopbar, NTabStrip) y AppContainer sin prefijo, o todos con prefijo (NAppContainer), o ninguno?

- **Estado:** RESUELTA
- **Origen:** subpregunta:Q-002
- **Clase:** específica · bloqueante
- **Apartados afectados:** EN-05, EN-09, RF Features
- **Quién responde:** Gestión de proyecto (usuario de la sesión)
- **Respuesta registrada:** Todos los componentes llevan el prefijo Nebula en lugar de la N inicial («sustituir la N por Nebula al inicio de todo») y el resto del nombre va en inglés. El solicitante pidió determinar si NWorkspace (fila 50) y su idea del contenedor de aplicación son lo mismo: se determinó que son el mismo componente (la carcasa que une barra lateral, barra superior y pestañas), al que se añaden espacios propios para el título y el contenedor de módulos; su nombre es NebulaAppContainer y no suma un componente adicional.

### Q-024 · adopcion-demo-alias

(1) ¿La demostración pasa a usar los componentes de la librería y se eliminan sus copias locales (barra lateral, pestañas, barra superior y tabla de proyectos)? (2) Los nombres actuales de la demostración (NavNode, TabStrip, AppTopbar): ¿se conservan como alias o se renombran asumiendo un cambio de versión mayor (ADR 0009)?

- **Estado:** RESUELTA
- **Origen:** subpregunta:Q-002
- **Clase:** específica · bloqueante
- **Apartados afectados:** EN-05, EN-13, RF Criterios de aceptación
- **Quién responde:** Gestión de proyecto (usuario de la sesión)
- **Respuesta registrada:** La demostración pasa a usar los nuevos componentes y se eliminan sus copias locales; aplica a todo (barra lateral, pestañas, barra superior, tabla y formulario). No hay alias: se usan los nombres reales de los componentes.

### Q-025 · aprobacion-inventario-completo

Se preparó el inventario completo que pediste, en COMPONENTES-EPIC-2026-001.md (raíz del proyecto): los 100 nuevos, los 26 existentes de la librería actual («de aquí»), las piezas de la demo que se convierten en componentes («de allá») y AppContainer. ¿Lo apruebas tal como está, o qué agregas, quitas o mueves?

- **Estado:** RESUELTA
- **Origen:** subpregunta:Q-002
- **Clase:** específica · bloqueante
- **Apartados afectados:** EN-05, EN-06, RF Épica, RF Features
- **Quién responde:** Gestión de proyecto (usuario de la sesión)
- **Respuesta registrada:** Inventario aprobado («apruebo el inventario»), con los ajustes que derivan de sus respuestas posteriores: prefijo Nebula, NebulaAppContainer como fila 50 y dos componentes añadidos por Q-028 (versión 2, 138 componentes).

### Q-026 · orden-descripcion-nivel-complejo

Sobre los diez elementos de mayor complejidad que ahora entran en esta épica: (1) ¿Van antes, después o en paralelo a los 100? (2) Describe en una frase qué debe hacer cada uno, en especial la rejilla de renglones editable (qué se edita y dónde) y el tablero de widgets (qué widgets y qué se reorganiza); para Gantt, agenda de recursos, organigrama, editor de texto enriquecido, editor de flujos, tabla virtualizada, tabla dinámica y paleta de comandos basta una frase cada uno.

- **Estado:** RESUELTA
- **Origen:** subpregunta:Q-003
- **Clase:** específica · bloqueante
- **Apartados afectados:** EN-05, EN-06, RF Features, RF Criterios de aceptación
- **Quién responde:** Gestión de proyecto (usuario de la sesión)
- **Respuesta registrada:** Los diez elementos de mayor complejidad van en paralelo con los 100; dentro de la lista de pendientes pueden ir hasta el final (así el agente los manda al último), pero se respeta que estén en la misma lista. La descripción funcional de cada uno es la del inventario aprobado (sección C).

### Q-027 · persistencia-envio-datos

Para NFileUpload, NCombobox, NColumnChooser, NAutosaveIndicator y NCommentThread, que quedan activados por defecto: ¿el componente solo muestra estados y avisa con eventos, y la aplicación que lo usa es quien envía, guarda y persiste los datos? ¿O el propio componente realiza el envío o el guardado (por ejemplo subir el archivo a una dirección o guardar columnas en la memoria local del navegador)? Indica la opción por componente.

- **Estado:** RESUELTA
- **Origen:** subpregunta:Q-012
- **Clase:** específica · posterior
- **Apartados afectados:** EN-06, EN-09, RF Criterios de aceptación
- **Quién responde:** Gestión de proyecto (usuario de la sesión)
- **Respuesta registrada:** La aplicación que usa los componentes es quien envía, guarda y persiste los datos; los componentes solo hacen más cómodo el camino (muestran estados y avisan con eventos). Aplica a NFileUpload, NCombobox, NColumnChooser, NAutosaveIndicator y NCommentThread.

### Q-028 · impresion-documentos-v1

Dijiste que NLightbox admite imágenes, impresión y documento, pero la versión 1 excluía impresión y PDF. ¿Qué cambia? (a) Solo NLightbox puede mostrar documentos (por ejemplo PDF con el visor del navegador) e invocar imprimir; las hojas de estilo de impresión y las vistas de documento (facturas, reportes) siguen fuera de la versión 1; (b) la impresión y las vistas de documento entran completas en la versión 1 (se enmendaría la constitución); (c) otra.

- **Estado:** RESUELTA
- **Origen:** subpregunta:Q-015
- **Clase:** específica · bloqueante
- **Apartados afectados:** EN-06, EN-09, RF Criterios de aceptación
- **Quién responde:** Gestión de proyecto (usuario de la sesión)
- **Respuesta registrada:** Impresión y documento no se resuelven con una hoja de estilo ni una vista de documento globales: habrá un componente para cada uno. NLightbox queda para imágenes; se añaden un componente de impresión y un componente de documento.

### Q-029 · estados-neutros-cuatro-tonos

Con cuatro tonos (éxito, información, advertencia, error): (1) ¿cómo se muestra un estado que no es ninguno de los cuatro (por ejemplo «borrador» o «cancelado»)? (a) texto con icono sin tono de color, usando el gris de texto secundario que ya existe; (b) con el tono de información; (c) otra. (2) Esta decisión revierte el ADR 0006 y la enmienda A3 de DESIGN.md que se aplicó con cinco tonos: ¿autorizas que se escriba un ADR que sustituya al 0006 y se corrija DESIGN.md a cuatro tonos?

- **Estado:** RESUELTA
- **Origen:** subpregunta:Q-017
- **Clase:** específica · bloqueante
- **Apartados afectados:** EN-09, RF Criterios de aceptación
- **Quién responde:** Gestión de proyecto (usuario de la sesión)
- **Respuesta registrada:** Se definen sub-estados que se aplican a los cuatro tonos; por ejemplo, borrador es información y cancelado es error. El catálogo completo de sub-estados no se dio.

### Q-030 · responsable-accesibilidad-respuesta

Tu respuesta a la pregunta de quién ejecuta la auditoría de accesibilidad fue «1» y no puedo interpretarla sin suponer. ¿Qué quisiste decir? Por ejemplo: (a) una sola persona hace tanto la auditoría automática como la revisión manual con lector de pantalla (¿quién?); (b) la opción 1 de la pregunta (la auditoría automática la ejecuta alguien definido); (c) aún no hay responsable. Indica también si la auditoría debe pasar antes de cerrar la épica (ya consta en el cierre) y con qué herramientas, o que pida una propuesta.

- **Estado:** RESUELTA
- **Origen:** subpregunta:Q-020
- **Clase:** específica · posterior
- **Apartados afectados:** EN-11, EN-12, EN-13
- **Quién responde:** Gestión de proyecto (usuario de la sesión)
- **Respuesta registrada:** «El desarrollador», como rol y no como persona en concreto, hace tanto la auditoría automática como la revisión manual (opción a).

### Q-031 · formatos-base

Dijiste que se definen al menos 3 formatos base con México por defecto. ¿Cuáles son? Propuesta: teléfono de México, RFC y CLABE (los tres mencionados en NMaskedInput). Indica si apruebas esos tres, cuáles cambias, y qué monedas y variante del español usa México por defecto (por ejemplo MXN y es-MX).

- **Estado:** RESUELTA
- **Origen:** subpregunta:Q-013
- **Clase:** específica · posterior
- **Apartados afectados:** EN-06, EN-09, RF Criterios de aceptación
- **Quién responde:** Gestión de proyecto (usuario de la sesión)
- **Respuesta registrada:** Los tres formatos base son tres formatos regionales aplicables a todos los componentes que tienen una diferencia por país (no tres componentes): por ejemplo México, Estados Unidos y Canadá, con México por defecto. No se dieron monedas ni variante del español.

### Q-032 · tactil-44px

Los 44 px de objetivo táctil, ¿son un mínimo obligatorio de aceptación o una meta de diseño (el ADR 0010 exige 24×24 px como mínimo)? ¿Aplican también al modo compacto en escritorio? ¿«Móvil» incluye Safari en iPhone y Chrome en Android?

- **Estado:** RESUELTA
- **Origen:** subpregunta:Q-014
- **Clase:** específica · posterior
- **Apartados afectados:** EN-09, EN-11, RF Criterios de aceptación
- **Quién responde:** Gestión de proyecto (usuario de la sesión)
- **Respuesta registrada:** Los 44 px fueron un exceso: se investiga el mínimo móvil y se aplica como mínimo. Investigado: WCAG 2.2, criterio 2.5.8 (Tamaño del objetivo, mínimo, nivel AA) exige 24×24 píxeles CSS, con excepción por espaciado; 44×44 es el criterio reforzado de nivel AAA (2.5.5). No se respondió si móvil incluye Safari en iPhone y Chrome en Android.
