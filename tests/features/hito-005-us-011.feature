# language: es
@carga
Característica: Carga de archivos

  @borde @cubre:AC-011.1
  Escenario: Un archivo de 0 bytes se acepta
    Dado una zona de carga con tipos ".pdf" y tamaño máximo 1024
    Cuando se sueltan los archivos "vacio.pdf:0"
    Entonces la zona de carga eligió "vacio.pdf"

  @borde @cubre:AC-011.1
  Escenario: Una extensión doble se juzga por la última
    Dado una zona de carga con tipos ".pdf" y tamaño máximo 1024
    Cuando se sueltan los archivos "factura.pdf.exe:10,reporte.tar.pdf:10"
    Entonces la zona de carga eligió "reporte.tar.pdf"
    Y la zona de carga rechazó "factura.pdf.exe" por "type"

  @borde @cubre:AC-011.1
  Escenario: Exactamente el tamaño máximo pasa y un byte más se rechaza
    Dado una zona de carga con tipos ".pdf" y tamaño máximo 1024
    Cuando se sueltan los archivos "justo.pdf:1024,grande.pdf:1025"
    Entonces la zona de carga eligió "justo.pdf"
    Y la zona de carga rechazó "grande.pdf" por "size"

  @borde @cubre:AC-011.1
  Escenario: Una carpeta soltada se trata como el archivo que entrega el navegador
    Dado una zona de carga sin límites
    Cuando se suelta la carpeta "documentos"
    Entonces la zona de carga eligió "documentos"

  @error @cubre:AC-011.2
  Escenario: Sin zona de arrastre no hay donde soltar y queda el botón
    Dado una zona de carga sin arrastre
    Entonces la zona de carga no ofrece zona de arrastre
    Y la zona de carga ofrece el botón "Elegir archivos"

  @borde @cubre:AC-011.2
  Escenario: Sin selección múltiple el segundo archivo se rechaza
    Dado una zona de carga de un solo archivo
    Cuando se sueltan los archivos "a.pdf:1,b.pdf:1"
    Entonces la zona de carga eligió "a.pdf"
    Y la zona de carga rechazó "b.pdf" por "count"

  @borde @cubre:AC-011.3
  Escenario: Elegir, rechazar y quitar no usan la red ni el almacenamiento
    Dado una zona de carga con tipos ".pdf" y tamaño máximo 1024
    Y se vigila la red de la zona de carga
    Cuando se sueltan los archivos "a.pdf:10,b.png:10"
    Entonces la zona de carga no llamó a la red ni al almacenamiento

  @borde @cubre:AC-011.4
  Escenario: Los estilos usan solo tokens y el registro está completo
    Dado los componentes "NebulaFileUpload"
    Entonces la revisión de estilos no reporta hallazgos en ninguno
    Dado los registros de validación de "NebulaFileUpload"
    Entonces ningún registro tiene criterios sin resolver

  @happy @cubre:AC-011.1 @cubre:AC-011.2 @cubre:AC-011.3
  Escenario: Soltar un PDF permitido
    Dado una zona de carga con tipos ".pdf" y tamaño máximo 1024
    Cuando se sueltan los archivos "contrato.pdf:512"
    Entonces la zona de carga eligió "contrato.pdf"
