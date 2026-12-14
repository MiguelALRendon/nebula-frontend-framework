# language: es
@indicadores
Característica: Indicadores de estado, contador, etiqueta y chip

  @borde @cubre:AC-032.2
  Esquema del escenario: El contador topa en 99
    Dado un contador con el valor <valor>
    Entonces la burbuja del contador muestra "<texto>"

    Ejemplos:
      | valor | texto |
      | 99    | 99    |
      | 100   | 99+   |

  @borde @cubre:AC-032.3
  Escenario: Con cero no hay burbuja pero sí texto accesible
    Dado un contador con el valor 0
    Entonces el contador no tiene burbuja y se lee "0 notificaciones"

  @borde @cubre:AC-032.3
  Escenario: La aplicación pide pintar el cero
    Dado un contador en cero que se pinta siempre
    Entonces la burbuja del contador muestra "0"

  @error @cubre:AC-032.3
  Esquema del escenario: Un valor imposible no se muestra
    Dado un contador con el valor <valor>
    Entonces el contador no tiene burbuja ni texto

    Ejemplos:
      | valor |
      | -1    |
      | 1.5   |
      | NaN   |

  @error @cubre:AC-032.5
  Escenario: Un sub-estado desconocido cae a información
    Dado una etiqueta con el sub-estado "inventado"
    Entonces la etiqueta usa el tono "info" con icono y el texto "inventado"

  @borde @cubre:AC-032.4
  Escenario: Quitar un chip no cambia su selección
    Dado un chip seleccionable y removible
    Cuando la persona pulsa quitar el chip
    Entonces el chip pide que lo quiten sin cambiar la selección

  @happy @cubre:AC-032.5
  Escenario: Etiqueta con sub-estado cancelado
    Dado una etiqueta con el sub-estado "cancelado"
    Entonces la etiqueta usa el tono "error" con icono y el texto "Cancelado"
