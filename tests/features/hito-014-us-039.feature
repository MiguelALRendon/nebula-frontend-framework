# language: es
@graficas-lineas-barras
Característica: Gráficas de líneas y de barras

  @borde @cubre:AC-039.1
  Escenario: Una gráfica de líneas sin datos muestra el estado vacío
    Dado una gráfica de líneas sin categorías ni series
    Entonces la gráfica de líneas muestra "Sin datos para mostrar"
    Y la gráfica de líneas no dibuja ninguna línea

  @borde @cubre:AC-039.1
  Escenario: Un solo dato se dibuja sin error
    Dado una gráfica de líneas con una categoría y el valor 4
    Entonces la gráfica de líneas dibuja 1 puntos y 1 líneas

  @error @cubre:AC-039.1
  Escenario: Un valor que no es número deja un hueco en la línea
    Dado una gráfica de líneas con los valores "1,NaN,3,4"
    Entonces la gráfica de líneas dibuja 3 puntos y 2 líneas

  @borde @cubre:AC-039.1
  Escenario: Una serie oculta no se dibuja
    Dado una gráfica de líneas con las series "ventas,costos" y oculta "costos"
    Entonces la gráfica de líneas dibuja 1 líneas

  @borde @cubre:AC-039.2
  Escenario: Al 100 % una columna con suma cero queda vacía
    Dado una gráfica de barras apiladas al 100 % con las pilas "10:30,0:0"
    Entonces la gráfica apilada tiene 2 segmentos
    Y la gráfica apilada no contiene NaN

  @borde @cubre:AC-039.2
  Escenario: En absoluto no se pintan los segmentos en cero
    Dado una gráfica de barras apiladas absoluta con las pilas "10:0,5:5"
    Entonces la gráfica apilada tiene 3 segmentos

  @borde @cubre:AC-039.3
  Escenario: Un ranking descendente conserva el orden de los empates
    Dado un ranking de barras horizontales "Norte=30,Sur=90,Este=30" ordenado "desc"
    Entonces el ranking muestra "Sur,Norte,Este"

  @borde @cubre:AC-039.4
  Escenario: Sin la línea la combinada no tiene eje secundario
    Dado una gráfica combinada con la línea oculta
    Entonces la gráfica combinada no tiene eje secundario

  @borde @cubre:AC-039.5
  Escenario: Ocho series conservan cada una su color
    Dado una gráfica de líneas con 8 series de color propio
    Entonces la gráfica de líneas usa 8 colores distintos

  @happy @cubre:AC-039.1 @cubre:AC-039.4
  Escenario: Una gráfica combinada tiene barras, línea y dos ejes
    Dado una gráfica combinada con 2 barras y una línea
    Entonces la gráfica combinada dibuja 6 barras y 1 líneas
    Y la gráfica combinada tiene eje secundario
