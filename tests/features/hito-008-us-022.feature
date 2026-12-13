# language: es
@vacio-y-reorden
Característica: Estado vacío y lista reordenable

  @borde @cubre:AC-022.2
  Escenario: Subir el primero no cambia el orden
    Dado una lista reordenable de 3 pasos
    Cuando se pulsa subir en el paso "1"
    Entonces la lista no avisa un orden nuevo

  @borde @cubre:AC-022.2
  Escenario: Escape devuelve la posición original
    Dado una lista reordenable de 3 pasos
    Cuando se toma el paso "1", se baja y se pulsa Escape
    Entonces el orden pintado es "1,2,3"

  @borde @cubre:AC-022.2
  Escenario: Una lista de un elemento no tiene a dónde moverlo
    Dado una lista reordenable de 1 pasos
    Cuando se pulsa bajar en el paso "1"
    Entonces la lista no avisa un orden nuevo

  @borde @cubre:AC-022.2
  Escenario: Un puntero cancelado a mitad del arrastre no reordena
    Dado una lista reordenable de 3 pasos
    Cuando se arrastra el paso "1" y el puntero se cancela
    Entonces el orden pintado es "1,2,3"

  @borde @cubre:AC-022.1
  Escenario: Una lista sin elementos muestra el estado vacío
    Dado una lista reordenable de 0 pasos
    Entonces se ve el estado vacío con su ilustración oculta al lector

  @borde @cubre:AC-022.3
  Escenario: Un contenido que no cabe en móvil se abre a pantalla completa
    Dado una lista reordenable en móvil cuyo contenido no cabe
    Cuando se pide reordenar la lista
    Entonces la lista se abre a pantalla completa

  @happy @cubre:AC-022.2
  Escenario: Reordenar un paso con el teclado
    Dado una lista reordenable de 3 pasos
    Cuando se toma el paso "1", se baja y se suelta
    Entonces la lista avisa el orden "2,1,3"
