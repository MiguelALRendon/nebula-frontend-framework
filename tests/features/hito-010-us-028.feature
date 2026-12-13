# language: es
@menus-enlaces
Característica: Menú desplegable, botón dividido y enlace

  @borde @cubre:AC-028.1
  Escenario: Un menú sin elementos no se abre
    Dado un menú desplegable sin elementos
    Cuando se activa el menú desplegable 1
    Entonces no hay menú abierto

  @borde @cubre:AC-028.1
  Escenario: Escape cierra y devuelve el foco
    Dado un menú desplegable con "Duplicar"
    Cuando se activa el menú desplegable 1
    Y se pulsa Escape en el menú
    Entonces no hay menú abierto
    Y el foco está en el menú desplegable 1

  @borde @cubre:AC-028.1
  Escenario: Abrir otro menú cierra el primero
    Dado dos menús desplegables
    Cuando se activa el menú desplegable 1
    Y se activa el menú desplegable 2
    Entonces solo el menú desplegable 2 está expandido

  @borde @cubre:AC-028.2
  Escenario: Un botón dividido deshabilitado no actúa ni abre
    Dado un botón dividido deshabilitado
    Cuando se activan sus dos segmentos
    Entonces no hay menú abierto
    Y el botón dividido no avisa la acción principal

  @borde @cubre:AC-028.3
  Escenario: Un destino ejecutable no se marca externo
    Dado un enlace a "javascript:alert(1)"
    Entonces el enlace no tiene destino ni indicador externo

  @borde @cubre:AC-028.4
  Escenario: El chevron se anuncia en inglés
    Dado un botón dividido en inglés
    Entonces el segmento de menú se llama "More options"

  @happy @cubre:AC-028.2
  Escenario: Elegir una alternativa sin disparar la principal
    Dado un botón dividido con la alternativa "Guardar como"
    Cuando se elige la alternativa "Guardar como"
    Entonces se ejecuta la alternativa
    Y el botón dividido no avisa la acción principal
