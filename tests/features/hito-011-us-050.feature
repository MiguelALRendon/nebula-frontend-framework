# language: es
@extraccion-carcasa
Característica: La carcasa y la tabla viven en la librería sin depender de la demo

  @error @cubre:AC-050.2
  Escenario: Un import de la demo dentro de la librería se detecta
    Dado una fuente de la librería que importa "../../apps/demo/src/data/mock"
    Entonces la comprobación de aislamiento la marca como acoplada

  @borde @cubre:AC-050.1
  Escenario: Falta uno de los cinco componentes en el índice
    Dado un índice de la librería sin "NebulaTable"
    Entonces se informa que falta "NebulaTable"

  @borde @cubre:AC-050.2
  Escenario: Ninguna fuente de la librería depende de la demo
    Dado las fuentes de la librería
    Entonces ninguna está acoplada a la demo

  @happy @cubre:AC-050.1
  Escenario: Los cinco componentes están en la librería
    Dado el índice de la librería
    Entonces no falta ningún componente
    Y cada componente tiene su archivo
