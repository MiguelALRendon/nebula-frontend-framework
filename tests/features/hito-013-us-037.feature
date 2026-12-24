# language: es
@ventanas-flotantes
Característica: Administrador de ventanas flotantes

  @borde @cubre:AC-037.1
  Escenario: Arrastrar fuera del contenedor se recorta
    Dado un administrador de 900 por 600 con las ventanas "Uno"
    Cuando se arrastra la barra de "Uno" 5000 puntos a la derecha y 5000 hacia abajo
    Entonces la ventana "Uno" queda en 540 y 360

  @borde @cubre:AC-037.1
  Escenario: Redimensionar bajo el mínimo no baja
    Dado un administrador de 900 por 600 con las ventanas "Uno"
    Cuando se arrastra el asa de "Uno" 5000 puntos hacia dentro
    Entonces la ventana "Uno" mide 240 por 160

  @borde @cubre:AC-037.1 @cubre:AC-037.3
  Escenario: Cerrar la ventana activa pasa el foco a la siguiente
    Dado un administrador de 900 por 600 con las ventanas "Uno,Dos"
    Cuando se cierra la ventana "Dos"
    Entonces el foco queda en la ventana "Uno"

  @borde @cubre:AC-037.1
  Escenario: Mover una ventana sin arrastrar desde el menú de la cabecera
    Dado un administrador de 900 por 600 con las ventanas "Uno"
    Cuando se elige "Mover a la derecha" en el menú de la ventana "Uno"
    Entonces la ventana "Uno" queda en 540 y 0

  @borde @cubre:AC-037.1
  Escenario: Cambiar el tamaño de una ventana sin arrastrar desde el menú de la cabecera
    Dado un administrador de 900 por 600 con las ventanas "Uno"
    Cuando se elige "Tamaño grande" en el menú de la ventana "Uno"
    Entonces la ventana "Uno" mide 720 por 480

  @error @cubre:AC-037.1
  Escenario: Un administrador sin ventanas no pinta nada
    Dado un administrador de 900 por 600 sin ventanas
    Entonces no hay ventanas flotantes

  @borde @cubre:AC-037.2
  Escenario: En un teléfono la ventana que no cabe ocupa la pantalla
    Dado un administrador en un teléfono de 340 por 600 con las ventanas "Uno"
    Entonces la ventana "Uno" se muestra a pantalla completa

  @borde @cubre:AC-037.2
  Escenario: En un contenedor pequeño la ventana es emergente
    Dado un administrador de 400 por 600 con las ventanas "Uno"
    Entonces la ventana "Uno" se muestra como emergente

  @happy @cubre:AC-037.1 @cubre:AC-037.3
  Escenario: Trabajar con tres ventanas a la vez
    Dado un administrador de 900 por 600 con las ventanas "Uno,Dos,Tres"
    Cuando se pulsa sobre la ventana "Uno"
    Entonces la ventana "Uno" está al frente
    Y el administrador avisa del foco en "Uno"
