# language: es
@declarativo
Característica: Formulario declarativo

  @borde @cubre:AC-012.1
  Escenario: Un esquema vacío no falla
    Dado un formulario declarativo sin secciones
    Cuando se envía el formulario declarativo
    Entonces el formulario declarativo envía un modelo vacío

  @error @cubre:AC-012.1
  Escenario: Un obligatorio vacío impide enviar
    Dado un formulario declarativo con un campo obligatorio y el valor ""
    Cuando se envía el formulario declarativo
    Entonces el formulario declarativo no emite "submit"
    Y el formulario declarativo señala "Este campo es obligatorio."

  @borde @cubre:AC-012.1 @cubre:AC-012.2
  Escenario: Solo espacios no cumplen un obligatorio con saneo
    Dado un formulario declarativo con un campo obligatorio y el valor "   "
    Cuando se envía el formulario declarativo
    Entonces el formulario declarativo no emite "submit"

  @borde @cubre:AC-012.1
  Esquema del escenario: La longitud máxima admite el límite y rechaza uno más
    Dado un formulario declarativo con un máximo de 3 caracteres y el valor "<valor>"
    Cuando se envía el formulario declarativo
    Entonces el formulario declarativo emite "<evento>"

    Ejemplos:
      | valor | evento  |
      | abc   | submit  |
      | abcd  | invalid |

  @borde @cubre:AC-012.2
  Esquema del escenario: El HTML se sanea salvo que se desactive
    Dado un formulario declarativo con saneo "<saneo>" y el valor "<b>x</b>"
    Cuando se envía el formulario declarativo
    Entonces el formulario declarativo envía el nombre "<enviado>"

    Ejemplos:
      | saneo       | enviado  |
      | activado    | x        |
      | desactivado | <b>x</b> |

  @borde @cubre:AC-012.3
  Escenario: Los estilos usan solo tokens y el registro está completo
    Dado los componentes "NebulaForm"
    Entonces la revisión de estilos no reporta hallazgos en ninguno
    Dado los registros de validación de "NebulaForm"
    Entonces ningún registro tiene criterios sin resolver

  @happy @cubre:AC-012.1 @cubre:AC-012.2
  Escenario: Capturar y enviar un formulario por secciones
    Dado un formulario declarativo de dos secciones
    Cuando se escribe " Ana " en "Nombre"
    Y se escribe "12.5" en "Importe"
    Y se envía el formulario declarativo
    Entonces el formulario declarativo envía el nombre "Ana"
    Y el formulario declarativo envía el importe 12.5
