# language: es
@valoracion
Característica: Valoración y código de verificación

  @borde @cubre:AC-010.1
  Escenario: Un valor fuera de rango se acota a la escala
    Dado una valoración de 5 estrellas con el valor 9
    Entonces la valoración marca 5

  @borde @cubre:AC-010.1
  Escenario: Pulsar la estrella elegida limpia la valoración
    Dado una valoración de 5 estrellas con el valor 3
    Cuando se pulsa la estrella 3
    Entonces la valoración emitió 0

  @borde @cubre:AC-010.1
  Escenario: Con el teclado End lleva al máximo y Delete limpia
    Dado una valoración de 5 estrellas con el valor 2
    Cuando se pulsa la tecla "End" sobre la estrella 2
    Y se pulsa la tecla "Delete" sobre la estrella 5
    Entonces la valoración emitió 5 y luego 0

  @borde @cubre:AC-010.1
  Escenario: Por niveles se muestra la etiqueta del nivel elegido
    Dado una valoración por niveles "Bajo,Medio,Alto" con el valor 2
    Entonces la valoración muestra "Medio"

  @error @cubre:AC-010.2
  Escenario: Pegar un código con basura conserva solo los dígitos
    Dado un código de verificación de 6 casillas
    Cuando se pega "12-ab 34" en la casilla 1
    Entonces el código emitió "1234"
    Y el código no emitió complete

  @borde @cubre:AC-010.2
  Escenario: Backspace en la primera casilla vacía no hace nada
    Dado un código de verificación de 6 casillas
    Cuando se pulsa Backspace en la casilla 1
    Entonces el código no cambió

  @borde @cubre:AC-010.2
  Escenario: Reescribir el mismo código completo no repite complete
    Dado un código de verificación de 6 casillas con "12345"
    Cuando se escribe "6" en la casilla 6
    Y se escribe "6" en la casilla 6
    Entonces el código emitió complete 1 vez con "123456"

  @borde @cubre:AC-010.3
  Escenario: Los estilos de ambos componentes usan solo tokens y sus registros están completos
    Dado los componentes "NebulaRating,NebulaOtpInput"
    Entonces la revisión de estilos no reporta hallazgos en ninguno
    Dado los registros de validación de "NebulaRating,NebulaOtpInput"
    Entonces ningún registro tiene criterios sin resolver

  @happy @cubre:AC-010.1 @cubre:AC-010.2
  Escenario: Valorar con cuatro estrellas y capturar un código
    Dado una valoración de 5 estrellas con el valor 0
    Cuando se pulsa la estrella 4
    Entonces la valoración emitió 4
    Dado un código de verificación de 6 casillas
    Cuando se pega "482913" en la casilla 1
    Entonces el código emitió complete 1 vez con "482913"
