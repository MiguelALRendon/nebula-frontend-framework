# language: es
@encabezado-anclas
Característica: Encabezado de página y navegación por anclas

  @borde @cubre:AC-029.1
  Escenario: Un encabezado sin migas, estado ni acciones solo titula
    Dado un encabezado de página "Pedido 1042"
    Entonces el encabezado solo muestra el título "Pedido 1042"

  @borde @cubre:AC-029.1
  Escenario: Un sub-estado desconocido no inventa una insignia
    Dado un encabezado de página con el sub-estado "inventado"
    Entonces el encabezado no muestra insignia

  @borde @cubre:AC-029.2
  Escenario: Un destino que no existe en la página se ignora
    Dado un índice con las secciones "datos,fantasma"
    Entonces el índice solo sigue la sección "datos"

  @borde @cubre:AC-029.2
  Escenario: Con dos secciones visibles gana la primera del índice
    Dado un índice con las secciones "datos,entrega"
    Cuando quedan visibles las secciones "entrega,datos"
    Entonces el índice marca "datos"

  @borde @cubre:AC-029.2
  Escenario: Desmontar el índice deja de observar
    Dado un índice con las secciones "datos,entrega"
    Cuando se desmonta el índice
    Entonces el índice ya no observa la página

  @borde @cubre:AC-029.3
  Escenario: Los textos propios se anuncian en inglés
    Dado el idioma inglés y un encabezado con acciones junto a un índice
    Entonces las acciones se llaman "Screen actions" y el índice "On this page"

  @happy @cubre:AC-029.1 @cubre:AC-029.3
  Escenario: Encabezado completo con estado
    Dado un encabezado de página con migas, acciones y el sub-estado "pagado"
    Entonces el encabezado muestra las migas, las acciones y el estado "Pagado" con icono
