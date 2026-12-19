# language: es
@gantt-us061
Característica: Diagrama de Gantt

  @error @cubre:AC-061.1
  Escenario: Una dependencia a un id inexistente se ignora y se reporta
    Dado un diagrama de Gantt con la tarea "b" que depende de "fantasma"
    Entonces el diagrama reporta el error "unknown-dependency"
    Y la tarea "b" no tiene flechas de dependencia

  @error @cubre:AC-061.1
  Escenario: Un ciclo de dependencias se rompe y se reporta
    Dado un diagrama de Gantt con las tareas "a" y "b" que dependen una de la otra
    Entonces el diagrama reporta el error "dependency-cycle"
    Y las dos tareas siguen dibujadas con una sola dependencia entre ellas

  @error @cubre:AC-061.1
  Escenario: Una tarea cuyo fin es anterior a su inicio se omite
    Dado un diagrama de Gantt con una tarea que termina antes de empezar
    Entonces el diagrama reporta el error "invalid-task"
    Y el diagrama no dibuja esa tarea

  @borde @cubre:AC-061.1
  Escenario: Un nombre con marcado llega escapado y un id con espacio vuelve intacto
    Dado un diagrama de Gantt con la tarea "con espacio" llamada "<img src=x onerror=1>"
    Cuando se mueve la primera barra un día con la flecha derecha
    Entonces la biblioteca recibió el nombre sin caracteres de marcado
    Y el evento de cambio trae el id "con espacio"

  @borde @cubre:AC-061.1
  Escenario: Escape durante un arrastre lo cancela y no emite cambios
    Dado un diagrama de Gantt con 3 tareas
    Cuando se arrastra la primera barra y se pulsa Escape antes de soltar
    Entonces el diagrama no emitió cambios de fechas

  @borde @cubre:AC-061.1
  Escenario: Una dependencia que cerraría un ciclo no se crea
    Dado un diagrama de Gantt con 3 tareas encadenadas
    Cuando se pide que la primera tarea dependa de la última
    Entonces el diagrama reporta el error "dependency-cycle"
    Y el diagrama no emitió ninguna dependencia nueva

  @borde @cubre:AC-061.4
  Escenario: Importar solo el componente no carga frappe-gantt
    Dado el módulo del diagrama de Gantt importado sin montar
    Entonces la biblioteca frappe-gantt no se ha cargado

  @error @cubre:AC-061.4
  Escenario: Si la biblioteca no carga se muestra una alerta
    Dado un diagrama de Gantt cuya biblioteca no carga
    Entonces el diagrama muestra la alerta "No se pudo cargar el diagrama de Gantt"
    Y el diagrama reporta el error "load-failed"

  @borde @cubre:AC-061.5
  Escenario: El texto sale en inglés con la región de Estados Unidos
    Dado un diagrama de Gantt en inglés con región "us"
    Entonces la primera barra se anuncia como "Plan, from Dec 1, 2026 to Dec 4, 2026, 40% complete"

  @borde @cubre:AC-061.5
  Escenario: Se cambia una dependencia y se mueven las fechas sin arrastrar
    Dado un diagrama de Gantt con 3 tareas encadenadas
    Cuando se elige la segunda tarea y se pulsa "Atrasar el fin un día"
    Y se quita su dependencia con el botón de quitar
    Entonces el diagrama emitió el cambio de fechas de la segunda tarea
    Y el diagrama emitió quitar la dependencia de la segunda tarea sobre la primera

  @error @cubre:AC-061.2
  Escenario: Un evento cuyo fin no es posterior a su inicio se omite
    Dado una agenda de recursos con un evento que termina antes de empezar
    Entonces la agenda reporta el error "invalid-event"
    Y la agenda dibuja 1 evento

  @borde @cubre:AC-061.2
  Escenario: Los eventos traslapados de un recurso ocupan carriles distintos
    Dado una agenda de recursos con dos eventos traslapados en la vista "day"
    Entonces los dos eventos ocupan los carriles 0 y 1

  @borde @cubre:AC-061.2
  Escenario: Se cambia entre las vistas día y semana
    Dado una agenda de recursos con eventos en la vista "week"
    Entonces la agenda muestra 7 columnas
    Cuando se elige la vista "Día"
    Entonces la agenda muestra 20 columnas
    Y la agenda emitió el cambio a la vista "day"

  @error @cubre:AC-061.2
  Escenario: Un rango de horas inválido vuelve al horario por defecto
    Dado una agenda de recursos en la vista "day" con inicio a las 18 y fin a las 8
    Entonces la agenda reporta el error "invalid-range"
    Y la agenda muestra 20 columnas

  @borde @cubre:AC-061.2
  Escenario: Un evento que cruza días aparece una vez por día
    Dado una agenda de recursos con un evento del lunes por la tarde al miércoles por la mañana
    Entonces la agenda dibuja 3 eventos

  @borde @cubre:AC-061.5
  Escenario: En Estados Unidos la semana empieza en domingo y el texto sale en inglés
    Dado una agenda de recursos en inglés con región "us"
    Entonces la primera columna de la semana es el 13
    Y la agenda se llama "Resource schedule"

  @borde @cubre:AC-061.3
  Escenario: Un nodo huérfano se pinta como raíz y se reporta
    Dado un organigrama con un nodo cuyo jefe no existe
    Entonces el organigrama reporta el error "orphan-node"
    Y el organigrama tiene 2 nodos de primer nivel

  @error @cubre:AC-061.3
  Escenario: Un ciclo de jefes se omite y se reporta
    Dado un organigrama con dos personas que son jefes una de la otra
    Entonces el organigrama reporta el error "cycle"
    Y el organigrama dibuja 1 nodos

  @borde @cubre:AC-061.3
  Escenario: Un organigrama vacío muestra un texto
    Dado un organigrama sin nodos
    Entonces el organigrama muestra "No hay personas para mostrar"

  @borde @cubre:AC-061.3
  Escenario: Se contrae y se expande un nodo con el teclado
    Dado un organigrama de 3 niveles
    Cuando se pulsa la flecha izquierda en la raíz
    Entonces el organigrama dibuja 1 nodos
    Cuando se pulsa la flecha derecha en la raíz
    Entonces el organigrama dibuja 4 nodos

  @borde @cubre:AC-061.4
  Escenario: Importar solo el organigrama no carga frappe-gantt
    Dado el módulo del organigrama importado sin montar
    Entonces la biblioteca frappe-gantt no se ha cargado
    Y las fuentes del organigrama y de la agenda no mencionan frappe-gantt

  @happy @cubre:AC-061.1 @cubre:AC-061.4 @cubre:AC-061.5
  Escenario: Se mueve una tarea con el teclado y se crea una dependencia con el panel
    Dado un diagrama de Gantt con 3 tareas
    Cuando se mueve la primera barra un día con la flecha derecha
    Y se elige la tercera tarea y se agrega la dependencia de la primera con el panel
    Entonces el evento de cambio trae las fechas desplazadas un día
    Y el diagrama emitió agregar la dependencia de la tercera tarea sobre la primera
    Y la biblioteca se cargó una sola vez
