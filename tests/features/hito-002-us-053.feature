# language: es
@estados
Característica: Cifras tabulares y estados sobre cuatro tonos

  @error @cubre:AC-053.2
  Esquema del escenario: Un sub-estado que no está en el catálogo no recibe un tono por defecto
    Cuando se resuelve el sub-estado "<id>"
    Entonces la resolución falla nombrando "<id>"

    Ejemplos:
      | id         |
      | no-existe  |
      | Borrador   |
      | CANCELADO  |
      | en_proceso |
      | __proto__  |
      | toString   |

  @error @cubre:AC-053.2
  Escenario: Un identificador con espacios alrededor no se recorta
    Cuando se resuelve el sub-estado " borrador "
    Entonces la resolución falla nombrando " borrador "

  @error @cubre:AC-053.2
  Esquema del escenario: No se admite un quinto tono
    Cuando el generador registra el estado "erp-quinto" con el tono "<tono>" junto a uno válido
    Entonces el registro se rechaza nombrando "erp-quinto"
    Y ninguno de los dos estados queda registrado

    Ejemplos:
      | tono    |
      | neutral |
      | morado  |
      | Success |

  @error @cubre:AC-053.2
  Escenario: Un sub-estado del catálogo no se puede redefinir
    Cuando el generador registra el estado "cancelado" con el tono "success"
    Entonces el registro se rechaza nombrando "cancelado"
    Y el sub-estado "cancelado" se resuelve con el tono "error"

  @borde @cubre:AC-053.1
  Escenario: Una hoja que deja las cifras sin alinear se rechaza
    Dado la hoja base con las cifras alineadas en "left"
    Cuando se auditan las cifras numéricas
    Entonces la auditoría de cifras señala "text-align"

  @borde @cubre:AC-053.1
  Escenario: Una cifra negativa se alinea a la derecha con cifras tabulares
    Dado una celda con la clase numérica y la cifra "-1234.50"
    Entonces la celda se alinea a la derecha con cifras tabulares

  @borde @cubre:AC-053.2
  Escenario: Borrador es información
    Entonces el sub-estado "borrador" se resuelve con el tono "info"

  @borde @cubre:AC-053.2
  Escenario: Cancelado es error
    Entonces el sub-estado "cancelado" se resuelve con el tono "error"

  @borde @cubre:AC-053.3
  Esquema del escenario: Los tonos se leen con contraste suficiente
    Cuando se mide el contraste de los tonos en el tema "<tema>"
    Entonces todo texto llega a 4.5 y todo icono a 3

    Ejemplos:
      | tema  |
      | light |
      | dark  |

  @happy @cubre:AC-053.3
  Escenario: Cada sub-estado del catálogo se distingue por tono, icono y texto
    Cuando se resuelven todos los sub-estados del catálogo de estados
    Entonces cada uno coincide con su fila en tono, icono, texto en español y texto en inglés
