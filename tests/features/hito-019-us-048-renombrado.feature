# language: es
@renombrado-us048
Característica: Renombrado de los componentes existentes al prefijo Nebula

  @borde @cubre:AC-048.1
  Escenario: El nombre viejo ya no se exporta
    Dado el índice público de la librería
    Entonces el índice no exporta "NButton"
    Y el índice no exporta "GlassMenu"
    Y el índice no exporta "Sparkline"
    Y el índice no exporta "NModal"

  @borde @cubre:AC-048.1
  Escenario: NebulaProvider conserva su nombre
    Dado el índice público de la librería
    Entonces el índice exporta "NebulaProvider"

  @happy @cubre:AC-048.1
  Escenario: Cada nombre Nebula se importa desde el índice
    Dado el índice público de la librería
    Entonces el índice exporta los 24 nombres con prefijo Nebula
