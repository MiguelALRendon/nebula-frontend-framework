# language: es
@textos-us049
Característica: Textos, pruebas y catálogo de los componentes existentes

  @borde @cubre:AC-049.1
  Escenario: Un texto del dominio no sale del diccionario
    Dado el cargador con la etiqueta propia "Procesando pedido" en inglés
    Entonces el cargador se nombra "Procesando pedido"

  @borde @cubre:AC-049.1
  Escenario: Las gráficas sustituyen las series en el texto del idioma
    Dado la gráfica de barras con las series "Ventas" y "Meta" en inglés
    Entonces la gráfica de barras se nombra "Bars: Ventas and Meta"

  @borde @cubre:AC-049.1
  Escenario: La fecha cambia con la región sin tocar el componente
    Cuando se da formato a la fecha "2026-12-19" en las regiones "mx" y "us"
    Entonces ambos resultados son distintos
    Y la región "us" pone el mes antes del día

  @borde @cubre:AC-049.2
  Escenario: Cada uno de los 26 existentes tiene su archivo de pruebas
    Dado la lista de los 26 componentes existentes
    Entonces cada componente tiene "tests/<nombre>.test.ts"

  @borde @cubre:AC-049.3
  Escenario: Cada uno de los 26 existentes tiene historia, auditoría y matriz de capturas
    Dado la lista de los 26 componentes existentes
    Entonces cada componente tiene una historia junto al código
    Y cada componente tiene "e2e/<nombre>.a11y.spec.ts"
    Y cada componente tiene "e2e/<nombre>.visual.spec.ts"

  @happy @cubre:AC-049.1
  Escenario: Cambiar el diccionario a inglés cambia «Cargando» a «Loading» sin tocar el componente
    Dado el cargador sin etiqueta propia en español
    Entonces el cargador se nombra "Cargando"
    Cuando el cargador pasa a inglés
    Entonces el cargador se nombra "Loading"
