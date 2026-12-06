# language: es
@textos
Característica: Textos traducibles

  @error @cubre:AC-052.1
  Escenario: Una clave inexistente devuelve la propia clave
    Dado el idioma global "es"
    Cuando se traduce "nebula.no.existe"
    Entonces el texto obtenido es "nebula.no.existe"

  @error @cubre:AC-052.1
  Escenario: Una clave con nombre heredado del prototipo no se resuelve
    Dado el idioma global "en"
    Cuando se traduce "toString"
    Entonces el texto obtenido es "toString"

  @borde @cubre:AC-052.1
  Escenario: Un parámetro faltante deja su marcador
    Dado el idioma global "es"
    Cuando se traduce "nebula.objectpicker.remove"
    Entonces el texto obtenido es "Quitar {label}"

  @borde @cubre:AC-052.1
  Escenario: Un parámetro con caracteres de reemplazo se inserta literalmente
    Dado el idioma global "es"
    Cuando se traduce "nebula.objectpicker.remove" con la etiqueta "$& {label}"
    Entonces el texto obtenido es "Quitar $& {label}"

  @error @cubre:AC-052.1
  Escenario: Un idioma desconocido cae a español
    Dado el idioma global "fr"
    Cuando se traduce "nebula.datepicker.today"
    Entonces el texto obtenido es "Hoy"

  @borde @cubre:AC-052.2
  Escenario: El texto de dominio de una instancia no se filtra a las demás
    Dado una instancia con "erp.cliente.titulo" igual a "Cliente" y otra sin él
    Cuando cada instancia traduce "erp.cliente.titulo"
    Entonces los textos obtenidos son "Cliente" y "erp.cliente.titulo"

  @borde @cubre:AC-052.2
  Escenario: El generador amplía el diccionario con sus textos de dominio
    Dado el idioma global "es"
    Y el diccionario "es" ampliado con "erp.pedido.titulo" igual a "Pedido"
    Cuando se traduce "erp.pedido.titulo"
    Entonces el texto obtenido es "Pedido"

  @borde @cubre:AC-052.1
  Escenario: Cambiar a inglés con el calendario abierto traduce Hoy
    Dado el idioma global "es"
    Y un selector de fecha abierto
    Cuando cambia el idioma global a "en"
    Entonces el botón de la fecha actual dice "Today"

  @happy @cubre:AC-052.1
  Escenario: El proveedor en inglés traduce los selectores
    Dado un proveedor en "en" con los selectores de fecha y de objetos
    Entonces el selector de fecha dice "Pick a date"
    Y el selector de objetos dice "No selection"
