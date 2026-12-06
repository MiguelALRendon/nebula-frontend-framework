# language: es
@numericas
Característica: Entradas numéricas, de importe y de porcentaje

  @error @cubre:AC-003.1
  Escenario: Un texto no numérico se rechaza y se restaura el último valor
    Dado un campo numérico con el valor 5
    Cuando se escribe "abc" y se confirma
    Entonces el campo numérico muestra "5" y avisa "Escribe un número válido."
    Y el campo numérico no emite ningún valor

  @error @cubre:AC-003.1
  Escenario: La notación exponencial se rechaza
    Dado un campo numérico con el valor 5
    Cuando se escribe "1e9" y se confirma
    Entonces el campo numérico muestra "5" y avisa "Escribe un número válido."

  @borde @cubre:AC-003.1
  Escenario: El formato alemán se rechaza en la región de México
    Dado un campo numérico con el valor 5
    Cuando se escribe "1.234,5" y se confirma
    Entonces el campo numérico muestra "5" y avisa "Escribe un número válido."

  @borde @cubre:AC-003.1
  Escenario: Menos cero emite cero
    Dado un campo numérico con el valor 5
    Cuando se escribe "-0" y se confirma
    Entonces el campo numérico emite 0

  @borde @cubre:AC-003.1
  Escenario: Vaciar el campo emite nulo
    Dado un campo numérico con el valor 5
    Cuando se escribe "" y se confirma
    Entonces el campo numérico emite nulo

  @borde @cubre:AC-003.1
  Escenario: Al llegar al máximo el botón más se deshabilita
    Dado un campo numérico de 0 a 3 con paso 1 en 0
    Cuando se pulsa más 4 veces
    Entonces el campo numérico emite 3
    Y el botón más está deshabilitado

  @borde @cubre:AC-003.1
  Escenario: El formato regional de prueba se interpreta en el campo numérico
    Dado una región de prueba "test-de" con separadores alemanes para cifras
    Y un campo numérico en la región "test-de" con el valor 5
    Cuando se escribe "1.234,5" y se confirma
    Entonces el campo numérico emite 1234.5

  @borde @cubre:AC-003.2
  Escenario: Un importe sin permitir negativos descarta el signo
    Dado un campo de importe sin negativos
    Cuando se escribe "-50" en el importe y se confirma
    Entonces el importe emite 50

  @borde @cubre:AC-003.2
  Escenario: Un importe negativo se muestra con signo menos
    Dado un campo de importe con el valor -1234.5
    Entonces el importe muestra "-$1,234.50"

  @borde @cubre:AC-003.3
  Escenario: Un porcentaje por encima del máximo se recorta a cien
    Dado un campo de porcentaje con el valor 10
    Cuando se escribe "150" en el porcentaje y se confirma
    Entonces el porcentaje emite 100

  @borde @cubre:AC-003.3
  Escenario: Con paso medio la flecha arriba suma medio punto
    Dado un campo de porcentaje con el valor 10 y paso 0.5
    Cuando se pulsa la flecha arriba en el porcentaje
    Entonces el porcentaje emite 10.5

  @borde @cubre:AC-003.4
  Escenario: El aviso de texto inválido sale del diccionario en inglés
    Dado un campo numérico en inglés con el valor 5
    Cuando se escribe "abc" y se confirma
    Entonces el campo numérico muestra "5" y avisa "Enter a valid number."

  @borde @cubre:AC-003.4
  Escenario: Un radio quemado en el estilo del campo numérico se detecta
    Dado el estilo del componente "NebulaNumberInput" con la declaración añadida "border-radius: 12px"
    Entonces la revisión de estilos reporta 1 hallazgo

  @borde @cubre:AC-003.4
  Escenario: Los estilos de los tres componentes usan solo variables de tokens
    Dado los componentes "NebulaNumberInput,NebulaCurrencyInput,NebulaPercentInput"
    Entonces la revisión de estilos no reporta hallazgos en ninguno

  @borde @cubre:AC-003.4
  Escenario: Los registros de validación de los tres componentes están completos
    Dado los registros de validación de "NebulaNumberInput,NebulaCurrencyInput,NebulaPercentInput"
    Entonces ningún registro tiene criterios sin resolver

  @happy @cubre:AC-003.1 @cubre:AC-003.2 @cubre:AC-003.3
  Escenario: Capturar una cantidad, un importe y un porcentaje con formato
    Dado un campo numérico con el valor 5
    Cuando se escribe "1,234.5" y se confirma
    Entonces el campo numérico emite 1234.5
    Dado un campo de importe con el valor 0
    Cuando se escribe "1,234.5" en el importe y se confirma
    Entonces el importe muestra "$1,234.50"
    Dado un campo de porcentaje con el valor 10
    Cuando se escribe "45" en el porcentaje y se confirma
    Entonces el porcentaje emite 45
