# language: es
@cascada
Característica: Selección jerárquica por niveles

  @borde @cubre:AC-009.1
  Escenario: Elegir un nodo padre abre su nivel y no emite valor
    Dado un selector jerárquico de país, estado y ciudad
    Cuando se abre el selector jerárquico
    Y se elige "México" en el selector jerárquico
    Entonces el selector jerárquico no emitió nada
    Y el selector jerárquico muestra 2 niveles

  @borde @cubre:AC-009.1
  Escenario: Cambiar de rama vacía los niveles inferiores
    Dado un selector jerárquico de país, estado y ciudad
    Cuando se abre el selector jerárquico
    Y se elige "México" en el selector jerárquico
    Y se elige "Jalisco" en el selector jerárquico
    Y se elige "Canadá" en el selector jerárquico
    Entonces el selector jerárquico muestra 2 niveles
    Y el selector jerárquico no ofrece "Guadalajara"

  @borde @cubre:AC-009.1
  Escenario: Una ruta obsoleta se muestra vacía sin error
    Dado un selector jerárquico con la ruta "mx,jal,borrada"
    Entonces el disparador del selector jerárquico muestra "Seleccionar…"

  @borde @cubre:AC-009.1
  Escenario: Un árbol vacío avisa que no hay opciones
    Dado un selector jerárquico sin opciones
    Cuando se abre el selector jerárquico
    Entonces el selector jerárquico avisa "Sin opciones"

  @borde @cubre:AC-009.1
  Escenario: Un nodo deshabilitado no responde
    Dado un selector jerárquico de país, estado y ciudad
    Cuando se abre el selector jerárquico
    Y se elige "México" en el selector jerárquico
    Y se elige "Sonora" en el selector jerárquico
    Entonces el selector jerárquico muestra 2 niveles
    Y el selector jerárquico no emitió nada

  @borde @cubre:AC-009.2
  Escenario: Los estilos del selector jerárquico usan solo tokens y su registro está completo
    Dado los componentes "NebulaCascader"
    Entonces la revisión de estilos no reporta hallazgos en ninguno
    Dado los registros de validación de "NebulaCascader"
    Entonces ningún registro tiene criterios sin resolver

  @happy @cubre:AC-009.1
  Escenario: Elegir México, Jalisco y Guadalajara
    Dado un selector jerárquico de país, estado y ciudad
    Cuando se abre el selector jerárquico
    Y se elige "México" en el selector jerárquico
    Y se elige "Jalisco" en el selector jerárquico
    Y se elige "Guadalajara" en el selector jerárquico
    Entonces el selector jerárquico emitió la ruta "mx,jal,gdl"
    Y el disparador del selector jerárquico muestra "México / Jalisco / Guadalajara"
