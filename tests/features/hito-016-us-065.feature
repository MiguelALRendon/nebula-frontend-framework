# language: es
@documento-us065
Característica: Vista de impresión y visor de documentos

  @error @cubre:AC-065.2
  Escenario: Un PDF corrupto muestra el aviso de error
    Dado un visor cuyo documento no se puede abrir
    Entonces el visor muestra el aviso de error y ninguna barra de páginas

  @error @cubre:AC-065.1
  Escenario: Una impresión que lanza restaura la página y no emite after-print
    Dado una vista de impresión cuyo navegador rechaza imprimir
    Cuando se pulsa imprimir
    Entonces la página queda sin marcas de impresión y no se emitió after-print

  @error @cubre:AC-065.2
  Escenario: Un documento sin páginas es un error
    Dado un visor con un documento de 0 páginas
    Entonces el visor muestra el aviso de error y ninguna barra de páginas

  @borde @cubre:AC-065.2
  Escenario: La página 0 se acota a la primera
    Dado un visor con un documento de 3 páginas abierto en la página 0
    Entonces el visor muestra "Página 1 de 3"

  @borde @cubre:AC-065.2
  Escenario: Una página mayor que el total se acota a la última
    Dado un visor con un documento de 3 páginas abierto en la página 9
    Entonces el visor muestra "Página 3 de 3"

  @happy @cubre:AC-065.1 @cubre:AC-065.2
  Escenario: Se imprime la vista y se navega el documento hasta el final
    Dado una vista de impresión con navegador que imprime
    Y un visor con un documento de 3 páginas abierto en la página 1
    Cuando se pulsa imprimir
    Y se avanza hasta la última página
    Entonces el navegador recibió 1 orden de imprimir con el tema claro forzado
    Y el visor muestra "Página 3 de 3"
    Y el botón siguiente está deshabilitado
