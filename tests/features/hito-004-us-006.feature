# language: es
@selectores
Característica: Selectores de fecha, hora y periodo

  @error @cubre:AC-006.1
  Escenario: Una hora inexistente se rechaza y se restaura el valor
    Dado un selector de hora con el valor "08:15"
    Cuando se escribe "2561" en el selector de hora y se confirma
    Entonces el selector de hora muestra "08:15" y no emite nada

  @borde @cubre:AC-006.1
  Escenario: Escribir 1430 se normaliza a 14:30
    Dado un selector de hora con el valor ""
    Cuando se escribe "1430" en el selector de hora y se confirma
    Entonces el selector de hora emite "14:30"

  @borde @cubre:AC-006.2
  Escenario: Elegir solo la fecha no emite valor
    Dado un selector de fecha y hora con hoy "2026-03-10"
    Cuando se abre el selector de fecha y hora
    Y se elige el día "2026-03-15" en el selector de fecha y hora
    Entonces el selector de fecha y hora no emite nada

  @borde @cubre:AC-006.2
  Escenario: Elegir el día 15 y las 09:30 emite fecha y hora
    Dado un selector de fecha y hora con hoy "2026-03-10"
    Cuando se abre el selector de fecha y hora
    Y se elige el día "2026-03-15" en el selector de fecha y hora
    Y se elige la hora 9 y el minuto 30 en el selector de fecha y hora
    Entonces el selector de fecha y hora emitió por último "2026-03-15T09:30"

  @borde @cubre:AC-006.3
  Escenario: Un segundo clic anterior intercambia los extremos del rango
    Dado un selector de rango con hoy "2026-03-15"
    Cuando se abre el selector de rango
    Y se elige el día "2026-03-20" en el selector de rango
    Y se elige el día "2026-03-10" en el selector de rango
    Entonces el selector de rango emitió "2026-03-10" a "2026-03-20"

  @borde @cubre:AC-006.3
  Escenario: Un solo clic no emite rango
    Dado un selector de rango con hoy "2026-03-15"
    Cuando se abre el selector de rango
    Y se elige el día "2026-03-10" en el selector de rango
    Entonces el selector de rango no emitió nada

  @borde @cubre:AC-006.3
  Escenario: El atajo últimos 30 días fija hoy menos 29 a hoy
    Dado un selector de rango con hoy "2026-03-15"
    Cuando se abre el selector de rango
    Y se pulsa el atajo "Últimos 30 días"
    Entonces el selector de rango emitió "2026-02-14" a "2026-03-15"

  @borde @cubre:AC-006.4
  Escenario: Un mes fuera de los límites no es seleccionable
    Dado un selector de mes con valor "2026-06" mínimo "2026-03" y máximo "2026-09"
    Cuando se abre el selector de mes
    Y se elige el mes 0 en el selector de mes
    Entonces el selector de mes no emitió nada

  @borde @cubre:AC-006.4
  Escenario: Elegir marzo emite el periodo del año
    Dado un selector de mes con valor "2026-06" mínimo "" y máximo ""
    Cuando se abre el selector de mes
    Y se elige el mes 2 en el selector de mes
    Entonces el selector de mes emitió "2026-03"

  @borde @cubre:AC-006.5
  Escenario: En Estados Unidos la semana empieza en domingo y en México en lunes
    Dado un selector de rango en la región "us" con hoy "2026-03-15"
    Cuando se abre el selector de rango
    Entonces el primer día de la semana mostrado es "D"
    Dado un selector de rango en la región "mx" con hoy "2026-03-15"
    Cuando se abre el selector de rango
    Entonces el primer día de la semana mostrado es "L"

  @borde @cubre:AC-006.5
  Escenario: Los nombres de mes salen del formato regional en inglés
    Dado un selector de mes en inglés con valor "2026-03"
    Entonces el selector de mes muestra "march 2026"

  @borde @cubre:AC-006.5
  Escenario: Un color quemado en la superficie de un selector se detecta
    Dado el estilo del componente "NebulaDateTimePicker" con la declaración añadida "background: rgba(0, 0, 0, 0.5)"
    Entonces la revisión de estilos reporta 1 hallazgo

  @borde @cubre:AC-006.5
  Escenario: Los estilos de los selectores y del calendario interno usan solo variables de tokens
    Dado los componentes "NebulaTimePicker,NebulaDateTimePicker,NebulaDateRangePicker,NebulaMonthPicker"
    Entonces la revisión de estilos no reporta hallazgos en ninguno

  @borde @cubre:AC-006.5
  Escenario: Los registros de validación de los cuatro selectores están completos
    Dado los registros de validación de "NebulaTimePicker,NebulaDateTimePicker,NebulaDateRangePicker,NebulaMonthPicker"
    Entonces ningún registro tiene criterios sin resolver

  @happy @cubre:AC-006.1 @cubre:AC-006.2 @cubre:AC-006.3 @cubre:AC-006.4
  Escenario: Capturar hora, fecha y hora, periodo y mes
    Dado un selector de hora con el valor ""
    Cuando se escribe "0930" en el selector de hora y se confirma
    Entonces el selector de hora emite "09:30"
    Dado un selector de fecha y hora con hoy "2026-03-10"
    Cuando se abre el selector de fecha y hora
    Y se elige el día "2026-03-18" en el selector de fecha y hora
    Y se elige la hora 16 y el minuto 15 en el selector de fecha y hora
    Entonces el selector de fecha y hora emitió por último "2026-03-18T16:15"
    Dado un selector de rango con hoy "2026-03-15"
    Cuando se abre el selector de rango
    Y se pulsa el atajo "Este mes"
    Entonces el selector de rango emitió "2026-03-01" a "2026-03-31"
    Dado un selector de mes con valor "2026-01" mínimo "" y máximo ""
    Cuando se abre el selector de mes
    Y se elige el mes 4 en el selector de mes
    Entonces el selector de mes emitió "2026-05"
