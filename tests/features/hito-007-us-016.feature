# language: es
@paginacion
Característica: Paginación y barra de herramientas de tabla

  @borde @cubre:AC-016.2
  Esquema del escenario: La paginación se oculta con menos de 5 filas
    Dado una paginación de <total> filas
    Entonces la paginación muestra "<contador>" y sus controles están "<estado>"

    Ejemplos:
      | total | contador | estado   |
      | 0     | 0 de 0   | ocultos  |
      | 4     | 4 de 4   | ocultos  |
      | 5     | 1–5 de 5 | visibles |
      | 6     | 1–5 de 6 | visibles |

  @borde @cubre:AC-016.1
  Escenario: Saltar más allá de la última página se acota
    Dado una paginación de 30 filas con salto directo
    Cuando se salta a la página "99"
    Entonces la paginación pide la página 4

  @borde @cubre:AC-016.1
  Escenario: Cambiar el tamaño de página vuelve al inicio
    Dado una paginación de 30 filas en la página 3
    Cuando se eligen 12 filas por página
    Entonces la paginación pide la página 1
    Y la paginación pide 12 filas por página

  @borde @cubre:AC-016.3
  Escenario: Sin selección no hay acciones masivas
    Dado una barra de pedidos con 0 seleccionados
    Entonces la barra de pedidos no ofrece acciones masivas

  @borde @cubre:AC-016.4
  Escenario: El total usa el formato regional
    Dado una paginación de 12345 filas en la región alemana
    Entonces la paginación cuenta "1–5 de 12.345"

  @happy @cubre:AC-016.3
  Escenario: Buscar, filtrar y actuar sobre la selección
    Dado una barra de pedidos con 2 seleccionados
    Cuando se busca "norte" en la barra de pedidos
    Y se activa el filtro rápido "Vencidos"
    Y se elige la densidad compacta en la barra de pedidos
    Y se pulsa la acción masiva "Exportar"
    Entonces la barra de pedidos avisa la búsqueda, el filtro, la densidad y la acción
