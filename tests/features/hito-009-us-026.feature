# language: es
@pestanas
Característica: Pestañas de trabajo

  @borde @cubre:AC-026.1
  Escenario: La única pestaña no cerrable no se puede cerrar
    Dado una tira de pestañas con una sola pestaña no cerrable
    Cuando se pulsa Supr en la pestaña "Inicio"
    Entonces la tira muestra las pestañas "Inicio"

  @borde @cubre:AC-026.1
  Escenario: Cerrar una madre con hijas las arrastra
    Dado una tira de pestañas con el grupo "Proyectos" y la activa "Atlas"
    Cuando se pulsa Supr en la pestaña "Proyectos"
    Entonces la tira muestra las pestañas "Inicio, Clientes"
    Y la pestaña activa de la tira es "Inicio"

  @borde @cubre:AC-026.1
  Escenario: Cerrar las demás con una hija activa conserva a su madre
    Dado una tira de pestañas con el grupo "Proyectos" y la activa "Atlas"
    Cuando en el menú de la pestaña "Atlas" se elige "Cerrar las demás"
    Entonces la tira muestra las pestañas "Inicio, Proyectos, Atlas"
    Y la pestaña activa de la tira es "Atlas"

  @borde @cubre:AC-026.1
  Escenario: Colapsar un grupo con la hija activa activa a la madre
    Dado una tira de pestañas con el grupo "Proyectos" y la activa "Atlas"
    Cuando se colapsa el grupo de detalles
    Entonces la tira muestra las pestañas "Inicio, Proyectos, Clientes"
    Y la pestaña activa de la tira es "Proyectos"

  @borde @cubre:AC-026.2
  Escenario: Con treinta pestañas la lista completa sigue disponible
    Dado una tira de pestañas con 30 pestañas
    Cuando se abre la lista de todas las pestañas
    Entonces la lista de pestañas ofrece 30 entradas

  @happy @cubre:AC-026.1
  Escenario: Pestañas de trabajo con grupo ligado a su lista madre
    Dado una tira de pestañas con el grupo "Proyectos" y la activa "Proyectos"
    Cuando se pulsa ArrowRight en la pestaña "Proyectos"
    Entonces la pestaña activa de la tira es "Atlas"
    Y la pestaña "Proyectos" describe "1 detalle abierto"
