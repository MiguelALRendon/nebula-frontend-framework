# language: es
@arbol
Característica: Árbol expandible

  @borde @cubre:AC-020.1
  Escenario: Un nodo deshabilitado no se selecciona
    Dado un plan de cuentas con la cuenta "3" deshabilitada
    Cuando se hace clic en la cuenta "3"
    Entonces el plan de cuentas no avisa selección

  @borde @cubre:AC-020.1
  Escenario: La carga que falla deja el nodo contraído
    Dado un plan de cuentas diferido cuya primera carga falla
    Cuando se expande la cuenta "4"
    Entonces la cuenta "4" queda contraída con el error de carga

  @borde @cubre:AC-020.1
  Escenario: Un árbol vacío lo dice
    Dado un plan de cuentas sin nodos
    Entonces el plan de cuentas dice "Sin nodos"

  @borde @cubre:AC-020.1
  Escenario: Flecha izquierda en la raíz contraída no hace nada
    Dado un plan de cuentas con la cuenta "3" deshabilitada
    Cuando se pulsa "ArrowLeft" en la cuenta "1"
    Entonces el plan de cuentas no cambia la expansión

  @happy @cubre:AC-020.1
  Escenario: Expandir y elegir una subcuenta con el teclado
    Dado un plan de cuentas con la cuenta "3" deshabilitada
    Cuando se pulsa "ArrowRight" en la cuenta "1"
    Y se pulsa "Enter" en la cuenta "11"
    Entonces la cuenta elegida es "11"
