# Preguntas de la iniciativa EPIC-2026-001

Escribe tu respuesta justo debajo de cada **Respuesta:** (puedes borrar el texto de ejemplo). Avísame cuando termines y yo la leo y la registro.

Cómo responder:
- Elige una opción por su letra y añade lo que quieras; ejemplo: `(b) aprobada con recortes: quitar NHotkeysHelp y NKbd`.
- Si una pregunta no se puede responder, escribe **NO SE PUEDE RESPONDER** y el motivo; queda diferida y no insisto.
- Si prefieres cerrar de golpe lo que no contestes, escribe al final: **DIFERIR LO DEMÁS: <motivo>**.
- Una respuesta con contenido se registra tal cual; lo que falte en ella se omite de los documentos (no se inventa).
- Quien responde: Gestión de proyecto (usuario de la sesión).

Las bloqueantes van primero. Las Q-0xx son identificadores internos: no los cambies.

---

## Q-004 · orden prioridad plazos

¿En qué orden y con qué prioridad se entrega? Indique: (1) el orden entre actualizar los 26 existentes, construir los 100 y el nivel de mayor complejidad (uno antes que otro, o en paralelo); (2) qué categorías o componentes necesita primero el generador de interfaces del ERP; (3) la prioridad (Alta, Media o Baja) de cada una de las nueve categorías y de la actualización de los 26; (4) fechas objetivo o plazos, si existen (y si no existen, dígalo).

*Por qué se pregunta:* No consta orden, prioridad ni plazo en ninguna fuente; sin ellos las historias quedan sin prioridad razonada ni dependencias entre sí.

**Respuesta:**

El órden puede variar, se pueden desarrollar varios al mismo tiempo y ser testeados en una sola ronda. No hay plazo ya que el tiempo es infinito
---

## Q-005 · esfuerzo equipo desarrollo

¿Cuánto esfuerzo o tiempo estima el equipo de desarrollo para el cambio completo (100 componentes y actualización de los 26)? (a) Hay una cifra: indíquela por categoría o global; (b) aún no hay estimación: ¿quién la hará y cuándo? Indique además la capacidad del equipo (personas y dedicación) y qué información le faltaría al equipo para estimar (por ejemplo, definición de los componentes de complejidad alta, inventario de los 26 o criterios de aceptación).

*Por qué se pregunta:* Sin estimación la prioridad no se puede razonar con esfuerzo y las historias no se pueden declarar estimables.

**Respuesta:**

No hay un plazo fijo, se puede dar estimación de esfuerzo ilimitado y las historias pueden abarcar el 100% de los casos aplicables
---

## Q-006 · usuario final consumidores

La constitución dice que el generador de interfaces del ERP es el único consumidor directo, pero los ADR prevén publicación abierta en npm y que terceros usen solo los tokens. (1) ¿Quién usa los componentes y a quién sirven al final: desarrolladores del equipo, usuarios finales de las aplicaciones generadas (qué perfiles)? (2) ¿Se espera algún consumidor externo? (a) Ninguno en la v1: se publica sin compromiso con terceros; (b) sí (cuántos y quiénes). (3) Si hay terceros, ¿qué compatibilidad se les debe: el mismo versionado semántico de DEC-018 u otra? (4) ¿Existe algún perfil con permisos o aprobaciones distintas además de usted como único autorizador?

*Por qué se pregunta:* Define el usuario de los documentos (EN-04) y la compatibilidad exigida a la API pública.

**Respuesta:**

Claro, para este caso el usuario final es el generador futuro de formularios y ERP, pero se deja publicado para que cualquier otro usuario pueda armar componentes con solo seguir las guias y manuales que se generen en este repositorio para que no se quede en un único uso, sino que quede para el público engeneral. Usuario final: Ahora el generador ERP, Tras publicarse, cualuqier usuario.
---

## Q-007 · objetivo negocio

¿Qué problema concreto del generador de interfaces del ERP resuelven los 100 componentes? Confirme o corrija esta redacción: «que el generador pueda componer pantallas completas usando solo @miguelalrendon/ui, sin construir piezas a mano». Indique también un ejemplo de pantalla que hoy no se puede componer y qué resultado de negocio espera.

*Por qué se pregunta:* Las fuentes dicen qué se construye, no qué dolor justifica ampliar la librería; es la base del problema y del objetivo.

**Respuesta:**

Actualmente se tienen sistemas armados a mano en Vue, los cuales han alcanzado su tope operativo y se necesita agregar un módulo grande, en el cual se sabe que de implementarlo, se tomaría muchísimo tiempo y la reusabilidad de los componentes es nula, por ende, se ha optado por generar un generador ERP que solvente estos problemas e incremente la escalabilidad de cualquier proyecto, esta es la fase 1, donde se determinan y definen los elementos visuales y componentes reutilizables de vue (Que con esto ya se resuelve en parte el problema ya establecido)
---

## Q-008 · cierre epica medible

¿Qué condición medible da por terminada la épica? Marque las que apliquen y fije el valor: (a) número de componentes entregados (100, o el que resulte tras recortes); (b) los 26 existentes alcanzan 80 % de cobertura y 60 % de mutación sobre el código nuevo o modificado; (c) auditoría de accesibilidad WCAG 2.2 AA pasada; (d) primer consumo real por el generador de interfaces; (e) presupuesto de rendimiento cumplido; (f) otra. ¿Cuál es la fecha objetivo?

*Por qué se pregunta:* Hoy los criterios son por cambio o subjetivos; falta el criterio de cierre de la iniciativa.

**Respuesta:**

a, b, c, e por igual, se omite la d porque esa ya se puede consultar mediante otro plan de ajuste para este apartado visual al ejecutarlo en el generador de interfaces
---

## Q-022 · proceso actual componentes

Describa cómo se añade o cambia hoy un componente: quién lo pide, quién lo diseña, quién lo aprueba, quién lo construye, con qué herramientas y dónde se registra, incluidos pasos manuales o con herramientas ajenas al sistema. Si hoy no hay proceso (una sola persona lo hace todo), diga «no aplica» e indique quién lo hace.

*Por qué se pregunta:* La sección de proceso actual no tiene nada confirmado; solo se completan los pasos, no se verifican.

**Respuesta:**

Es muy caótico, al ser código legacy, nadie sabe que hace al 100% cada componente y aveces hasta para un input, la gente prefiere hacer un nuevo componente desde cero, haciéndo que en casos exagerados, tengamos hasta 4 inputs de texto que seguramente hagan exactamente lo mismo, muy caótico. Todo queda en manos de un programador, el encargado de turno (No se define un nombre tal cual)
---

## Q-001 · aprobacion lista 100

La lista de 100 componentes (FU-002) la redactó el asistente en esta sesión; hoy consta que usted pidió que se hiciera, no que la revisó componente por componente. ¿Cómo la considera? (a) Aprobada completa, tal como está; (b) aprobada con recortes (indique cuáles componentes se quitan); (c) aprobada con añadidos (indique cuáles y qué hacen); (d) aprobada solo por categorías (indique cuáles de las nueve) y el resto queda en revisión.

*Por qué se pregunta:* Sin una lista aprobada no se puede fijar el alcance, el conteo, las historias ni el esfuerzo; hoy es una propuesta pendiente (AF-010).

**Respuesta:**

aprobada, ya la había revisado antes
---

## Q-002 · conteo migracion carcasa

La barra lateral (NSidebar, fila 47), la barra superior (NTopbar, 48) y las pestañas (NTabStrip, 49) son la conversión de piezas que hoy existen solo dentro de la aplicación de demostración. Indique: (1) ¿cuentan como componentes nuevos de la librería (100) o como migración (quedarían 97 nuevos)?; (2) ¿la migración incluye desacoplarlas de los datos propios de la demostración para que la librería no dependa de ella?; (3) ¿la demostración pasa a usar los componentes de la librería y se eliminan sus copias locales, también la tabla de proyectos?; (4) los nombres actuales de la barra lateral y de las pestañas en la demostración ¿se conservan como alias o se renombran asumiendo un cambio de versión mayor, como dice el ADR 0009?

*Por qué se pregunta:* El conteo, el alcance de las historias de migración y la compatibilidad de nombres dependen de una sola decisión sobre estas tres piezas.

**Respuesta:**

Obviamente son componentes, incluso el propio contenedor de la aplicación tiene que ser un componente, asumí que ya lo tenías hecho, así que seguramente esta sola respuesta lanzará una segunda sesión de preguntas, pero mejor lo digo de una vez: quiero que me enlistes todos los componentes que habrá y me indiques cuales son componentes de aquí y cuales son de allá, porque la indicación fueron 100 componentes nuevos, más los que ya hay o habría, respecto a la barra y pestañas y todo, tendrían que ser un componente cada una y haber un componente de de "Contenedor de APlicación" (AppContainer porque toda la nomenglatura será en inglés) que tendŕa espacios exclusivos para el componente de barra, de pestañas, de título y del propio contenedor de módulos donde ya se renderizan las listas, dashboards y todo, vaya toda la aplicación, para que por preconfiguración ya esté todo "Conectado" poir decirlo de algún modo, con el simple hecho de juntar componentes de vue.
---

## Q-003 · alcance nivel complejo

La versión 1 incluye ocho elementos de mayor complejidad (Gantt, agenda de recursos, organigrama, editor de texto enriquecido, editor de flujos, tabla virtualizada, tabla dinámica y tablero de widgets), la paleta de comandos y la rejilla de renglones editable; ninguno está entre los 100. ¿Los construye esta épica? (a) No: esta épica son los 100 más la actualización de los 26 y esos diez elementos van en una épica posterior (indique en qué orden); (b) sí, todos dentro de esta épica (indique si antes o después de los 100); (c) solo algunos (indique cuáles). Para los que entren, diga en una frase qué debe hacer cada uno, en especial la rejilla de renglones editable y el tablero de widgets, que no tienen descripción funcional.

*Por qué se pregunta:* Define si la épica cubre solo los 100 y los 26 o también el nivel de mayor complejidad; cambia el tamaño, el esfuerzo y las historias.

**Respuesta:**

TODO
---

## Q-009 · autorizacion componentes nuevos

Su regla exige un ADR aprobado antes de añadir algo que DESIGN.md no define, y varios de los 100 (por ejemplo NBanner, NDrawer, NTour, NLightbox, NBottomSheet, NAnchorNav, NTimeline, NDivider, NSortableList) no tienen equivalente en DESIGN.md. ¿Cómo se autoriza? (a) Su aprobación de la lista (Q-001) los autoriza como un todo y basta una enmienda o un ADR global; (b) un ADR por cada componente sin definición en DESIGN.md; (c) un ADR por categoría.

*Por qué se pregunta:* Define el proceso propuesto y la carga de gobierno (hasta 100 ADR frente a uno), y por tanto el esfuerzo y el orden.

**Respuesta:**

Esto se resuelve con subagentes, retomando la segunda ronda de preguntas que seguramente habrá de lo que diga aquí: Se tiene que analizar DESIGN.md y sacar métricas generales y un checklist obligatorio no negociable que cada componente tendrá que cumplir para que se valide que un componente está bien planeado y si bien, no es tá incluido en Design.md, si cumple con los requerimientos para estarlo, esa tarea te la dejo a tí, nada más te pido que los criterios y checklists me los pases para yo aprobarlos
---

## Q-010 · detalles tabla consulta aprobados

DESIGN.md dice que los detalles de paginación, selección múltiple, acciones por fila y encabezados de tabla no están aprobados, y la lista de 100 especifica para NTable orden, selección, cabecera fija, totales y filas expandibles, y para NQueryBuilder grupos Y/O anidados. ¿(a) Los aprueba ahora como decisión visual (se enmendará DESIGN.md); (b) siguen como interpretación conservadora y los criterios de aceptación los marcan como pendientes de aprobación; (c) aprueba solo algunos (indique cuáles)?

*Por qué se pregunta:* Los criterios de aceptación de estos componentes no pueden afirmar comportamientos que el diseño declara no aprobados.

**Respuesta:**

los apruebo, pero igual tendrían que pasar por la revisión que establecimos arriba
---

## Q-018 · alcance actualizacion 26

Para actualizar los 26 existentes: (1) ¿cada uno debe cumplir toda la definición de terminado (estados, claro y oscuro, móvil, WCAG 2.2 AA, capturas) o solo los requisitos comunes (densidad compacta, textos traducibles, cifras tabulares, cinco tonos, pruebas y documentación)? (2) Si un componente no maneja cifras o estados, ¿queda exento de ese requisito? (3) «Código nuevo o modificado» para el 80 % de cobertura y 60 % de mutación: ¿solo las líneas cambiadas, el archivo que se toca o el componente completo?

*Por qué se pregunta:* El alcance y esfuerzo de la actualización de los 26 cambia mucho según estas respuestas.

**Respuesta:**

es correcto, cada uno, ya que hay cosas a los componentes actuales que se les puede estar escapando y no los deja aptos para ser un framework visual completo que empate con el generador de interfaces
---

## Q-020 · auditoria accesibilidad responsable

¿Quién ejecuta antes de cada versión (1) la auditoría automática de accesibilidad y (2) la revisión manual con lector de pantalla, con qué herramientas y quién da el visto bueno? Hoy no se ha hecho una auditoría formal: ¿debe pasar antes de cerrar la épica? Si no tiene preferencia de herramientas, indíquelo y se pedirá una propuesta a Informática.

*Por qué se pregunta:* La accesibilidad es obligatoria y no negociable, pero ninguna fuente nombra responsable ni herramienta.

**Respuesta:**

1
---

## Q-011 · reglas visibilidad paginacion contador

Dos reglas de visibilidad. (1) Paginación: con menos filas que el tamaño de página mínimo (5), ¿se oculta o se muestra la paginación? ¿Se permiten tamaños distintos de 5, 8 y 12? (2) Distintivo contador: con valor 0, ¿se oculta o se muestra «0»? Por encima de 99, ¿qué muestra?

*Por qué se pregunta:* Sin estas reglas el criterio de aceptación de NPagination y NCounterBadge no es comprobable.

**Respuesta:**

lo dejo a tu criterio, la que más se ajuste a buenas prácticas tanto de código como de accesibilidad
---

## Q-012 · limite libreria persistencia

La librería no incluye servidor ni almacenamiento. Para NFileUpload (subir archivos), NCombobox (búsqueda asíncrona), NColumnChooser (guardar columnas), NAutosaveIndicator (autoguardado) y NCommentThread (adjuntos): (a) ¿el componente solo muestra estados y avisa con eventos, y quien envía, guarda y persiste es siempre la aplicación que lo usa?; (b) ¿o alguno incluye almacenamiento propio (indique cuál y dónde, por ejemplo la memoria local del navegador para las columnas)?

*Por qué se pregunta:* Define el límite de la librería frente al backend (fuera de alcance) y los criterios de aceptación de cinco componentes.

**Respuesta:**

El formulario ya genera sanitización básica de datos por defecto (El componente formulario) y si, todos los que mencionas quedan aprobados para que sean agregados por default, todos con opción a desactivarse (Si no se define valor, están activados, sino, pues se settea valor a mano)
---

## Q-013 · formatos regionales idiomas

La librería debe ser genérica, pero NMaskedInput menciona teléfono, RFC, CLABE y folios y NCurrencyInput «con moneda». (1) ¿En qué países se usará (solo México, o también otros: cuáles)? (2) ¿Vienen máscaras predefinidas (teléfono, RFC, CLABE) o la librería ofrece solo una máscara configurable y quien la usa define el formato? (3) ¿Qué monedas soporta (solo MXN y USD, o cualquier código de moneda)? (4) ¿Qué variante del español es la predeterminada (es-MX, es-ES, neutra) y cómo cambian fechas, números y monedas al pasar a inglés?

*Por qué se pregunta:* Los criterios de aceptación de NMaskedInput, NCurrencyInput y de los textos traducibles necesitan formatos concretos sin romper la regla de librería agnóstica.

**Respuesta:**

Hay que definir almenos 3 formatos base, pero esta definición dará apertura a que se puedan integrar más a mano, que se pueda extender vaya, desde la propia implementación a mano del plugin para aquellos usuarios de otros países que quieran incluir su propio formato por país, para esto yo siempre sugiero un json y ya se configura por medio de variable al inlcuir un componente en vue, una propiedad más que tenga valor por defecto (México) o se defina con un comando que ya precargue desde el json ciertas instruciones.
---

## Q-014 · comportamiento movil tactil

(1) ¿Qué debe hacer en pantalla móvil cada uno de NWindowManager, NTour, NQueryBuilder y NSortableList? (a) Misma operación con otra presentación (por ejemplo ventanas a pantalla completa, arrastre con botones alternativos); (b) versión reducida (indique qué se pierde); (c) no se soporta en móvil (excepción a que ninguna operación esencial quede oculta). (2) ¿«Móvil» incluye Safari en iPhone y Chrome en Android? (3) Los 44 px táctiles, ¿son un mínimo obligatorio de aceptación o una meta de diseño (el ADR 0010 exige 24×24 px y fija 44 px como objetivo)? ¿Aplican también al modo compacto en escritorio?

*Por qué se pregunta:* El criterio «comportamiento móvil» no es comprobable sin definirlo por componente y sin un solo valor táctil.

**Respuesta:**

pantalla completa, por eso se especificó desktop first, pero tienes razón en este punto, siempre se opta por dejar todo en ventana completa lo que no quepa en ventanas o contenedores más pequeños (más pequeños en ventana, compuede ser un popup)
---

## Q-015 · lightbox tipos documento

NLightbox muestra «imagen o documento», pero impresión y PDF quedan fuera de la v1. ¿Qué tipos admite? (a) Solo imágenes; (b) imágenes y vista previa de PDF con el visor del navegador; (c) otros (indique cuáles).

*Por qué se pregunta:* Sin el tipo de documento el criterio de aceptación de NLightbox contradice la exclusión de PDF.

**Respuesta:**

imágenes, impresión y documento (esto ya supera los 100, no pasa nada, entre más mejor)
---

## Q-016 · graficas tonos color no unico canal

Las 14 gráficas nuevas administran su propia paleta, pero el requisito común pide estados sobre cinco tonos. (1) ¿Qué requisitos comunes aplican a las gráficas? (a) Los cinco tonos solo donde la gráfica muestra estados y paleta propia en las demás; (b) los cinco tonos en todas; (c) paleta propia en todas. (2) ¿Cómo se cumple que el color no sea el único canal: etiquetas de valor, formas o patrones, tabla de datos alternativa, o todas?

*Por qué se pregunta:* Los criterios de aceptación de las gráficas y la accesibilidad obligatoria (WCAG 2.2 AA) dependen de esta decisión.

**Respuesta:**

muestran sus propios colores, pero siempre se deja que todo sea personalizable, si son 5 colores por defecto, tienen que poder ser más, para más espacio, más puntos de gráfica y con su propio color cada uno, todo full custom
---

## Q-017 · tono neutro definicion

El ADR 0006 y su decisión hablan de cinco tonos con «neutro», pero DESIGN.md §3.4 describe cuatro estados. ¿Qué es el tono neutro (qué color y para qué estados)? ¿Autoriza enmendar DESIGN.md para definirlo como token: (a) usted indica el color y el uso; (b) lo propone el diseño y usted lo aprueba mediante ADR?

*Por qué se pregunta:* Los estados de negocio se mapean a cinco tonos y el quinto no está definido en la especificación visual.

**Respuesta:**

lo regresamos a 4 entonces
---

## Q-019 · matriz capturas catalogo

Para cada uno de los cerca de 126 componentes, ¿se exige la matriz completa de capturas (claro y oscuro, cómodo y compacto, movimiento reducido) o una muestra? (a) Matriz completa en todos; (b) matriz completa solo en los de complejidad alta y los que cambian con la densidad, y una captura base en el resto; (c) otro criterio (indique).

*Por qué se pregunta:* Cambia en un orden de magnitud el volumen de capturas y el esfuerzo de pruebas y catálogo.

**Respuesta:**

a
---

## Q-021 · presupuesto rendimiento punto entrada

El presupuesto de referencia es JS ≤ 60 kB y CSS ≤ 10 kB gzip para la base y 60 fps. (1) ¿Los aprueba como límite por cada punto de entrada, o primero se calibran con una línea base (quién y cuándo)? (2) Si un punto de entrada lo supera, ¿bloquea la integración, requiere su aprobación mediante ADR o solo informa? (3) ¿Qué equipo de gama media se usa como referencia para los 60 fps?

*Por qué se pregunta:* Sin valores aprobados y consecuencia definida, el criterio de rendimiento no es medible.

**Respuesta:**

los apruebo aunque se puede extender hasta 100kb y el css crecer hata 15kb
---

**DIFERIR LO DEMÁS:** *(déjalo vacío si no aplica)*
