# language: es
@tabla
Característica: Tabla genérica

  @borde @cubre:AC-015.1
  Escenario: Ordenar con valores iguales conserva el orden de entrada
    Dado una tabla de pedidos con importes repetidos
    Cuando se ordena la tabla de pedidos por "Importe" dos veces
    Entonces la tabla de pedidos muestra los folios "A,B,C"

  @borde @cubre:AC-015.1
  Escenario: Seleccionar todo sin filas no es posible
    Dado una tabla de pedidos sin filas
    Entonces la casilla de selección total de pedidos está deshabilitada
    Y la tabla de pedidos muestra "Sin resultados"

  @borde @cubre:AC-015.1
  Escenario: Accionar dos veces el expansor cierra la fila
    Dado una tabla de pedidos expandible
    Cuando se acciona dos veces el expansor de la primera fila de pedidos
    Entonces la tabla de pedidos no tiene filas expandidas

  @borde @cubre:AC-015.1
  Escenario: La tabla no calcula totales por su cuenta
    Dado una tabla de pedidos con un total aportado de 999
    Entonces el pie de la tabla de pedidos muestra "999"

  @borde @cubre:AC-015.2
  Esquema del escenario: A 720 px o menos se presentan tarjetas
    Dado una pantalla de pedidos de <ancho> px
    Cuando se muestra la tabla de pedidos
    Entonces los pedidos se presentan como "<vista>"

    Ejemplos:
      | ancho | vista    |
      | 720   | tarjetas |
      | 721   | tabla    |

  @borde @cubre:AC-015.3
  Escenario: Las cifras usan el formato regional y se alinean a la derecha
    Dado una tabla de pedidos en la región alemana
    Entonces el importe del pedido se muestra como "1.234,5" con cifras tabulares

  @happy @cubre:AC-015.1
  Escenario: Ordenar y seleccionar un pedido
    Dado una tabla de pedidos con importes distintos
    Cuando se ordena la tabla de pedidos por "Importe" una vez
    Y se marca el primer pedido
    Entonces la tabla de pedidos muestra los folios "B,C,A"
    Y la tabla de pedidos informa la selección "B"
