# language: es
@contenedor
Característica: Contenedor de la aplicación

  @borde @cubre:AC-027.1
  Escenario: Sin navegación ni pestañas el contenedor queda vacío y completo
    Dado un contenedor de aplicación sin navegación
    Entonces el contenedor tiene barra lateral, barra superior y pestañas
    Y el contenedor muestra las pestañas ""

  @borde @cubre:AC-027.2
  Escenario: Los espacios propios reciben título y módulos
    Dado un contenedor de aplicación con título y módulo propios
    Entonces el contenedor muestra "Mi título" en la barra superior
    Y el contenedor muestra "Módulo" en el área de contenido

  @borde @cubre:AC-027.3
  Escenario: Elegir dos veces el mismo ítem no duplica la pestaña
    Dado un contenedor de aplicación en escritorio
    Cuando se elige el ítem "Proyectos" del contenedor
    Y se elige el ítem "Proyectos" del contenedor
    Entonces el contenedor muestra las pestañas "Proyectos"

  @borde @cubre:AC-027.3
  Escenario: Cerrar la pestaña activa vuelve a la anterior
    Dado un contenedor de aplicación en escritorio
    Cuando se elige el ítem "Inicio" del contenedor
    Y se elige el ítem "Proyectos" del contenedor
    Y se cierra la pestaña "proyectos" del contenedor
    Entonces el contenedor muestra las pestañas "Inicio"
    Y el título del contenedor es "Inicio"

  @borde @cubre:AC-027.4
  Escenario: Cruzar el punto de corte con el panel abierto lo cierra
    Dado un contenedor de aplicación en escritorio
    Cuando la ventana pasa a 500 píxeles
    Y se abre el menú de navegación del contenedor
    Y la ventana pasa a 1280 píxeles
    Entonces el contenedor no muestra el panel de navegación

  @borde @cubre:AC-027.5
  Escenario: El panel móvil se anuncia como diálogo modal
    Dado un contenedor de aplicación en escritorio
    Cuando la ventana pasa a 500 píxeles
    Y se abre el menú de navegación del contenedor
    Entonces el contenedor muestra un diálogo modal "Navegación principal"

  @happy @cubre:AC-027.3
  Escenario: Las tres piezas quedan conectadas sin configuración
    Dado un contenedor de aplicación en escritorio
    Cuando se elige el ítem "Proyectos" del contenedor
    Entonces el contenedor muestra las pestañas "Proyectos"
    Y el título del contenedor es "Proyectos"
    Y el ítem "Proyectos" queda marcado en la barra lateral
