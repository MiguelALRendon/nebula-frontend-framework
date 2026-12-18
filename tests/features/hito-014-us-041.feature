# language: es
@graficas-calor-jerarquia
Característica: Gráficas de calor, jerarquía, radar, dispersión y calendario

  @borde @cubre:AC-041.1
  Escenario: Un mapa de calor con celdas nulas no produce NaN
    Dado un mapa de calor de 2 filas por 3 columnas con una celda nula
    Entonces el mapa de calor no contiene NaN
    Y el mapa de calor tiene 1 celdas vacías

  @borde @cubre:AC-041.2
  Escenario: Un árbol de áreas descarta los valores en cero
    Dado un árbol de áreas con los valores "50,0,-4,25"
    Entonces el árbol de áreas tiene 2 rectángulos

  @borde @cubre:AC-041.3
  Escenario: Un radar con menos de tres ejes avisa y no dibuja
    Dado un radar con 2 ejes
    Entonces el radar muestra "Se necesitan al menos 3 ejes"

  @borde @cubre:AC-041.4
  Escenario: Una dispersión sin puntos válidos muestra el estado vacío
    Dado una dispersión con un punto de coordenada no finita
    Entonces la dispersión muestra el estado vacío

  @borde @cubre:AC-041.5
  Escenario: El calendario de un año bisiesto tiene 366 días
    Dado un calendario del año 2024
    Entonces el calendario tiene 366 celdas

  @borde @cubre:AC-041.5
  Escenario: El calendario ignora una fecha fuera del año y una inexistente
    Dado un calendario del año 2025 con las fechas "2025-02-29,2024-12-31,2025-05-05"
    Entonces el calendario tiene 1 celdas con dato

  @borde @cubre:AC-041.5 @cubre:AC-070.1
  Escenario: El primer día de la semana depende de la región
    Dado un calendario del año 2025 en la región "us"
    Y un calendario del año 2025 en la región "mx"
    Entonces el primero de enero cae 1 fila más abajo en "us" que en "mx"

  @borde @cubre:AC-041.6
  Escenario: Ocho celdas del mapa de calor conservan su color propio
    Dado un mapa de calor con 8 celdas de color propio
    Entonces el mapa de calor usa 8 colores distintos

  @happy @cubre:AC-041.1 @cubre:AC-041.4
  Escenario: Una dispersión de tres puntos dibuja un punto por cada uno
    Dado una dispersión con 3 puntos
    Entonces la dispersión tiene 3 puntos dibujados
