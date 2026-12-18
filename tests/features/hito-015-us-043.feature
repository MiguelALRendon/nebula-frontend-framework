# language: es
@indicadores-us043
Característica: Indicador clave y línea de tiempo

  @borde @cubre:AC-043.1
  Escenario: La tendencia se dice con icono y texto aunque no tenga tono
    Dado un indicador "Ventas" con valor 1234 y tendencia "up" sin tono
    Entonces el indicador dice "sube" con un icono de tendencia
    Y la etiqueta de tendencia del indicador es neutra

  @borde @cubre:AC-043.1
  Escenario: Una comparación con base cero muestra un guion y nunca NaN
    Dado un indicador "Altas" con valor 12 comparado con 0
    Entonces la variación del indicador es "—"
    Y el indicador no muestra NaN

  @borde @cubre:AC-043.1
  Escenario: Un valor no numérico no se convierte en NaN
    Dado un indicador "Saldo" con el valor de texto "N/D" comparado con 10
    Entonces el valor del indicador es "N/D"
    Y la variación del indicador es "—"

  @borde @cubre:AC-043.1
  Escenario: Una serie de un solo punto no dibuja el sparkline
    Dado un indicador "Tickets" con la serie "4"
    Entonces el indicador no dibuja sparkline

  @borde @cubre:AC-043.2
  Escenario: Una línea de tiempo vacía muestra el texto vacío
    Dado una línea de tiempo con 0 eventos
    Entonces la línea de tiempo muestra "Sin eventos" y ninguna lista

  @borde @cubre:AC-043.2
  Escenario: Un evento sin descripción no deja hueco
    Dado una línea de tiempo con 3 eventos de los que solo el segundo tiene descripción
    Entonces la línea de tiempo tiene 3 nodos y 1 descripción

  @borde @cubre:AC-043.3
  Escenario: Los estilos de ambos componentes salen de los tokens de densidad
    Entonces los componentes del indicador y la línea de tiempo no tienen colores ni radios propios
    Y los componentes del indicador y la línea de tiempo usan los tokens de altura

  @happy @cubre:AC-043.1 @cubre:AC-043.2
  Escenario: Un indicador completo y una línea de tiempo con un nodo por tipo
    Dado un indicador "Ventas" con valor 110 comparado con 100 y la serie "1,2,3"
    Y una línea de tiempo con 3 eventos de tipos distintos
    Entonces la variación del indicador es "+10%"
    Y el indicador dibuja sparkline
    Y la línea de tiempo tiene 3 nodos de tipos "create,comment,close"
