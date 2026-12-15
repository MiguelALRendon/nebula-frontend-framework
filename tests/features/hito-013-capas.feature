# language: es
@capas
Característica: Servicio de capas de las superposiciones

  @borde @cubre:HAB-2
  Escenario: Escape con dos capas abiertas cierra solo la superior
    Dado una capa "panel" abierta
    Y una capa "menu" abierta
    Cuando la persona pulsa Escape
    Entonces está abierta la capa "panel"
    Y está cerrada la capa "menu"

  @borde @cubre:HAB-1
  Escenario: Una capa abierta después queda por encima
    Dado una capa "panel" abierta
    Y una capa "dialogo" abierta
    Entonces la capa "dialogo" está por encima de la capa "panel"

  @borde @cubre:HAB-1
  Escenario: Cerrar la capa de en medio no rompe el orden
    Dado una capa "panel" abierta
    Y una capa "dialogo" abierta
    Y una capa "menu" abierta
    Cuando se cierra la capa "dialogo"
    Entonces la capa "menu" está por encima de la capa "panel"
    Cuando la persona pulsa Escape
    Entonces está cerrada la capa "menu"
    Y está abierta la capa "panel"

  @error @cubre:HAB-2
  Escenario: Escape sin capas no falla
    Cuando la persona pulsa Escape
    Entonces el Escape queda sin consumir

  @error @cubre:HAB-2
  Escenario: Un Escape consumido por un control interno no cierra la capa
    Dado una capa "panel" abierta
    Cuando un control interno consume el Escape
    Entonces está abierta la capa "panel"

  @happy @cubre:HAB-1 @cubre:HAB-2
  Escenario: Abrir y cerrar una capa devuelve el foco a quien la abrió
    Dado el foco en el botón que abre
    Y una capa "panel" abierta
    Cuando la persona pulsa Escape
    Entonces está cerrada la capa "panel"
    Y el foco vuelve al botón que abre
