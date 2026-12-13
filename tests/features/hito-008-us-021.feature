# language: es
@seleccion-y-transferencia
Característica: Selección en árbol y transferencia

  @borde @cubre:AC-021.1
  Escenario: Elegir un nodo padre sin hijos cargados no los carga
    Dado un selector de cuentas con carga diferida
    Cuando se abre el selector y se elige la cuenta "4"
    Entonces el selector avisa la cuenta "4" sin haber cargado hijos

  @borde @cubre:AC-021.1
  Escenario: Escape cierra el selector sin elegir
    Dado un selector de cuentas con carga diferida
    Cuando se abre el selector y se pulsa Escape
    Entonces el selector queda cerrado sin avisar

  @borde @cubre:AC-021.2
  Escenario: Un elemento deshabilitado no se mueve
    Dado una asignación de roles con "root" deshabilitado
    Cuando se mueve todo a asignados
    Entonces "root" sigue en disponibles

  @borde @cubre:AC-021.2
  Escenario: Sin nada seleccionado no se puede mover
    Dado una asignación de roles con "root" deshabilitado
    Entonces mover la selección está deshabilitado

  @borde @cubre:AC-021.4
  Escenario: Subir el primer asignado no es posible
    Dado una asignación con "ventas" y "compras" asignados
    Cuando se selecciona el asignado "ventas"
    Entonces subir el elemento está deshabilitado

  @borde @cubre:AC-021.3
  Escenario: Los botones de solo icono tienen etiqueta
    Dado una asignación de roles con "root" deshabilitado
    Entonces cada botón de la asignación tiene etiqueta

  @happy @cubre:AC-021.2 @cubre:AC-021.4
  Escenario: Asignar dos roles y cambiar su orden
    Dado una asignación con "ventas" y "compras" asignados
    Cuando se selecciona el asignado "ventas"
    Y se baja el elemento seleccionado
    Entonces los roles asignados son "compras,ventas"
