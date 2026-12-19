# language: es
@editores-us062
Característica: Editor de texto enriquecido y editor de flujos

  @error @cubre:AC-062.1
  Escenario: El HTML con script y manejadores llega saneado al editor
    Dado un editor de texto con el contenido "<p onclick=x>hola</p><script>alert(1)</script>"
    Entonces el editor recibió el contenido "<p>hola</p>"

  @error @cubre:AC-062.1
  Escenario: Un enlace javascript: se rechaza y se reporta
    Dado un editor de texto con el contenido "<p>texto</p>"
    Cuando se escribe la dirección "javascript:alert(1)" en la fila de enlace y se aplica
    Entonces el editor reporta el error "invalid-link"
    Y el editor no creó ningún enlace

  @borde @cubre:AC-062.1
  Escenario: Un editor deshabilitado no admite edición
    Dado un editor de texto deshabilitado
    Entonces el editor no es editable
    Y los botones de la barra están deshabilitados

  @borde @cubre:AC-062.1
  Escenario: Un enlace https válido se aplica
    Dado un editor de texto con el contenido "<p>texto</p>"
    Cuando se escribe la dirección "https://example.com" en la fila de enlace y se aplica
    Entonces el editor creó el enlace "https://example.com"

  @borde @cubre:AC-062.2
  Escenario: Una arista de un nodo consigo mismo se rechaza
    Dado un editor de flujos con los nodos "a" y "b"
    Cuando se conecta el nodo "a" con el nodo "a"
    Entonces el flujo reporta el error "invalid-edge"
    Y el flujo no emitió cambios

  @error @cubre:AC-062.2
  Escenario: Una arista a un nodo inexistente se rechaza
    Dado un editor de flujos con los nodos "a" y "b"
    Cuando se conecta el nodo "a" con el nodo "fantasma"
    Entonces el flujo reporta el error "invalid-edge"
    Y el flujo no emitió cambios

  @borde @cubre:AC-062.2
  Escenario: Una arista duplicada se rechaza
    Dado un editor de flujos con los nodos "a" y "b" conectados
    Cuando se conecta el nodo "a" con el nodo "b"
    Entonces el flujo reporta el error "invalid-edge"
    Y el flujo no emitió cambios

  @borde @cubre:AC-062.2
  Escenario: Borrar un nodo borra sus aristas
    Dado un editor de flujos con los nodos "a" y "b" conectados
    Cuando se pulsa Supr sobre el nodo "a"
    Entonces el flujo emitió 1 nodos y 0 aristas

  @borde @cubre:AC-062.2
  Escenario: Se añade un nodo con un id único
    Dado un editor de flujos con los nodos "a" y "b"
    Cuando se pulsa el botón "Añadir nodo"
    Entonces el flujo emitió 3 nodos y 0 aristas

  @borde @cubre:AC-062.3
  Escenario: Importar solo el botón no arrastra Tiptap ni Vue Flow
    Dado el módulo del botón importado sin montar
    Entonces las fuentes alcanzables desde el botón no mencionan Tiptap ni Vue Flow

  @error @cubre:AC-062.3
  Escenario: Si la biblioteca del editor no carga se muestra una alerta
    Dado un editor de texto cuya biblioteca no carga
    Entonces el editor muestra la alerta "No se pudo cargar el editor de texto"

  @error @cubre:AC-062.3
  Escenario: Si la biblioteca del flujo no carga se muestra una alerta
    Dado un editor de flujos cuya biblioteca no carga
    Entonces el flujo muestra la alerta "No se pudo cargar el editor de flujos"

  @borde @cubre:AC-062.4
  Escenario: Los textos salen en inglés
    Dado un editor de texto en inglés
    Entonces el botón de negrita se llama "Bold"
    Y un editor de flujos en inglés tiene el botón "Add node"

  @happy @cubre:AC-062.1 @cubre:AC-062.2 @cubre:AC-062.4
  Escenario: Se aplica negrita, y se mueve y conecta un nodo sin arrastrar
    Dado un editor de texto con el contenido "<p>texto</p>"
    Cuando se pulsa el botón de negrita
    Entonces el editor ejecutó el comando de negrita
    Dado un editor de flujos con los nodos "a" y "b"
    Cuando se elige el nodo "a" y se pulsa "Mover a la derecha"
    Y se pulsa "Conectar" y se hace clic en el nodo "b"
    Entonces el flujo emitió la arista de "a" a "b"
