# language: es
@hoja-visor-atajos
Característica: Hoja inferior, vista ampliada y ayuda de atajos

  @borde @cubre:AC-036.1
  Escenario: Un arrastre corto y lento no cierra la hoja
    Dado una hoja inferior abierta en un teléfono
    Cuando se arrastra su asa 80 puntos en 2000 milisegundos
    Entonces la hoja no pide cerrarse

  @borde @cubre:AC-036.1 @cubre:AC-036.5
  Escenario: Bajar la hoja más del 40 % la cierra
    Dado una hoja inferior abierta en un teléfono
    Cuando se arrastra su asa 200 puntos en 2000 milisegundos
    Entonces la hoja pide cerrarse

  @error @cubre:AC-036.3
  Escenario: Un documento entre las imágenes se omite
    Dado un visor abierto con las fuentes "/contrato.pdf,/sala.png"
    Entonces el visor avisa de la fuente inválida 0
    Y el visor muestra "/sala.png" como "1 / 1"

  @error @cubre:AC-036.3
  Escenario: Un visor sin imágenes válidas lo dice
    Dado un visor abierto con las fuentes "/contrato.pdf"
    Entonces el visor dice "Sin imágenes"

  @borde @cubre:AC-036.2
  Escenario: La flecha en la última imagen no avanza
    Dado un visor abierto con las fuentes "/uno.png,/dos.png"
    Cuando se pulsa la flecha derecha 2 veces
    Entonces el visor muestra "/dos.png" como "2 / 2"

  @borde @cubre:AC-036.4
  Escenario: Sin atajos registrados el panel lo dice
    Dado la ayuda de atajos abierta
    Entonces la ayuda muestra "No hay atajos de teclado"

  @happy @cubre:AC-036.1 @cubre:AC-036.2 @cubre:AC-036.3 @cubre:AC-036.4 @cubre:AC-036.5
  Escenario: Elegir en la hoja, revisar las fotos y consultar los atajos
    Dado una hoja inferior abierta en un teléfono
    Cuando se pulsa Escape en la hoja
    Entonces la hoja pide cerrarse
    Dado un visor abierto con las fuentes "/uno.png,/dos.png"
    Cuando se pulsa la flecha derecha 1 veces
    Entonces el visor muestra "/dos.png" como "2 / 2"
    Dado el atajo "Ctrl+K" registrado como "Buscar"
    Y la ayuda de atajos abierta
    Entonces la ayuda muestra "Buscar"
