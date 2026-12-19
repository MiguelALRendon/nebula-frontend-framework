# language: es
@tablero-us064
Característica: Tablero de widgets y paleta de comandos

  @error @cubre:AC-064.1
  Escenario: Arrastrar con el modo de edición apagado no mueve nada
    Dado un tablero de widgets en lectura
    Cuando se intenta arrastrar el widget "Ventas" con el puntero
    Entonces el tablero conserva su disposición original

  @error @cubre:AC-064.1
  Escenario: Mover un widget fuera de la rejilla lo deja dentro
    Dado un tablero de widgets en edición
    Cuando se mueve el widget "Ventas" a la columna 15
    Entonces el widget "Ventas" termina en la columna 9

  @borde @cubre:AC-064.1
  Escenario: Cancelar tras mover restaura la disposición
    Dado un tablero de widgets en edición
    Cuando se mueve el widget "Ventas" con la flecha derecha
    Y se cancela la edición del tablero
    Entonces el tablero conserva su disposición original

  @borde @cubre:AC-064.1
  Escenario: Los widgets encimados se empujan hacia abajo
    Dado un tablero de widgets en edición
    Cuando se mueve el widget "Gastos" con la flecha izquierda
    Entonces ningún widget del tablero se solapa con otro

  @borde @cubre:AC-064.1
  Escenario: Guardar emite la disposición nueva
    Dado un tablero de widgets en edición
    Cuando se mueve el widget "Ventas" con la flecha derecha
    Y se guarda la disposición del tablero
    Entonces el tablero emitió una disposición guardada
    Y el tablero ya no está en edición

  @error @cubre:AC-064.2
  Escenario: Buscar un registro de negocio no devuelve resultados
    Dado una paleta de comandos abierta
    Cuando se escribe "Acme Corporation" en la paleta
    Entonces la paleta muestra "Sin resultados"
    Y la paleta no lista ninguna opción

  @borde @cubre:AC-064.2
  Escenario: Con texto vacío la paleta lista módulos y acciones
    Dado una paleta de comandos abierta
    Entonces la paleta lista 3 opciones

  @borde @cubre:AC-064.2
  Escenario: Un módulo deshabilitado no se ofrece
    Dado una paleta de comandos abierta
    Cuando se escribe "Bloqueado" en la paleta
    Entonces la paleta no lista ninguna opción

  @borde @cubre:AC-064.2
  Escenario: Ctrl+K abre la paleta y Escape la cierra
    Dado una paleta de comandos cerrada
    Cuando se pulsa Ctrl+K
    Entonces la paleta está abierta
    Cuando se pulsa Escape
    Entonces la paleta está cerrada

  @happy @cubre:AC-064.1 @cubre:AC-064.2
  Escenario: Elegir un módulo con el teclado emite su selección
    Dado una paleta de comandos abierta
    Cuando se pulsa flecha abajo y Intro en la paleta
    Entonces la paleta emitió el módulo "Tareas"
