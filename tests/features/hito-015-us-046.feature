# language: es
@hilo-us046
Característica: Hilo de comentarios

  @borde @cubre:AC-046.3
  Escenario: Enviar un comentario vacío no emite nada
    Dado un hilo con 1 comentarios
    Cuando se envía el comentario nuevo con el texto "   "
    Entonces el hilo no emitió el evento "submit"

  @borde @cubre:AC-046.1
  Escenario: Una mención inexistente queda como texto literal
    Dado un hilo con un comentario que dice "hola @nadie y @luis"
    Entonces el hilo muestra 1 menciones y el cuerpo dice "hola @nadie y @Luis Gómez"

  @borde @cubre:AC-046.1
  Escenario: Un comentario con padre huérfano se muestra en la raíz
    Dado un hilo con un comentario huérfano
    Entonces el hilo tiene 1 comentarios en la raíz y 0 respuestas

  @borde @cubre:AC-046.2
  Escenario: Con los adjuntos desactivados no hay selector ni lista
    Dado un hilo con los adjuntos desactivados
    Entonces el hilo no tiene selector de archivos ni lista de adjuntos

  @borde @cubre:AC-046.2 @cubre:AC-046.3
  Escenario: Adjuntar un archivo emite el evento y no lo guarda
    Dado un hilo con 1 comentarios
    Cuando se elige el archivo "informe.pdf"
    Entonces el hilo emitió "attach" con "informe.pdf" y la lista de adjuntos sigue vacía

  @borde @cubre:AC-046.1
  Escenario: El borrador sigue a v-model
    Dado un hilo con el borrador "inicial"
    Entonces el campo nuevo contiene "inicial"
    Cuando el padre cambia el borrador a "otro"
    Entonces el campo nuevo contiene "otro"

  @borde @cubre:AC-046.1
  Escenario: La lista de menciones se maneja con teclado
    Dado un hilo con opciones de mención "Mario Paz,María Gil"
    Cuando se escribe "hola @ma" en el campo nuevo
    Y se pulsan las teclas "ArrowDown,Enter"
    Entonces el hilo emitió "mention-query" con "ma" y el campo nuevo contiene "hola @maria "

  @happy @cubre:AC-046.1 @cubre:AC-046.2 @cubre:AC-046.3
  Escenario: Se responde a un comentario y se envía un comentario nuevo
    Dado un hilo con 1 comentarios
    Cuando se abre la respuesta al comentario 1 y se envía con el texto "Gracias"
    Y se envía el comentario nuevo con el texto "Nuevo"
    Entonces el hilo emitió el evento "reply" con el padre 1 y el texto "Gracias"
    Y el hilo emitió el evento "submit" con el texto "Nuevo"
