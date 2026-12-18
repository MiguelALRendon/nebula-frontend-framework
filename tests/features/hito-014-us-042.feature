# language: es
@graficas-leyenda
Característica: Leyenda interactiva de gráficas

  @borde @cubre:AC-042.1
  Escenario: Una leyenda sin items no dibuja botones
    Dado una leyenda sin items
    Entonces la leyenda tiene 0 botones

  @borde @cubre:AC-042.1
  Escenario: Los ids duplicados se reducen al primero
    Dado una leyenda con los items "a,b,a" activos "a,b"
    Entonces la leyenda tiene 2 botones

  @borde @cubre:AC-042.1
  Escenario: Un id activo desconocido se ignora
    Dado una leyenda con los items "a,b" activos "a,zzz"
    Entonces la leyenda tiene 1 botones activos

  @borde @cubre:AC-042.1
  Escenario: Desactivar el último item activo deja la lista vacía
    Dado una leyenda con los items "a,b" activos "a"
    Cuando se hace clic en el item "a" de la leyenda
    Entonces la leyenda emite la lista ""

  @borde @cubre:AC-042.1
  Escenario: Con un mínimo de uno no se puede desactivar el último item
    Dado una leyenda con los items "a,b" activos "a" y mínimo 1
    Cuando se hace clic en el item "a" de la leyenda
    Entonces la leyenda no emite nada

  @borde @cubre:AC-042.1
  Escenario: Las flechas mueven el foco entre items
    Dado una leyenda con los items "a,b,c" activos "a,b,c"
    Cuando se pulsa la flecha derecha sobre el item "a" de la leyenda
    Entonces el foco queda en el item "b" de la leyenda

  @happy @cubre:AC-042.1 @cubre:AC-042.2
  Escenario: Activar un item inactivo lo suma a la lista
    Dado una leyenda con los items "a,b,c" activos "a"
    Cuando se hace clic en el item "c" de la leyenda
    Entonces la leyenda emite la lista "a,c"
