# language: es
Característica: Densidad cómoda y compacta con objetivo táctil mínimo

  @borde @cubre:AC-051.2
  Escenario: Una altura compacta menor de 24 px se rechaza
    Dado la hoja de tokens con "--h-control-sm" compacto en "23px"
    Cuando se auditan los objetivos táctiles
    Entonces la auditoría rechaza "compact --h-control-sm"

  @borde @cubre:AC-051.2
  Escenario: Los tokens publicados respetan el mínimo en ambos modos
    Dado la hoja de tokens publicada
    Cuando se auditan los objetivos táctiles
    Entonces la auditoría no rechaza ningún token

  @error @cubre:AC-051.4
  Escenario: Declarar 44 px como mínimo táctil se detecta
    Dado la hoja de tokens con "--tap" compacto en "44px"
    Cuando se buscan exigencias de 44 px
    Entonces se señala la declaración "--tap"

  @borde @cubre:AC-051.4
  Escenario: La hoja publicada fija el objetivo táctil en 24 px sin exigir 44 px
    Dado la hoja de tokens publicada
    Cuando se buscan exigencias de 44 px
    Entonces no se señala ninguna declaración
    Y el token "--tap" vale "24px" en ambos modos

  @error @cubre:AC-051.1
  Escenario: Un modo de densidad inválido cae a cómodo
    Dado una preferencia guardada "enorme"
    Cuando se inicializa la densidad pidiendo "compact"
    Entonces la densidad activa es "comfortable"

  @error @cubre:AC-051.1
  Escenario: Un almacenamiento que lanza no impide elegir densidad
    Dado un almacenamiento que lanza errores
    Cuando se inicializa la densidad pidiendo "compact"
    Entonces la densidad activa es "compact"

  @borde @cubre:AC-051.1
  Escenario: Aplicar la densidad sin documento no falla
    Dado un entorno sin documento
    Cuando se aplica la densidad
    Entonces no se produce ningún error

  @borde @cubre:AC-051.1
  Escenario: Sin atributo rige el modo cómodo
    Dado la hoja de tokens publicada
    Cuando se leen los tokens sin atributo de densidad
    Entonces "--h-control" vale "44px"
    Y "--density" vale "comfortable"

  @happy @cubre:AC-051.1
  Escenario: El modo compacto reduce alturas, espaciados y filas
    Dado la hoja de tokens publicada
    Cuando se comparan los modos compacto y cómodo
    Entonces cada altura, espaciado y fila es menor en compacto
