# language: es
@proceso-us044
Característica: Etapas de documento e historial de aprobaciones

  @borde @cubre:AC-044.1
  Escenario: Una etapa actual inexistente no marca ninguna etapa
    Dado unas etapas "a,b,c" con la actual "zz"
    Entonces las etapas tienen 0 marcadas como actuales

  @borde @cubre:AC-044.1
  Escenario: Sin etapas se muestra el texto vacío
    Dado unas etapas "" con la actual "a"
    Entonces las etapas muestran "Sin etapas" y ninguna lista

  @borde @cubre:AC-044.3
  Escenario: Un estado desconocido no lanza y se muestra con su clave
    Dado una etapa con el estado "estado-de-otro-dominio"
    Entonces la etapa muestra "estado-de-otro-dominio" con tono "info" e icono

  @borde @cubre:AC-044.2
  Escenario: Una entrada sin responsable muestra el texto de ausencia y sin avatar
    Dado un historial con una entrada sin responsable
    Entonces el historial muestra "Sin responsable" y 0 avatares

  @borde @cubre:AC-044.2
  Escenario: Un historial vacío muestra el texto vacío
    Dado un historial con 0 entradas
    Entonces el historial muestra el texto vacío "Sin aprobaciones"

  @borde @cubre:AC-044.3
  Escenario: La librería no contiene estados de negocio
    Entonces ni las etapas ni el historial nombran estados de negocio en su código

  @borde @cubre:AC-044.1
  Escenario: Las etapas son de solo lectura
    Dado unas etapas "a,b,c" con la actual "b"
    Entonces las etapas no tienen elementos enfocables

  @happy @cubre:AC-044.1 @cubre:AC-044.2 @cubre:AC-044.3
  Escenario: Se resalta la etapa actual y el historial muestra responsable, fecha y decisión
    Dado unas etapas "a,b,c" con la actual "b"
    Y un historial con 3 entradas
    Entonces las etapas tienen 1 marcadas como actuales y es la segunda
    Y el historial tiene 3 filas con responsable, fecha y decisión con icono y texto
