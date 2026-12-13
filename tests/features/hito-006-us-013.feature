# language: es
@formulario
Característica: Campo, sección y campo de solo lectura

  @borde @cubre:AC-013.1
  Escenario: Un error vacío no marca el control ni crea una alerta
    Dado un campo de formulario "Nombre" con un control "input" y el error ""
    Entonces el control del campo no queda marcado como inválido
    Y el campo de formulario no muestra ninguna alerta

  @borde @cubre:AC-013.1
  Esquema del escenario: Cualquier control del slot queda asociado a la etiqueta y al error
    Dado un campo de formulario "Nombre" con un control "<control>" y el error "Falta"
    Entonces el control del campo está asociado a la etiqueta
    Y el control del campo queda descrito por el texto "Falta"

    Ejemplos:
      | control |
      | input   |
      | select  |
      | button  |

  @borde @cubre:AC-013.2
  Esquema del escenario: Las columnas fuera de rango se limitan
    Dada una sección de formulario con <pedidas> columnas
    Entonces la sección usa <usadas> columnas

    Ejemplos:
      | pedidas | usadas |
      | 4       | 3      |
      | 0       | 1      |

  @borde @cubre:AC-013.2
  Escenario: La descripción no se muestra si no se pide
    Dada una sección de formulario con la descripción "Ayuda larga"
    Entonces la sección no muestra descripción

  @borde @cubre:AC-013.3
  Escenario: El valor cero se muestra como cifra y no como vacío
    Dado un campo de solo lectura con el número 0
    Entonces el valor de solo lectura es "0"

  @error @cubre:AC-013.3
  Escenario: Sin valor se muestra el texto de vacío
    Dado un campo de solo lectura sin valor
    Entonces el valor de solo lectura es "Sin valor"

  @borde @cubre:AC-013.4
  Escenario: Los estilos usan solo tokens y el registro está completo
    Dado los componentes "NebulaFormField,NebulaFormSection,NebulaReadonlyField"
    Entonces la revisión de estilos no reporta hallazgos en ninguno
    Dado los registros de validación de "NebulaFormField,NebulaFormSection,NebulaReadonlyField"
    Entonces ningún registro tiene criterios sin resolver

  @happy @cubre:AC-013.1 @cubre:AC-013.2 @cubre:AC-013.3
  Escenario: Capturar y consultar datos dentro de una sección
    Dada una sección "Contacto" de 2 columnas con un campo obligatorio "Nombre" y un dato "Saldo" de 1234.5
    Entonces la sección se llama "Contacto"
    Y el control del campo está asociado a la etiqueta
    Y el valor de solo lectura es "1,234.5"
