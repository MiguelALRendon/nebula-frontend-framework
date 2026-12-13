# language: es
@multiples
Característica: Selección múltiple y etiquetas libres

  @borde @cubre:AC-008.2
  Escenario: Pegar 200 etiquetas las agrega en un solo cambio
    Dado un campo de etiquetas vacío
    Cuando se pegan 200 etiquetas separadas por coma
    Entonces el campo de etiquetas emitió 1 cambio con 200 etiquetas

  @error @cubre:AC-008.2
  Escenario: Una etiqueta duplicada se rechaza con su motivo
    Dado un campo de etiquetas con "uno"
    Cuando se escribe "uno" en el campo de etiquetas y se pulsa Enter
    Entonces el campo de etiquetas rechazó "uno" por "duplicate"
    Y el campo de etiquetas muestra el aviso "La etiqueta ya existe."

  @error @cubre:AC-008.2
  Escenario: Una etiqueta que solo cambia en mayúsculas es duplicada y se conserva la primera
    Dado un campo de etiquetas con "Hola"
    Cuando se escribe "hola" en el campo de etiquetas y se pulsa Enter
    Entonces el campo de etiquetas rechazó "hola" por "duplicate"
    Y el campo de etiquetas no cambió

  @borde @cubre:AC-008.2
  Escenario: Una etiqueta que solo cambia en acentos no es duplicada
    Dado un campo de etiquetas con "Jose"
    Cuando se escribe "José" en el campo de etiquetas y se pulsa Enter
    Entonces el campo de etiquetas tiene "Jose,José"
    Y el campo de etiquetas no rechazó nada

  @borde @cubre:AC-008.2
  Escenario: Un separador al final no crea una etiqueta vacía
    Dado un campo de etiquetas vacío
    Cuando se pega "x, y," en el campo de etiquetas
    Entonces el campo de etiquetas tiene "x,y"
    Y el campo de etiquetas no rechazó nada

  @borde @cubre:AC-008.2
  Escenario: Pegar con duplicados agrega las válidas y rechaza la repetida
    Dado un campo de etiquetas vacío
    Cuando se pega "a, b;\nc,,a" en el campo de etiquetas
    Entonces el campo de etiquetas tiene "a,b,c"
    Y el campo de etiquetas rechazó "a" por "duplicate"

  @borde @cubre:AC-008.2
  Escenario: Con el máximo alcanzado no se agrega otra etiqueta
    Dado un campo de etiquetas con "a,b" y máximo 2
    Cuando se escribe "c" en el campo de etiquetas y se pulsa Enter
    Entonces el campo de etiquetas rechazó "c" por "max"

  @borde @cubre:AC-008.2
  Escenario: Enter con el texto vacío no hace nada
    Dado un campo de etiquetas vacío
    Cuando se escribe "   " en el campo de etiquetas y se pulsa Enter
    Entonces el campo de etiquetas no cambió
    Y el campo de etiquetas no rechazó nada

  @borde @cubre:AC-008.1
  Escenario: Con el máximo de la selección múltiple las demás opciones quedan bloqueadas
    Dado una selección múltiple con "alv,mar" y máximo 2
    Cuando se abre la selección múltiple
    Y se elige "Mateo" en la selección múltiple
    Entonces la selección múltiple no cambió
    Y la opción "Mateo" está bloqueada

  @borde @cubre:AC-008.1
  Escenario: La búsqueda interna ignora mayúsculas y acentos
    Dado una selección múltiple vacía
    Cuando se busca "ALVARO" en la selección múltiple
    Entonces la selección múltiple lista solo "Álvaro"

  @borde @cubre:AC-008.1
  Escenario: Una búsqueda sin coincidencias avisa sin resultados
    Dado una selección múltiple vacía
    Cuando se busca "zzz" en la selección múltiple
    Entonces la selección múltiple dice "Sin resultados"

  @borde @cubre:AC-008.1
  Escenario: Backspace con el cursor al inicio quita la última etiqueta
    Dado una selección múltiple con "alv,mar" y máximo 5
    Cuando se pulsa Backspace en la selección múltiple
    Entonces la selección múltiple emitió "alv"

  @borde @cubre:AC-008.3
  Escenario: Los estilos de ambos componentes usan solo tokens y sus registros están completos
    Dado los componentes "NebulaMultiSelect,NebulaTagInput"
    Entonces la revisión de estilos no reporta hallazgos en ninguno
    Dado los registros de validación de "NebulaMultiSelect,NebulaTagInput"
    Entonces ningún registro tiene criterios sin resolver

  @happy @cubre:AC-008.1 @cubre:AC-008.2
  Escenario: Elegir varias personas y capturar etiquetas
    Dado una selección múltiple vacía
    Cuando se busca "ma" en la selección múltiple
    Y se elige "María" en la selección múltiple
    Y se elige "Mateo" en la selección múltiple
    Entonces la selección múltiple muestra las etiquetas "María,Mateo"
    Dado un campo de etiquetas vacío
    Cuando se escribe "uno" en el campo de etiquetas y se pulsa Enter
    Y se pega "dos, tres" en el campo de etiquetas
    Entonces el campo de etiquetas tiene "uno,dos,tres"
