# language: es
@busqueda
Característica: Búsqueda y área de texto

  @borde @cubre:AC-005.1
  Escenario: Tres teclas seguidas emiten una sola búsqueda
    Dado una búsqueda con retardo de 40 milisegundos
    Cuando se escribe "a", "ab" y "abc" en la búsqueda sin pausa
    Y se espera 120 milisegundos
    Entonces la búsqueda emitió una sola vez "abc"

  @borde @cubre:AC-005.1
  Escenario: Escribir y limpiar antes del retardo solo busca la cadena vacía
    Dado una búsqueda con retardo de 40 milisegundos
    Cuando se escribe "a", "ab" y "abc" en la búsqueda sin pausa
    Y se pulsa limpiar en la búsqueda
    Y se espera 120 milisegundos
    Entonces la búsqueda emitió una sola vez ""

  @borde @cubre:AC-005.1
  Escenario: Pulsar Enter busca sin esperar
    Dado una búsqueda con retardo de 5000 milisegundos
    Cuando se escribe "hola" en la búsqueda sin pausa
    Y se pulsa Enter en la búsqueda
    Entonces la búsqueda emitió una sola vez "hola"

  @borde @cubre:AC-005.1
  Escenario: El atajo no roba el foco a otro campo
    Dado una búsqueda con retardo de 40 milisegundos
    Y otro campo de texto enfocado
    Cuando se pulsa la barra en el otro campo
    Entonces el foco sigue en el otro campo

  @borde @cubre:AC-005.1
  Escenario: Una vez desmontada la búsqueda el atajo ya no actúa
    Dado una búsqueda con retardo de 40 milisegundos
    Cuando se desmonta la búsqueda
    Y se pulsa la barra fuera de un campo
    Entonces la pulsación no se cancela

  @error @cubre:AC-005.2
  Escenario: Pegar más texto que el límite lo recorta
    Dado un área de texto con límite de 10 caracteres
    Cuando se pegan 20 caracteres en el área de texto
    Entonces el área de texto contiene 10 caracteres y su contador dice "10 / 10"

  @borde @cubre:AC-005.2
  Escenario: Un emoji en el límite no se parte
    Dado un área de texto con límite de 3 caracteres
    Cuando se pega "ab😀" en el área de texto
    Entonces el área de texto contiene "ab"

  @borde @cubre:AC-005.2
  Escenario: Al llegar al noventa por ciento aparece el aviso de cercanía
    Dado un área de texto con límite de 10 caracteres
    Cuando se pega "123456789" en el área de texto
    Entonces el aviso del área de texto dice "Cerca del límite"

  @borde @cubre:AC-005.3
  Escenario: El aviso de límite sale del diccionario en inglés
    Dado un área de texto en inglés con límite de 10 caracteres
    Cuando se pega "1234567890" en el área de texto
    Entonces el aviso del área de texto dice "Limit reached"

  @borde @cubre:AC-005.3
  Escenario: Una sombra quemada en el estilo de la búsqueda se detecta
    Dado el estilo del componente "NebulaSearchInput" con la declaración añadida "box-shadow: 2px 2px 4px var(--sh)"
    Entonces la revisión de estilos reporta 1 hallazgo

  @borde @cubre:AC-005.3
  Escenario: Los estilos de los dos componentes usan solo variables de tokens
    Dado los componentes "NebulaSearchInput,NebulaTextarea"
    Entonces la revisión de estilos no reporta hallazgos en ninguno

  @borde @cubre:AC-005.3
  Escenario: Los registros de validación de los dos componentes están completos
    Dado los registros de validación de "NebulaSearchInput,NebulaTextarea"
    Entonces ningún registro tiene criterios sin resolver

  @happy @cubre:AC-005.1 @cubre:AC-005.2
  Escenario: Buscar con retardo y capturar texto largo con límite
    Dado una búsqueda con retardo de 40 milisegundos
    Cuando se escribe "ab" en la búsqueda sin pausa
    Y se espera 120 milisegundos
    Entonces la búsqueda emitió una sola vez "ab"
    Dado un área de texto con límite de 20 caracteres
    Cuando se pegan 40 caracteres en el área de texto
    Entonces el área de texto contiene 20 caracteres y su contador dice "20 / 20"
