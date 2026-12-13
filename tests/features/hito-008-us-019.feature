# language: es
@listas
Característica: Listas y lista de descripción

  @borde @cubre:AC-019.1
  Escenario: Una fila deshabilitada no se selecciona
    Dado una lista de clientes seleccionable con la fila "c" deshabilitada
    Cuando se hace clic en la fila de cliente "c"
    Entonces la lista de clientes no avisa selección

  @borde @cubre:AC-019.1
  Escenario: Un sub-estado desconocido no pinta estado
    Dado una lista de clientes con el sub-estado "inventado"
    Entonces la lista de clientes muestra 1 filas y ningún estado

  @borde @cubre:AC-019.1
  Escenario: Una lista sin elementos avisa que está vacía
    Dado una lista de clientes sin elementos
    Entonces la lista de clientes dice "Sin elementos"

  @borde @cubre:AC-019.2
  Escenario: La fila muestra todas sus partes
    Dado una fila de pedido con avatar, subtítulo, meta 12 y una acción
    Entonces la fila de pedido muestra avatar, subtítulo, meta tabular y acción

  @borde @cubre:AC-019.3
  Esquema del escenario: Las columnas dependen de la pantalla
    Dado una lista de descripción de <pedidas> columnas en una pantalla de <pantalla> px
    Entonces la lista de descripción usa <usadas> columnas

    Ejemplos:
      | pedidas | pantalla | usadas |
      | 3       | 1280     | 3      |
      | 2       | 1280     | 2      |
      | 3       | 360      | 1      |

  @happy @cubre:AC-019.1
  Escenario: Seleccionar varias filas
    Dado una lista de clientes seleccionable con la fila "c" deshabilitada
    Cuando se hace clic en la fila de cliente "a"
    Y se hace clic en la fila de cliente "b"
    Entonces la selección de clientes es "a,b"
