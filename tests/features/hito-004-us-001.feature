# language: es
@seleccion
Característica: Elección única y grupos de casillas

  @error @cubre:AC-001.1
  Escenario: Una opción deshabilitada no se elige
    Dado un grupo de radios con las opciones "a,b,c" donde "b" está deshabilitada
    Cuando se pulsa la opción "b" del grupo de radios
    Entonces el grupo de radios no emite ninguna elección

  @borde @cubre:AC-001.1
  Escenario: Las flechas saltan la opción deshabilitada
    Dado un grupo de radios con las opciones "a,b,c" donde "b" está deshabilitada
    Y la opción "a" elegida en el grupo de radios
    Cuando se pulsa la flecha abajo sobre la opción "a" del grupo de radios
    Entonces la opción elegida del grupo de radios es "c"

  @borde @cubre:AC-001.1
  Escenario: Un valor que no existe en las opciones no deja ninguna hundida
    Dado un grupo de radios con las opciones "a,b,c" donde "ninguna" está deshabilitada
    Y la opción "zzz" elegida en el grupo de radios
    Entonces hay 0 opciones hundidas en el grupo de radios

  @borde @cubre:AC-001.2
  Escenario: Con todas las opciones deshabilitadas la casilla general no se puede marcar
    Dado un grupo de casillas con las opciones "a,b" ambas deshabilitadas
    Cuando se pulsa la casilla general
    Entonces el grupo de casillas no emite ningún cambio

  @borde @cubre:AC-001.2
  Escenario: Seleccionar todos no marca las opciones deshabilitadas
    Dado un grupo de casillas con las opciones "a,b,c" donde "b" está deshabilitada
    Cuando se pulsa la casilla general
    Entonces el grupo de casillas emite "a,c"

  @borde @cubre:AC-001.2
  Escenario: Con una sola opción marcada la casilla general queda indeterminada
    Dado un grupo de casillas con las opciones "a,b,c" donde "ninguna" está deshabilitada
    Y las opciones marcadas "a"
    Entonces la casilla general del grupo está indeterminada

  @borde @cubre:AC-001.3
  Escenario: Los textos del grupo salen del diccionario en inglés
    Dado un grupo de casillas en inglés con las opciones "a,b,c" y la marcada "a"
    Entonces el grupo de casillas muestra "Select all" y "1 of 3 selected"

  @borde @cubre:AC-001.3
  Escenario: Un color quemado en el estilo de un componente se detecta
    Dado el estilo del componente "NebulaRadio" con la declaración añadida "color: #ff0000"
    Entonces la revisión de estilos reporta 1 hallazgo

  @borde @cubre:AC-001.3
  Escenario: Los estilos de los tres componentes usan solo variables de tokens
    Dado los componentes "NebulaRadio,NebulaRadioGroup,NebulaCheckboxGroup"
    Entonces la revisión de estilos no reporta hallazgos en ninguno

  @borde @cubre:AC-001.3
  Escenario: Un registro con un criterio sin resolver se rechaza
    Dado un registro de validación con el criterio "CL-07" sin resultado
    Entonces el registro tiene el problema "CL-07"

  @borde @cubre:AC-001.3
  Escenario: Los registros de validación de los tres componentes están completos
    Dado los registros de validación de "NebulaRadio,NebulaRadioGroup,NebulaCheckboxGroup"
    Entonces ningún registro tiene criterios sin resolver

  @happy @cubre:AC-001.1 @cubre:AC-001.2
  Escenario: Elegir una opción la hunde y marcar una casilla actualiza el contador
    Dado un grupo de radios con las opciones "a,b,c" donde "ninguna" está deshabilitada
    Y la opción "a" elegida en el grupo de radios
    Cuando se pulsa la opción "b" del grupo de radios
    Entonces la opción elegida del grupo de radios es "b"
    Y hay 1 opciones hundidas en el grupo de radios
    Dado un grupo de casillas con las opciones "a,b,c" donde "ninguna" está deshabilitada
    Cuando se marca la opción "b" del grupo de casillas
    Entonces la casilla general del grupo está indeterminada
    Y el contador del grupo de casillas dice "1 de 3 seleccionados"
