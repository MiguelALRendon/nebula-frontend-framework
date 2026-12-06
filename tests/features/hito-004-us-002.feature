# language: es
@deslizadores
Característica: Controles deslizantes

  @error @cubre:AC-002.1
  Escenario: Un deslizador deshabilitado ignora el teclado
    Dado un deslizador de 0 a 10 con paso 2 en 4 deshabilitado
    Cuando se pulsa la tecla "ArrowRight" en el deslizador
    Y se pulsa la tecla "End" en el deslizador
    Entonces el deslizador no emite ningún valor

  @borde @cubre:AC-002.1
  Escenario: Un paso de cero mueve una unidad por flecha sin ajustar
    Dado un deslizador de 0 a 10 con paso 0 en 5.5
    Cuando se pulsa la tecla "ArrowRight" en el deslizador
    Entonces el deslizador emite 6.5

  @borde @cubre:AC-002.1
  Escenario: End da el máximo aunque no caiga en el paso
    Dado un deslizador de 0 a 10 con paso 4 en 0
    Cuando se pulsa la tecla "End" en el deslizador
    Entonces el deslizador emite 10

  @borde @cubre:AC-002.1
  Escenario: Un riel de ancho cero no emite al pulsar
    Dado un deslizador de 0 a 100 con paso 1 en 0 y un riel de ancho 0
    Cuando se pulsa el riel del deslizador en la posición 50
    Entonces el deslizador no emite ningún valor

  @borde @cubre:AC-002.2
  Escenario: La perilla mínima no pasa de la máxima menos la separación
    Dado un rango de 0 a 100 de 20 a 80 con separación 10
    Cuando se arrastra la perilla mínima hasta la posición 190
    Entonces el rango emite 70 y 80

  @borde @cubre:AC-002.2
  Escenario: Un rango invertido en el modelo se muestra ordenado
    Dado un rango de 0 a 100 de 80 a 20 con separación 0
    Entonces las perillas del rango muestran 20 y 80

  @borde @cubre:AC-002.3
  Escenario: El valor mostrado sigue el formato regional de prueba
    Dado una región de prueba "test-de" con separadores alemanes
    Y un deslizador de 0 a 2000 con paso 0.5 en 1234.5 en la región "test-de"
    Entonces el valor mostrado del deslizador es "1.234,5"

  @borde @cubre:AC-002.3
  Escenario: El valor mostrado en México usa coma de miles y punto decimal
    Dado un deslizador de 0 a 2000 con paso 0.5 en 1234.5 en la región "mx"
    Entonces el valor mostrado del deslizador es "1,234.5"

  @borde @cubre:AC-002.3
  Escenario: Las perillas del rango se anuncian en inglés con el diccionario inglés
    Dado un rango en inglés de 0 a 100 de 20 a 80 con la etiqueta "Price"
    Entonces las perillas se anuncian "Price: minimum" y "Price: maximum"

  @borde @cubre:AC-002.3
  Escenario: Una sombra quemada en el estilo del deslizador se detecta
    Dado el estilo del componente "NebulaSlider" con la declaración añadida "box-shadow: 4px 4px 8px var(--sh)"
    Entonces la revisión de estilos reporta 1 hallazgo

  @borde @cubre:AC-002.3
  Escenario: Los estilos de los dos componentes usan solo variables de tokens
    Dado los componentes "NebulaSlider,NebulaRangeSlider"
    Entonces la revisión de estilos no reporta hallazgos en ninguno

  @borde @cubre:AC-002.3
  Escenario: Los registros de validación de los dos componentes están completos
    Dado los registros de validación de "NebulaSlider,NebulaRangeSlider"
    Entonces ningún registro tiene criterios sin resolver

  @happy @cubre:AC-002.1 @cubre:AC-002.2
  Escenario: El teclado, las marcas y el arrastre fijan un valor y un rango
    Dado un deslizador de 0 a 10 con paso 2 en 0
    Cuando se pulsa la tecla "ArrowRight" en el deslizador
    Entonces el deslizador emite 2
    Cuando se pulsa la marca 6 del deslizador
    Entonces el deslizador emite 6
    Dado un rango de 0 a 100 de 20 a 80 con separación 0
    Cuando se arrastra la perilla máxima hasta la posición 120
    Entonces el rango emite 20 y 60
