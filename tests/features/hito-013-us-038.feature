# language: es
@recorrido-guiado
Característica: Recorrido guiado

  @error @cubre:AC-038.1
  Escenario: Un recorrido sin pasos se cierra sin mostrarse
    Dado un recorrido iniciado sobre los elementos ""
    Entonces no hay globo de recorrido
    Y el recorrido pide cerrarse sin terminar

  @error @cubre:AC-038.1
  Escenario: Un paso cuyo elemento no existe se omite
    Dado un recorrido iniciado sobre los elementos "ausente,filtros"
    Entonces el recorrido avisa del paso omitido 0
    Y el globo muestra el paso "2 / 2"

  @borde @cubre:AC-038.1 @cubre:AC-038.3
  Escenario: Anterior en el primer paso no hace nada
    Dado un recorrido iniciado sobre los elementos "alta,filtros"
    Cuando se pulsa la flecha izquierda del recorrido
    Entonces el globo muestra el paso "1 / 2"

  @borde @cubre:AC-038.1
  Escenario: Escape omite el recorrido
    Dado un recorrido iniciado sobre los elementos "alta,filtros"
    Cuando se pulsa Escape en el recorrido
    Entonces el recorrido avisa de que se omitió
    Y no hay globo de recorrido

  @borde @cubre:AC-038.2
  Escenario: En un teléfono el globo que no cabe ocupa la pantalla
    Dado un globo que no cabe en un teléfono
    Entonces el globo se muestra a pantalla completa

  @borde @cubre:AC-038.2
  Escenario: En un contenedor pequeño el globo que no cabe es emergente
    Dado un globo que no cabe en un contenedor pequeño
    Entonces el globo se muestra como emergente

  @happy @cubre:AC-038.1 @cubre:AC-038.3
  Escenario: Recorrer tres pasos hasta el final
    Dado un recorrido iniciado sobre los elementos "alta,filtros,resumen"
    Cuando se avanza el recorrido 3 veces
    Entonces el recorrido avisa de que terminó
    Y no hay globo de recorrido
