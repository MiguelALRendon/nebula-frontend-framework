# language: es
@mascaras
Característica: Entradas con máscara y de contraseña

  @error @cubre:AC-004.1
  Escenario: Las letras no entran en una máscara de teléfono
    Dado un campo con máscara "phone" en la región "mx"
    Cuando se escribe "55abc12" en el campo con máscara
    Entonces el campo con máscara muestra "551-2"

  @borde @cubre:AC-004.1
  Escenario: Un texto más largo que la máscara se recorta
    Dado un campo con máscara "phone" en la región "mx"
    Cuando se escribe "55123456789999" en el campo con máscara
    Entonces el campo con máscara muestra "551-234-5678"

  @error @cubre:AC-004.1
  Escenario: Una CLABE con dígito verificador incorrecto se rechaza
    Dado un campo con máscara "clabe" en la región "mx"
    Cuando se escribe "032180000118359718" en el campo con máscara y se sale
    Entonces el campo con máscara avisa "El dígito verificador no coincide."
    Y el campo con máscara emite validación inválida por "checkDigit"

  @error @cubre:AC-004.1
  Escenario: Un RFC incompleto se rechaza
    Dado un campo con máscara "rfc" en la región "mx"
    Cuando se escribe "abc68052" en el campo con máscara y se sale
    Entonces el campo con máscara avisa "Completa el formato."

  @borde @cubre:AC-004.1
  Escenario: Un campo vacío es válido
    Dado un campo con máscara "phone" en la región "mx"
    Cuando se sale del campo con máscara sin escribir
    Entonces el campo con máscara emite validación válida

  @borde @cubre:AC-004.2
  Escenario: Con el formato de Estados Unidos cambia la máscara del teléfono
    Dado un campo con máscara "phone" en la región "us"
    Cuando se escribe "5512345678" en el campo con máscara
    Entonces el campo con máscara muestra "(551) 234-5678"

  @borde @cubre:AC-004.2
  Escenario: Un formato añadido por configuración aplica su máscara
    Dado una región de prueba "test-fr" con teléfono "## ## ## ## ##"
    Y un campo con máscara "phone" en la región "test-fr"
    Cuando se escribe "0612345678" en el campo con máscara
    Entonces el campo con máscara muestra "06 12 34 56 78"

  @borde @cubre:AC-004.3
  Escenario: Una contraseña de la lista común es muy débil
    Dado una contraseña "Password1" con el indicador de fortaleza
    Entonces la fortaleza mostrada es "Fortaleza: Muy débil"

  @borde @cubre:AC-004.3
  Escenario: El ojo alterna entre oculta y visible
    Dado una contraseña "Abcd1234" con el indicador de fortaleza
    Cuando se pulsa el ojo
    Entonces el campo de contraseña es de tipo "text"
    Cuando se pulsa el ojo
    Entonces el campo de contraseña es de tipo "password"

  @borde @cubre:AC-004.4
  Escenario: El aviso de la máscara sale del diccionario en inglés
    Dado un campo con máscara en inglés "phone" con el valor "55"
    Cuando se sale del campo con máscara sin escribir
    Entonces el campo con máscara avisa "Complete the format."

  @borde @cubre:AC-004.4
  Escenario: Un color quemado en el indicador de fortaleza se detecta
    Dado el estilo del componente "NebulaPasswordInput" con la declaración añadida "background: #ff0000"
    Entonces la revisión de estilos reporta 1 hallazgo

  @borde @cubre:AC-004.4
  Escenario: Los estilos de los dos componentes usan solo variables de tokens
    Dado los componentes "NebulaMaskedInput,NebulaPasswordInput"
    Entonces la revisión de estilos no reporta hallazgos en ninguno

  @borde @cubre:AC-004.4
  Escenario: Los registros de validación de los dos componentes están completos
    Dado los registros de validación de "NebulaMaskedInput,NebulaPasswordInput"
    Entonces ningún registro tiene criterios sin resolver

  @happy @cubre:AC-004.1 @cubre:AC-004.2 @cubre:AC-004.3
  Escenario: Capturar un teléfono y una contraseña con su fortaleza
    Dado un campo con máscara "phone" en la región "mx"
    Cuando se escribe "5512345678" en el campo con máscara y se sale
    Entonces el campo con máscara muestra "551-234-5678"
    Y el campo con máscara emite validación válida
    Dado una contraseña "Tr0ub4dor&3xyz" con el indicador de fortaleza
    Entonces la fortaleza mostrada es "Fortaleza: Excelente"
