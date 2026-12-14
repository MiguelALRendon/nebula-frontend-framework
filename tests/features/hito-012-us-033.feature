# language: es
@carga
Característica: Esqueletos prearmados y progreso circular

  @borde @cubre:AC-033.2
  Esquema del escenario: El anillo recorta el valor a su rango
    Dado un anillo de progreso con el valor <valor>
    Entonces el anillo declara el avance <avance>

    Ejemplos:
      | valor | avance |
      | 0     | 0      |
      | 100   | 100    |
      | 150   | 100    |
      | -5    | 0      |

  @error @cubre:AC-033.2
  Escenario: Un valor que no es número cae en cero
    Dado un anillo de progreso con el valor NaN
    Entonces el anillo declara el avance 0

  @borde @cubre:AC-033.1
  Escenario: Cero filas dejan una fila mínima
    Dado un esqueleto de tipo "table" con 0 filas
    Entonces el esqueleto de tabla tiene 1 filas

  @error @cubre:AC-033.1
  Escenario: Un diseño desconocido cae a lista
    Dado un esqueleto de tipo "grafica" con 2 filas
    Entonces el esqueleto usa el diseño "list"

  @happy @cubre:AC-033.1
  Escenario: Esqueleto de tabla
    Dado un esqueleto de tipo "table" con 3 filas
    Entonces el esqueleto de tabla tiene 3 filas
    Y el esqueleto anuncia "Cargando"
