# language: es
Característica: Catálogo de sub-estados

  @error @cubre:AC-067.3
  Escenario: Ningún sub-estado usa un tono fuera de los cuatro
    Dado el catálogo de sub-estados
    Entonces cada fila usa uno de los tonos exito, informacion, advertencia o error

  @borde @cubre:AC-067.3
  Escenario: Los ejemplos oficiales caen en su tono
    Dado el catálogo de sub-estados
    Entonces el sub-estado "borrador" pertenece al tono "informacion"
    Y el sub-estado "cancelado" pertenece al tono "error"

  @error @cubre:AC-067.2
  Escenario: El estado de aprobación del catálogo es coherente con la firma
    Dado el catálogo de sub-estados
    Entonces la línea de estado del catálogo concuerda con su registro de aprobación

  @happy @cubre:AC-067.1
  Escenario: Cada sub-estado trae icono y textos
    Dado el catálogo de sub-estados
    Entonces cada fila trae icono, texto en español y texto en inglés
