# language: es
@dialogos-servicio
Característica: Confirmación y petición de dato como servicio

  @borde @cubre:AC-031.1
  Escenario: Dos confirmaciones seguidas se resuelven en orden
    Dado una aplicación con los diálogos de servicio montados
    Cuando se piden las confirmaciones "Primera" y "Segunda"
    Y la persona acepta y después cancela
    Entonces las respuestas llegan en el orden "Primera: true, Segunda: false"

  @borde @cubre:AC-031.1
  Escenario: Escape resuelve la confirmación como rechazada
    Dado una aplicación con los diálogos de servicio montados
    Cuando se piden confirmar "¿Borrar?" y la persona pulsa Escape
    Entonces la respuesta del servicio es "false"

  @error @cubre:AC-031.2
  Escenario: Un dato inválido no cierra la petición
    Dado una aplicación con los diálogos de servicio montados
    Cuando se pide el dato obligatorio "Nombre" y se envía vacío
    Entonces el diálogo sigue abierto con el mensaje "Requerido"

  @error @cubre:AC-031.2
  Escenario: Cancelar la petición no entrega dato
    Dado una aplicación con los diálogos de servicio montados
    Cuando se pide el dato obligatorio "Nombre" y la persona cancela
    Entonces la respuesta del servicio es "null"

  @happy @cubre:AC-031.1
  Escenario: Confirmar entrega la aceptación
    Dado una aplicación con los diálogos de servicio montados
    Cuando se piden confirmar "¿Publicar?" y la persona acepta
    Entonces la respuesta del servicio es "true"
