# language: es
@comparacion-us045
Característica: Comparación de valores y flujo de actividad

  @borde @cubre:AC-045.1
  Escenario: Dos valores iguales muestran sin cambios
    Dado un campo comparado con antes "Alfa" y después "Alfa"
    Entonces la comparación marca la fila como "unchanged" con el texto "Sin cambios"

  @borde @cubre:AC-045.1
  Escenario: Un valor vacío antes y uno nuevo después es agregado
    Dado un campo comparado con antes vacío y después "Beta"
    Entonces la comparación marca la fila como "added" con el texto "Agregado"

  @borde @cubre:AC-045.1
  Escenario: Un valor presente antes y vacío después es quitado
    Dado un campo comparado con antes "Beta" y después vacío
    Entonces la comparación marca la fila como "removed" con el texto "Quitado"

  @borde @cubre:AC-045.1
  Escenario: Un número inválido contra cero es modificado y dos inválidos son iguales
    Dado un campo numérico comparado con antes NaN y después 0
    Entonces la comparación marca la fila como "modified" con el texto "Modificado"
    Dado un campo numérico comparado con antes NaN y después NaN
    Entonces la comparación marca la fila como "unchanged" con el texto "Sin cambios"

  @borde @cubre:AC-045.2
  Escenario: Las 23:59 y las 00:01 forman dos días
    Dado un flujo con eventos a las "2026-11-18T23:59:00" y a las "2026-11-19T00:01:00"
    Entonces el flujo tiene 2 días y el primero contiene el evento 1

  @borde @cubre:AC-045.2
  Escenario: Los eventos sin fecha válida se descartan
    Dado un flujo con eventos a las "ayer" y a las "2026-11-18T10:00:00"
    Entonces el flujo tiene 1 eventos

  @borde @cubre:AC-045.2
  Escenario: Un flujo vacío muestra el texto vacío
    Dado un flujo sin eventos
    Entonces el flujo muestra el texto vacío "Sin actividad"

  @happy @cubre:AC-045.1 @cubre:AC-045.2
  Escenario: Se compara campo por campo y se agrupa la actividad por día en orden descendente
    Dado una comparación con 3 campos y 2 cambios
    Y un flujo con eventos a las "2026-11-17T10:00:00" y a las "2026-11-19T10:00:00"
    Entonces la comparación tiene 3 filas y 2 con cambio con icono y texto
    Y el flujo muestra el día más reciente primero
