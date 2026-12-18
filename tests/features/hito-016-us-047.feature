# language: es
@layout-us047
Característica: Separador, disposición, zona desplazable y atajos

  @borde @cubre:AC-047.2
  Escenario: Un gap fuera de rango se acota a los tokens de espaciado
    Dado una pila con gap 12
    Entonces el gap de la pila es "var(--sp-9)"

  @borde @cubre:AC-047.2
  Escenario: Un gap no numérico usa el valor por defecto
    Dado una pila con gap "x"
    Entonces el gap de la pila es "var(--sp-4)"

  @borde @cubre:AC-047.3
  Escenario: Sin desbordamiento no hay sombras
    Dado una zona desplazable de 100 px de contenido en 100 px visibles
    Entonces la zona muestra 0 sombras

  @borde @cubre:AC-047.4
  Escenario: Unas teclas vacías no pintan ninguna tecla
    Dado un atajo sin teclas
    Entonces no se pinta ninguna tecla

  @borde @cubre:AC-047.1
  Escenario: Un divisor sin etiqueta no tiene texto ni nombre
    Dado un divisor sin etiqueta
    Entonces el divisor no tiene texto ni nombre accesible

  @happy @cubre:AC-047.1 @cubre:AC-047.2 @cubre:AC-047.3 @cubre:AC-047.4
  Escenario: Las piezas de disposición se componen con espaciado de tokens, sombras y atajos legibles
    Dado un divisor vertical con etiqueta "Ahora"
    Y una rejilla de 3 columnas
    Y una zona desplazable de 500 px de contenido en 100 px visibles
    Y un atajo con las teclas "Ctrl,K"
    Entonces el divisor es vertical y se llama "Ahora"
    Y la rejilla usa "repeat(3, minmax(0, 1fr))"
    Y la zona muestra 1 sombras
    Y el atajo tiene 2 teclas y se lee "Control"
