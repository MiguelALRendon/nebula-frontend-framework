# Documento de Entendimiento — Sistema de diseño Nébula: librería de componentes para un generador de interfaces ERP

> **¿Qué es este documento?** Es donde dejamos por escrito qué entendimos que necesitas y qué vamos a construir, para que lo puedas leer y confirmarnos: *"sí, esto es exactamente lo que necesito"*. No contiene lenguaje técnico.

**ID de iniciativa:** EPIC-2026-001
**Fecha:** 2026-12-02
**Solicitado por:** Gestión de proyecto (usuario de la sesión)
**Preparado por:** bossdream-hyper-contextualizer (asistente de documentación), con base en la entrevista del 2026-12-02
**Clasificación (uso interno del equipo):** Complejo

---

## 1. ¿Cuál es el problema o la necesidad?
Los sistemas que hoy se arman a mano en Vue (la tecnología con la que se construyen las pantallas) llegaron a su tope operativo. Agregar un módulo grande tomaría muchísimo tiempo y los componentes no se reutilizan. Por eso se optó por un generador de interfaces: un sistema, en otro repositorio, que arma las pantallas de un sistema de gestión empresarial (ERP) a partir de metadatos, es decir, de la descripción de cada pantalla. Esta iniciativa es la fase 1: definir los elementos visuales y los componentes reutilizables de Vue que ese generador usará.

La librería actual tiene 26 piezas visuales (22 componentes y 4 gráficas) y ninguna carcasa, tabla ni formulario reutilizables: la barra lateral, las pestañas, la barra superior y la tabla viven solo en la aplicación de demostración. Esas 26 piezas tampoco cumplen los requisitos acordados: tienen los textos fijos en español, solo 3 de los 22 componentes tienen pruebas, y la revisión del código no encontró modo compacto ni cifras de ancho uniforme. Además, según el solicitante, cambiar o agregar un componente es hoy un trabajo caótico (detalle en la sección 7).

Según el solicitante, la causa de fondo es un código legado sin conocimiento compartido ni criterio común de validación; la revisión del código no lo comprobó. Como inferencia, sin estos componentes y requisitos el generador no podría producir interfaces empresariales completas con la identidad de Nébula.

## 2. Contexto
Nébula es el nombre del sistema de diseño y de la librería. También se llama así una aplicación ficticia de demostración (la demo), construida para probar visualmente el sistema de diseño; esa aplicación no es el producto. DESIGN.md es la especificación visual del sistema de diseño y la fuente de verdad del diseño.

El solicitante pidió primero una lista de 100 componentes nuevos, enlistados y con lo que hace cada uno, del mismo nivel de complejidad que los actuales. Después pidió actualizar los 26 componentes existentes para que cumplan los mismos requisitos y aprobó el inventario completo de 138 componentes. Quiere extraer de lo planeado los documentos de entendimiento y de requerimientos para ingerirlos después con el comando /bossdream-project.

El estado actual, declarado por el solicitante, es un monorepo (un solo repositorio con varios paquetes) con los paquetes de tokens (variables de diseño como color, radio y sombra), de componentes y la demo; una constitución del proyecto y 18 ADR aceptados. Un ADR es el registro de una decisión de arquitectura o de diseño, guardado en docs/adr/. La línea base declarada es de ≈13 % de cobertura (porcentaje del código que recorren las pruebas) y ≈17 % de mutación (porcentaje de errores introducidos a propósito que las pruebas detectan); la revisión del código no pudo comprobar esas cifras porque no ejecutó las pruebas.

## 3. Objetivo
Que el generador de interfaces pueda componer pantallas empresariales completas con componentes reutilizables de Nébula, para que agregar un módulo grande deje de costar muchísimo tiempo. Para lograrlo, la librería entrega el inventario aprobado de 138 componentes, nombrados en inglés con el prefijo Nebula. Todos cumplen los mismos requisitos comunes: modo compacto, textos traducibles, cifras alineadas, estados sobre cuatro tonos, pruebas hasta el umbral y documentación.

## 4. ¿Quién usa esto?
- **Gestión de proyecto (usuario de la sesión), a quien este documento llama «el solicitante»:** solicita la iniciativa y decide el alcance. Es la única persona que autoriza enmiendas a DESIGN.md, aprueba el checklist obligatorio y el catálogo de sub-estados, y aprueba cada publicación. No hay un segundo aprobador.
- **El asistente de la sesión:** elabora el checklist obligatorio, el catálogo de sub-estados, las reglas de visibilidad de NebulaPagination y NebulaCounterBadge, y las guías. No aprueba nada.
- **«El desarrollador» (un rol, no una persona):** ejecuta la auditoría de accesibilidad, automática y manual, antes de cada versión.
- **El programador encargado de turno:** hoy decide y hace todo cambio de componentes en el código legado; no tiene un nombre definido.
- **Los desarrolladores del generador de interfaces:** son hoy los usuarios directos de la librería y componen pantallas de ERP con componentes Nebula.
- **Cualquier persona que use la librería una vez publicada:** arma componentes siguiendo las guías y manuales de este repositorio.
- **Los desarrolladores de aplicaciones ERP y los usuarios finales de esas aplicaciones:** usan lo que produce el generador. Es una inferencia del asistente: ninguna fuente los nombra.
- **El pipeline y CI:** sistemas de apoyo que verifican tipos, estilos, pruebas y mutación, y publican en npm tras la aprobación del solicitante.

## 5. Alcance — qué vamos a construir
- El inventario aprobado de 138 componentes en el paquete de componentes (@nebula/ui), todos con prefijo Nebula y nombres en inglés: 26 existentes, 100 de la lista aprobada, 10 de mayor complejidad y 2 de impresión y documento.
- La actualización de los 26 componentes existentes (22 componentes y 4 gráficas: NebulaAreaChart, NebulaBarChart, NebulaDonutChart y NebulaSparkline) a los requisitos comunes y a la definición de terminado completa de la sección 9.
- Los 100 componentes de la lista aprobada, en nueve familias: entrada y selección 22, formularios 6, datos y listas 14, navegación 13, retroalimentación 12, superposiciones 8, gráficas 14, indicadores y proceso 7, y layout 4.
- Diez piezas de esa lista que hoy existen solo en la demo y pasan a ser componentes de la librería: NebulaForm, NebulaTable, NebulaPagination, NebulaTableToolbar, NebulaFilterChips, NebulaQueryBuilder, NebulaSidebar, NebulaTopbar, NebulaTabStrip y NebulaAppContainer.
- NebulaAppContainer, fila 50 del inventario y antes llamado NWorkspace: la carcasa que une la barra lateral, la barra superior y las pestañas, con espacios propios para el título y para el contenedor de módulos, donde se muestran las listas, los dashboards y el resto de la aplicación. Viene preconfigurado para que todo quede conectado con solo juntar componentes de Vue.
- Los 10 componentes de mayor complejidad, que se construyen en paralelo con los demás: NebulaGanttChart (diagrama de Gantt con dependencias y arrastre), NebulaResourceScheduler (agenda de recursos por día o semana), NebulaOrgChart (organigrama jerárquico), NebulaRichTextEditor (editor de texto enriquecido), NebulaFlowEditor (editor visual de flujos), NebulaVirtualTable (tabla para miles de filas), NebulaPivotTable (tabla dinámica), NebulaWidgetBoard (tablero de widgets en modo de edición), NebulaCommandPalette (paleta de comandos de navegación y acciones) y NebulaEditableLineGrid (rejilla de renglones editable para líneas de factura u orden).
- NebulaPrintView, vista de impresión con hoja de estilo propia que llama a imprimir del navegador, y NebulaDocumentViewer, visor de documentos con navegación de páginas. NebulaLightbox queda solo para imágenes.
- Trabajo que acompaña a los componentes sin ser componente: el checklist obligatorio, el catálogo de sub-estados, las guías y manuales públicos, los formatos regionales, la adopción de los nuevos componentes por la demo, los tokens, los textos traducibles, el modo compacto, el catálogo documental y las capturas de regresión visual.
- Los límites de la entrega: la librería es solo el sistema de diseño; el generador vive en otro repositorio. Los dos paquetes son @nebula/tokens y @nebula/ui.

## 6. Fuera de alcance — qué NO vamos a construir
- La escritura de derecha a izquierda (RTL) en la versión 1. Es una decisión del solicitante para esa versión.
- El generador de interfaces, el servidor, la autenticación y la lógica de negocio. La librería es agnóstica del dominio y el generador vive en otro repositorio.
- Efectos de cristal líquido y distorsiones costosas, que la constitución del proyecto excluye por rendimiento y legibilidad.
- Reproducir la identidad visual de otro producto, porque Nébula tiene identidad propia.
- Un quinto tono neutro para estados. El solicitante lo revirtió («lo regresamos a 4»); los estados que no caben en los cuatro tonos se resuelven con sub-estados.
- Los 44 px como tamaño mínimo obligatorio del objetivo táctil. El solicitante los consideró un exceso y aplica el mínimo de WCAG 2.2.
- Lo que se queda en la demo sin convertirse en componente: los adaptadores de datos ficticios, las vistas, los datos de ejemplo y el estado propio de la demo, porque son específicos de ella.

> *Esta sección es tan importante como la anterior. Si algo no está aquí ni en el alcance, se considera no incluido.*

## 7. Proceso actual (si aplica)
Así se trabaja hoy, según lo cuenta el solicitante.

1. Alguien necesita un componente nuevo o un cambio en uno existente.
2. El trabajo recae en un programador, el encargado de turno, sin nombre definido.
3. Como el código es legado y nadie sabe qué hace cada componente al 100 %, a veces el programador crea uno nuevo desde cero, incluso para un campo de texto. En casos exagerados hay hasta 4 campos de texto que seguramente hacen lo mismo.
4. Formalmente, lo que DESIGN.md no cubre se resuelve con un ADR que el solicitante aprueba antes de enmendar DESIGN.md. El ADR es el proceso formal; la práctica habitual descrita es duplicar componentes.
5. La barra lateral, las pestañas, la barra superior y la tabla viven en la demo y no en la librería.
6. Se verifica con revisiones automáticas en el equipo local (tipos, estilos, pruebas y mutación). En la nube solo corren la revisión de tipos y las pruebas unitarias.
7. Se valida visualmente en la vista de catálogo de la demo. No hay catálogo documental, capturas automáticas ni declaración del impacto de cada cambio.
8. Los componentes quedan en @nebula/ui y todavía no se publican en npm.

## 8. Proceso propuesto
Este proceso es una propuesta con decisiones ya confirmadas por el solicitante; no existe todavía. Las reglas que lo gobiernan están en la sección 9.

1. **Detectar la necesidad.** El solicitante o un desarrollador del generador detecta que hace falta un componente nuevo, un ajuste o una corrección. Para ordenar el trabajo, el orden de entrega es libre: varios componentes avanzan en paralelo, se prueban en una sola ronda y no hay plazo.
2. **Aplicar el checklist obligatorio.** El asistente elabora el checklist a partir de DESIGN.md, con métricas generales, y el solicitante lo aprueba. Así no hace falta un ADR por componente. Si el cambio es de diseño y DESIGN.md no lo cubre, sigue el camino del ADR aprobado; por ejemplo, el ADR 0018 acotó la paleta de comandos a navegación y acciones.
3. **Construir el componente.** El equipo de desarrollo lo nombra con el prefijo Nebula y en inglés, y lo construye sin conocer ningún dominio de negocio, con las condiciones de la sección 9.
4. **Separar la persistencia.** Si el componente maneja envío o guardado, solo muestra estados y avisa con eventos. La aplicación que lo usa envía, guarda y persiste los datos.
5. **Probar y documentar.** El equipo prueba el componente hasta el umbral de cobertura y mutación sobre el código nuevo o modificado. Luego lo documenta en Histoire, un catálogo documental con cada estado en claro y oscuro, y registra la matriz completa de capturas automáticas con Playwright.
6. **Auditar accesibilidad.** «El desarrollador» ejecuta la auditoría automática y manual antes de cada versión.
7. **Integrar el cambio.** El equipo abre un pull request, una solicitud de integración revisada, con commit convencional y un Changeset, que es la declaración del impacto del cambio; con los Changesets se genera el registro de cambios. El pipeline, la cadena de revisiones automáticas, debe estar en verde.
8. **Publicar.** Tras la aprobación del solicitante, CI publica @nebula/tokens y @nebula/ui en el registro npm público con licencia MIT, con versionado semántico.
9. **Adoptar.** La demo elimina sus copias locales y usa los nuevos componentes sin alias. Las guías y manuales públicos permiten a cualquier persona armar componentes.
10. **Consumir.** El generador de interfaces actualiza su dependencia y compone pantallas con los componentes. Su consumo real se verifica en otro plan.

Ejemplo: se añade NebulaCombobox. El equipo lo construye con la búsqueda asíncrona activada por defecto; el componente avisa con eventos y la aplicación obtiene los datos. Pasa el checklist, cumple 80 % de cobertura y 60 % de mutación y se aprueban sus capturas. El pull request lleva un Changeset de tipo minor, y tras la aprobación CI publica. El generador lo usa para un campo de cliente sin que la librería sepa qué es un cliente.

Cambia respecto de hoy: el checklist obligatorio sustituye al criterio informal de cada programador; la carcasa y la tabla pasan de la demo a la librería; los nombres llevan prefijo Nebula; hay catálogo, capturas, declaración de impacto y publicación. Permanece igual: DESIGN.md solo se enmienda tras un ADR aprobado por el solicitante.

## 9. Reglas de negocio relevantes
- **Diseño que DESIGN.md no cubre.** Cuando hace falta algo que DESIGN.md no cubre o hay que cambiar el diseño, se escribe un ADR y el solicitante lo aprueba; solo entonces se enmienda DESIGN.md. Sin aprobación no se enmienda, y la implementación nunca modifica DESIGN.md para justificarse: las ambigüedades se anotan en DEMO-NOTES.md. Ejemplo: las enmiendas A1 a A6 (densidad, cifras, estados, iconografía, widgets en modo de edición y paleta de comandos) siguieron este camino. Una necesidad de diseño espera la decisión del solicitante.
- **Checklist obligatorio.** Todo componente debe pasar el checklist obligatorio derivado de DESIGN.md. Un componente que no lo pase no se acepta, y la decisión no se discute caso por caso. Un componente ausente de DESIGN.md puede incluirse si cumple el checklist.
- **Decisiones visuales de tabla y consulta.** Los detalles de paginación, selección múltiple, acciones por fila y encabezados de tabla, y los grupos Y/O anidados del constructor de consultas, están aprobados como decisión visual y quedan sujetos al checklist obligatorio. El asistente propone las reglas de visibilidad de NebulaPagination y NebulaCounterBadge según buenas prácticas de código y accesibilidad, y el solicitante las revisa dentro del checklist.
- **Nombres.** Todo componente lleva el prefijo Nebula en lugar de la N inicial y el resto del nombre en inglés. No hay alias: los nombres actuales de la demo (NavNode, TabStrip y AppTopbar) no se conservan y la demo usa los nombres reales de los componentes Nebula.
- **Cuatro tonos.** Cuando un componente o una aplicación muestra un estado de negocio, ese estado se asigna a un sub-estado y este a uno de los cuatro tonos: éxito, información, advertencia o error. Se distingue por icono y texto además del color, y la librería no añade colores. Un estado de negocio nunca trae un color nuevo; «borrador» es información y «cancelado» es error. Una orden «pagada» puede mapearse a éxito con icono y la palabra Pagada. El catálogo completo de sub-estados lo elabora el asistente y lo aprueba el solicitante.
- **Cifras tabulares.** Cuando se muestran importes, cantidades o porcentajes, se usan números de ancho uniforme (tabulares) y, en tablas, se alinean a la derecha. Una columna de importes mal alineada o con cifras no tabulares es un defecto.
- **Densidad.** Todo componente nuevo o actualizado debe funcionar en densidad cómoda, que es la predeterminada, y en modo compacto. Un componente que no soporte ambos no se da por terminado.
- **Objetivo táctil.** Todo control tiene un objetivo táctil de al menos 24×24 px CSS (WCAG 2.2, criterio 2.5.8, nivel AA), con la excepción por espaciado que la misma pauta prevé. Un objetivo menor no se acepta.
- **Móvil.** El diseño parte de escritorio (desktop first). En móvil, lo que no quepa en ventanas o contenedores pequeños se muestra a pantalla completa o, en contenedores pequeños, en una ventana emergente.
- **Textos traducibles.** Cuando un componente muestra un texto propio de la librería, el texto sale de un diccionario inyectable, con español por defecto e inglés incluido. Ningún texto interno queda fijo en un idioma; los textos del dominio los aporta el generador. Por ejemplo, el «Guardar» de NebulaFormActions se traduce al cambiar el diccionario a inglés.
- **Formatos regionales.** Los tres formatos regionales base son México, Estados Unidos y Canadá, aplicables a todos los componentes que tienen una diferencia por país. México es el valor por defecto. Quien use la librería puede añadir su propio formato mediante un archivo de configuración indicado en una propiedad del componente, o mediante un comando que lo precargue.
- **Accesibilidad.** Un componente o una versión publicada se acepta solo si cumple WCAG 2.2 nivel AA, el nivel AA de las pautas internacionales de accesibilidad web; esa exigencia es obligatoria y no una preferencia. «El desarrollador» la comprueba con auditoría automática y revisión manual antes de cada versión. Si un efecto visual choca con la legibilidad, prevalece la legibilidad. El movimiento se reduce cuando el usuario pide movimiento reducido. Un control de solo icono sin etiqueta accesible no se acepta.
- **Definición de terminado.** Un componente nuevo se considera terminado solo con pruebas, todos sus estados (reposo, hover, presionado, foco, deshabilitado y, si aplica, carga), versión clara y oscura, modo cómodo y compacto, comportamiento móvil, movimiento reducido, textos traducibles, documentación en Histoire con capturas de Playwright y presupuesto de rendimiento respetado. La matriz completa de capturas (claro y oscuro, cómodo y compacto, movimiento reducido) se exige en todos los componentes. NebulaSlider sin versión oscura documentada no está terminado.
- **Cobertura y mutación.** Cuando se escribe o modifica código, debe alcanzar 80 % de cobertura y 60 % de mutación sobre lo nuevo o modificado. Un componente nuevo con 75 % de cobertura no cumple. Mientras la línea base sea baja, el umbral es una meta y no un bloqueo para el código antiguo.
- **Presupuesto de rendimiento.** Cada punto de entrada, es decir, la importación de un componente suelto, debe mantenerse en 60 kB de JavaScript y 10 kB de CSS comprimidos (gzip) como base, ampliables hasta 100 kB y 15 kB, con 60 cuadros por segundo como referencia de fluidez.
- **Dependencias pesadas.** Cuando un componente necesita una biblioteca externa pesada (editor enriquecido, Gantt o editor de flujos), se envuelve, se viste con los tokens, vive dentro de @nebula/ui y se carga de forma diferida. Importar solo NebulaButton nunca arrastra el editor enriquecido.
- **Componentes agnósticos del dominio.** Un componente, incluidos tabla, formulario y carcasa, pertenece a este repositorio, no conoce modelos de negocio ni metadatos, y se controla solo con props (datos de entrada), slots (espacios de contenido) y servicios. Una necesidad específica de un dominio no entra en la librería: se resuelve en el generador. Por ejemplo, NebulaTable recibe columnas y filas por props y no sabe qué es una factura.
- **Persistencia en la aplicación.** La aplicación que usa los componentes envía, guarda y persiste los datos. NebulaFileUpload, NebulaCombobox, NebulaColumnChooser, NebulaAutosaveIndicator y NebulaCommentThread solo muestran estados y avisan con eventos; sus funciones vienen activadas por defecto y se pueden desactivar. NebulaForm sanea datos básicos por defecto. Un componente nunca envía ni guarda por sí mismo.
- **Gráficas.** Las gráficas son totalmente personalizables: aceptan más de cinco colores y más puntos, cada uno con su propio color.
- **Iconografía.** Lucide es el registro base de iconos. AnimateIcons se integra de forma opcional mediante registerIcons() donde aporte animación, y sin él los iconos siguen funcionando.
- **Los 26 componentes existentes.** Cada una de las 26 exportaciones existentes debe cumplir los requisitos comunes y la definición de terminado completa, aunque ya exista y no maneje cifras o estados. Mientras no los cumpla, tiene trabajo por hacer. Una gráfica existente que muestra cifras sin números tabulares debe corregirse.
- **Versionado semántico.** Cuando un cambio altera props, eventos, slots, servicios, directivas o nombres de tokens CSS, es un cambio mayor (major). Un ajuste solo de valores de tokens puede ir en un cambio menor (minor). Renombrar un componente o un token obliga a un major y a avisar al generador; la migración al prefijo Nebula es un cambio de nombres de la API pública.
- **Entrega y publicación.** Cada cambio usa commits convencionales y un Changeset que declara su impacto, y entra a main por pull request con el pipeline en verde, porque main está protegida. La publicación en npm ocurre desde CI solo tras la aprobación del solicitante. Sin Changeset, sin pipeline en verde o sin aprobación no hay publicación.
- **Nombre de publicación.** Si el scope @nebula está ocupado en npm, se elige otro nombre mediante un ADR antes de la primera publicación. Si está libre, el solicitante lo reserva.
- **Escritura de derecha a izquierda.** Una petición que exige escritura de derecha a izquierda se rechaza en la versión 1 y no se construye. La impresión y el documento no entran en esa exclusión: tienen cada uno su propio componente.

## 10. Dependencias y supuestos
- **Dependencias:**
  - El solicitante debe verificar y reservar el scope @nebula en npm antes de la primera publicación. Sin ese scope no se puede publicar con ese nombre y cambiarían los nombres de los paquetes y de las importaciones del generador.
  - El solicitante debe aprobar el checklist obligatorio y el catálogo de sub-estados. Mientras no los apruebe, no se puede comprobar si un componente cumple el checklist ni si un estado tiene sub-estado asignado.
  - El solicitante debe aprobar cada publicación; sin su aprobación, CI no publica.
  - El generador de interfaces, en otro repositorio, debe actualizar su dependencia para consumir los componentes. Su consumo real se verifica en otro plan.
  - Cada aplicación que use los componentes debe encargarse de enviar, guardar y persistir sus datos.
- **Supuestos:**
  - Los desarrolladores de aplicaciones ERP y los usuarios finales de esas aplicaciones son usuarios indirectos del generador. Ninguna fuente los nombra; es una inferencia del asistente.
  - La línea base de ≈13 % de cobertura y ≈17 % de mutación es una declaración del solicitante. La revisión del código no ejecutó las pruebas y no pudo comprobarla.
  - Las revisiones automáticas del pipeline que no figuran como desactivadas se suponen activas; la revisión del código partió de esa suposición.

## 11. Restricciones conocidas
- No hay plazo ni límite de esfuerzo: el solicitante indicó que el tiempo es infinito.
- Los navegadores soportados son las últimas dos versiones de Chrome, Edge, Firefox y Safari.
- Los paquetes llevan licencia MIT y se publican en el registro npm público.

## 12. Riesgos conocidos
- **Scope @nebula ocupado.** Si el nombre @nebula ya lo usa otra persona en npm, habría que elegir otro nombre por ADR antes de publicar. Cambiarían los nombres de los paquetes y las importaciones del generador. El solicitante debe verificar y reservar el scope.
- **Verificación en la nube incompleta.** La revisión técnica señala que la nube solo verifica tipos y pruebas unitarias, y no la mutación ni las pruebas de comportamiento, cuya carpeta de escenarios está vacía. Se podría creer validado lo que no lo está.
- **Base poco probada.** La revisión técnica señala que solo 3 de 22 componentes y 3 servicios tienen pruebas. Los 26 existentes deben llegar a 80 % y 60 % para cerrar la iniciativa, y los componentes nuevos se apoyan en una base poco protegida: un cambio puede romper algo sin aviso.
- **Idioma fijo en el código.** La revisión técnica señala que el idioma está fijo en los componentes actuales. Si no existe antes el diccionario de textos, los componentes nuevos heredarían el problema y cambiar de idioma o de formato de fecha exigiría tocar cada uno.
- **Carcasa y tabla acopladas a la demo.** La revisión técnica señala que la barra lateral, las pestañas, la barra superior y la tabla dependen de datos y estados de la demo. Convertirlas en NebulaSidebar, NebulaTabStrip, NebulaTopbar, NebulaAppContainer y NebulaTable exige rediseñar cómo reciben sus datos, no solo moverlas de carpeta, y la demo debe pasar a usarlas sin alias.
- **Sin catálogo ni versiones controladas.** La revisión técnica señala que hoy no hay catálogo, versionado ni capturas, y por eso no existe forma automática de detectar cambios visuales ni de publicar versiones controladas. Aun así, la matriz completa de capturas se exige en todos los componentes.
- **Requisitos nuevos que afectan lo existente.** La revisión técnica señala que el modo compacto y las cifras alineadas aún no existen y afectan a los 26 componentes existentes, no solo a los nuevos.
- **Volumen de trabajo.** Son 138 componentes, diez de ellos de alta complejidad con bibliotecas pesadas, sin plazo ni capacidad del equipo declarados. Como inferencia, existe el riesgo de no llegar con calidad al umbral de pruebas y al presupuesto de rendimiento. El solicitante aceptó que no hay plazo y que los diez componentes de mayor complejidad pueden ir al final de la lista de trabajo.
- **Criterios que dependen de documentos por aprobar.** El checklist obligatorio y el catálogo de sub-estados todavía no existen. Mientras el solicitante no los apruebe, «cumplir el checklist» y «asignar sub-estados» no se pueden comprobar.
- **Documentos de diseño que contradicen a la iniciativa.** El ADR 0006, la enmienda A3 de DESIGN.md y la constitución siguen diciendo cinco tonos, y los ADR y la constitución fijan 44 px. Mientras esos documentos no se corrijan, contradicen a esta iniciativa y pueden llevar a aplicar reglas ya revertidas.
- **Funciones sin efecto real.** Si una aplicación que usa los componentes no guarda ni envía, las funciones por defecto de NebulaFileUpload, NebulaCombobox, NebulaColumnChooser, NebulaAutosaveIndicator y NebulaCommentThread solo mostrarán estados sin efecto real.
- **Umbral que no bloquea el código antiguo.** Mientras la línea base sea baja, el umbral no bloquea el código antiguo, aunque la iniciativa exige que los 26 existentes lleguen a 80 % y 60 %.

## 13. Criterios de éxito
La iniciativa se da por terminada cuando se cumplen las cuatro condiciones siguientes, con el mismo peso:
- Se entregan los 138 componentes del inventario aprobado, cada uno terminado según la definición de terminado de la sección 9.
- Los 26 componentes existentes cumplen los requisitos comunes y alcanzan 80 % de cobertura y 60 % de mutación.
- El resultado registrado de la auditoría WCAG 2.2 AA, automática y manual, ejecutada por «El desarrollador», está pasado.
- El presupuesto de rendimiento de la sección 9 se cumple en cada punto de entrada.

Además, CI publica en npm una primera versión con los componentes entregados, tras la aprobación del solicitante. El primer consumo real por el generador no forma parte de este cierre y se verifica en otro plan.

---

## 14. Aprobación

> Selecciona el mecanismo que aplique para esta área:

**Opción A — Aprobación formal**
☐ Confirmo que este documento refleja correctamente lo que necesito.

Nombre: _______________  Fecha: _______________  Firma/checkbox: _______________

**Opción B — Confirmación ligera**
Confirmado por: [nombre] el [fecha], vía [correo / chat / llamada] — referencia: [enlace o descripción breve de dónde queda constancia].

---

## 15. Historial de cambios
*(se llena solo si algo cambia después de la aprobación inicial)*

| Fecha | Qué cambió | Solicitado por | Impacto (tiempo/alcance) | ¿Requirió nueva aprobación? |
|---|---|---|---|---|
| | | | | |
