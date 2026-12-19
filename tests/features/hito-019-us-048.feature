# language: es
@densidad-us048
Característica: Densidad, cifras y estados de los componentes existentes

  @borde @cubre:AC-048.1
  Escenario: El modo compacto reduce la altura del botón y de las opciones del selector
    Dado los tokens de densidad de la librería
    Entonces en compacto "--h-control" es menor que en cómodo
    Y en compacto "--h-option" es menor que en cómodo
    Y el botón toma su alto de "--h-control"
    Y las opciones del selector toman su alto de "--h-option"

  @borde @cubre:AC-048.1
  Escenario: Los objetivos táctiles miden al menos 24 px en compacto
    Dado los tokens de densidad de la librería
    Entonces en compacto cada objetivo táctil declarado mide al menos 24 px
    Y los controles pequeños declaran un mínimo con "--tap"

  @borde @cubre:AC-048.2
  Escenario: Las cifras del calendario y de la dona son tabulares
    Dado los tokens de densidad de la librería
    Entonces los días del calendario declaran cifras tabulares
    Y la leyenda de la dona marca sus valores como tabulares
    Y el contador del grupo de avatares marca su cifra como tabular

  @borde @cubre:AC-048.3
  Escenario: El tono neutral ya no se acepta como estado
    Dado el código fuente del distintivo
    Entonces el tipo del tono no incluye "neutral"
    Y el tono por defecto del distintivo es "info"

  @borde @cubre:AC-048.3
  Escenario: Un estado se distingue por icono y texto sin depender del color
    Dado el distintivo con el estado "rechazado"
    Entonces el distintivo muestra un icono
    Y el distintivo muestra el texto "Rechazado"
    Y el distintivo usa el tono "error"

  @happy @cubre:AC-048.1 @cubre:AC-048.3
  Escenario: La minigráfica de subida usa éxito con icono y texto accesible
    Dado la minigráfica con tono "up"
    Entonces la minigráfica usa el tono "success"
    Y la minigráfica muestra un icono
    Y la minigráfica declara el texto "Tendencia al alza"
