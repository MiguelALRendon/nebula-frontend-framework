# language: es
@consultas
Característica: Constructor de consultas

  @borde @cubre:AC-018.1
  Escenario: La profundidad máxima impide otro grupo
    Dado un constructor de consultas con cuatro niveles de grupos
    Entonces el grupo de consulta "1.1.1.1" no permite agregar grupos

  @borde @cubre:AC-018.1
  Escenario: El grupo raíz sin condiciones no se puede quitar
    Dado un constructor de consultas vacío
    Entonces el constructor de consultas no ofrece quitar grupos

  @borde @cubre:AC-018.1
  Escenario: Cambiar de campo descarta el valor anterior
    Dado un constructor de consultas con el monto 500
    Cuando se cambia el campo de la condición de consulta a "state"
    Entonces la condición de consulta queda como "state eq" sin valor

  @borde @cubre:AC-018.2
  Esquema del escenario: El panel depende de la pantalla y del contenedor
    Dado un constructor de consultas en una pantalla de <pantalla> px y un contenedor de <contenedor> px
    Entonces el constructor de consultas se presenta como "<forma>"

    Ejemplos:
      | pantalla | contenedor | forma    |
      | 720      | 700        | completa |
      | 721      | 479        | ventana  |
      | 721      | 480        | en línea |

  @borde @cubre:AC-018.2
  Escenario: Cancelar el panel descarta el borrador
    Dado un constructor de consultas en una pantalla de 1024 px y un contenedor de 400 px
    Cuando se agrega una condición en el panel de consulta y se cancela
    Entonces el constructor de consultas no avisa cambios

  @borde @cubre:AC-018.3
  Escenario: El resumen usa el formato de la región
    Dado un constructor de consultas alemán con el monto 1234.5 en un contenedor de 400 px
    Entonces el resumen de la consulta dice "Monto es igual a 1.234,5"

  @happy @cubre:AC-018.1
  Escenario: Armar grupos anidados con Y y O
    Dado un constructor de consultas vacío
    Cuando se agrega una condición y un grupo "O" con dos condiciones
    Entonces la consulta resultante es "and(client,or(client,client))"
