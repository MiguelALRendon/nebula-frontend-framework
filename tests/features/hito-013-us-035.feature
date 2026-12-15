# language: es
@superposiciones
Característica: Panel lateral, superficie anclada y menú contextual

  @borde @cubre:AC-035.1
  Escenario: Un lado que no existe cae en la derecha
    Dado un panel lateral abierto con el lado "arriba"
    Entonces el panel lateral queda anclado a la clase "side-right"

  @borde @cubre:AC-035.2 @cubre:AC-035.4
  Escenario: Escape con panel y superficie abiertos cierra solo la de arriba
    Dado un panel lateral abierto con el lado "left"
    Y una superficie anclada abierta encima
    Cuando se pulsa Escape sobre las superposiciones
    Entonces la superficie anclada pide cerrarse
    Y el panel lateral sigue sin pedir cierre

  @borde @cubre:AC-035.2
  Escenario: Sin espacio abajo la superficie se voltea
    Dado un ancla pegada al borde inferior de la pantalla
    Cuando se abre la superficie anclada hacia abajo
    Entonces la superficie queda volteada hacia arriba

  @error @cubre:AC-035.3
  Escenario: El clic derecho sobre un campo de texto no abre el menú
    Dado un área con menú contextual que contiene un campo de texto
    Cuando se hace clic derecho sobre el campo de texto
    Entonces no hay ningún menú contextual abierto

  @borde @cubre:AC-035.3 @cubre:AC-035.4
  Escenario: El menú contextual queda por encima del panel lateral
    Dado un panel lateral abierto con un área de menú contextual dentro
    Cuando se hace clic derecho sobre esa área
    Entonces el menú está por encima del panel lateral
    Cuando se pulsa Escape sobre el menú contextual
    Entonces no hay ningún menú contextual abierto
    Y el panel lateral sigue sin pedir cierre

  @happy @cubre:AC-035.1 @cubre:AC-035.2 @cubre:AC-035.3 @cubre:AC-035.4
  Escenario: Consultar el detalle, ampliar un dato y actuar con el menú
    Dado un panel lateral abierto con el lado "right"
    Y una superficie anclada abierta encima
    Cuando se pulsa Escape sobre las superposiciones
    Entonces la superficie anclada pide cerrarse
    Cuando se abre un área de menú contextual y se hace clic derecho en ella
    Entonces el menú contextual muestra la acción "Editar"
