# language: es
@graficas-medidor-embudo
Característica: Gráficas de medidor, embudo, cascada y bala

  @borde @cubre:AC-040.1
  Escenario: Un valor fuera de rango se recorta en el medidor
    Dado un medidor con el valor 500 entre 0 y 100
    Entonces el medidor muestra 100

  @borde @cubre:AC-040.1
  Escenario: Un medidor con mínimo igual al máximo no falla
    Dado un medidor con el valor 10 entre 10 y 10
    Entonces el medidor no contiene NaN

  @error @cubre:AC-040.1 @cubre:AC-040.6
  Escenario: Un sub-estado desconocido muestra solo la etiqueta
    Dado un medidor con el umbral "Raro" de sub-estado "no-existe"
    Entonces el medidor muestra la etiqueta "Raro" sin icono de estado

  @borde @cubre:AC-040.2
  Escenario: Una etapa previa en cero no divide entre cero
    Dado un embudo con las etapas "0,5,10"
    Entonces el embudo no contiene NaN ni Infinity
    Y el embudo muestra 1 conversiones

  @borde @cubre:AC-040.3
  Escenario: La cascada apila cada delta y parte de cero en el total
    Dado una cascada con los pasos "100,60,-30,130"
    Entonces la cascada tiene 2 iconos de variación
    Y el último paso de la cascada llega hasta el cero

  @borde @cubre:AC-040.4
  Escenario: Una bala con valor y meta no finitos no falla
    Dado una bala con valor NaN y meta 50
    Entonces la bala no contiene NaN

  @borde @cubre:AC-040.5
  Escenario: Ocho etapas del embudo conservan su color
    Dado un embudo con 8 etapas de color propio
    Entonces el embudo usa 8 colores distintos

  @happy @cubre:AC-040.1 @cubre:AC-040.4
  Escenario: Un medidor con umbrales de estado muestra icono, texto y color
    Dado un medidor con umbrales de estado y el valor 55
    Entonces el medidor tiene 3 umbrales con icono y texto
