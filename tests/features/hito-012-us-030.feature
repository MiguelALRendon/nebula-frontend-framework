# language: es
@retroalimentacion
Característica: Alerta, banner y resultado

  @borde @cubre:AC-030.1
  Escenario: Un tono desconocido cae a información
    Dado un aviso en línea con el tono "morado"
    Entonces el aviso en línea usa el tono "info"

  @borde @cubre:AC-030.2
  Escenario: Un banner descartado no vuelve con el mismo valor
    Dado un banner visible controlado por la aplicación
    Cuando la persona descarta el banner y la aplicación repite el mismo valor
    Entonces el banner sigue oculto

  @error @cubre:AC-030.3
  Escenario: Una variante de resultado inexistente muestra el error del servidor
    Dado una pantalla de resultado "418"
    Entonces la pantalla de resultado muestra el código "500" y el título "Error del servidor"

  @error @cubre:AC-030.1
  Escenario: Un aviso sin texto ni acción muestra solo el icono
    Dado un aviso en línea sin contenido
    Entonces el aviso en línea solo tiene su icono

  @happy @cubre:AC-030.1
  Escenario: Aviso de error con acción
    Dado un aviso en línea de error "No se guardó el pedido" con la acción "Reintentar"
    Entonces el aviso en línea se anuncia como alerta con icono, texto y la acción "Reintentar"
