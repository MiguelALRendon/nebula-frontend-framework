# language: es
@tablas-us063
Característica: Tablas virtualizada, dinámica y de renglones editables

  @error @cubre:AC-063.1
  Escenario: Diez mil filas no colapsan el DOM
    Dado una tabla virtualizada con 10000 filas
    Entonces la tabla virtualizada pinta como máximo 20 filas de datos
    Y la tabla virtualizada declara 10001 filas en total

  @error @cubre:AC-063.1
  Escenario: Cien mil filas siguen acotadas
    Dado una tabla virtualizada con 100000 filas
    Entonces la tabla virtualizada pinta como máximo 20 filas de datos

  @borde @cubre:AC-063.1
  Escenario: Una tabla virtualizada sin filas muestra el estado vacío
    Dado una tabla virtualizada con 0 filas
    Entonces la tabla virtualizada muestra el texto "Sin resultados"

  @error @cubre:AC-063.1
  Escenario: Los datos hostiles no producen NaN ni ejecutan marcado
    Dado una tabla virtualizada con datos hostiles
    Entonces la tabla virtualizada no muestra "NaN"
    Y la tabla virtualizada no contiene imágenes

  @borde @cubre:AC-063.1
  Escenario: Ctrl+End llega a la última fila con el teclado
    Dado una tabla virtualizada con 10000 filas
    Cuando se pulsa Ctrl+End en la tabla virtualizada
    Entonces la celda enfocada está en la fila 10001

  @borde @cubre:AC-063.1
  Escenario: Ordenar por una columna emite el orden
    Dado una tabla virtualizada con 10 filas
    Cuando se pulsa el encabezado "Importe" de la tabla virtualizada
    Entonces la tabla virtualizada emitió el orden "amount" "asc"

  @borde @cubre:AC-063.2
  Escenario: Una tabla dinámica sin datos no pinta totales
    Dado una tabla dinámica con 0 ventas
    Entonces la tabla dinámica muestra el texto "Sin resultados"
    Y la tabla dinámica no pinta fila de totales

  @error @cubre:AC-063.2
  Escenario: Valores no numéricos no producen NaN ni Infinity
    Dado una tabla dinámica con valores no numéricos
    Entonces la tabla dinámica no muestra "NaN"
    Y la tabla dinámica no muestra "Infinity"

  @borde @cubre:AC-063.2
  Escenario: Cambiar de suma a promedio recalcula las celdas
    Dado una tabla dinámica con 4 ventas
    Cuando se cambia la operación de la tabla dinámica a "avg"
    Entonces la primera celda numérica de la tabla dinámica es "20"

  @borde @cubre:AC-063.2
  Escenario: Varios campos de columna se aplanan en una sola cabecera
    Dado una tabla dinámica con 4 ventas y columnas por año y mes
    Entonces la tabla dinámica tiene la cabecera "2026 / Ene"

  @borde @cubre:AC-063.2
  Escenario: Demasiadas combinaciones de columna se limitan y se reportan
    Dado una tabla dinámica con 250 columnas distintas
    Entonces la tabla dinámica reporta el error "too-many-columns"

  @error @cubre:AC-063.3
  Escenario: Una celda obligatoria vacía muestra el error junto a la celda
    Dado una rejilla de renglones con un renglón sin descripción
    Entonces la celda 0 0 de la rejilla está marcada como inválida
    Y la celda 0 0 de la rejilla muestra "Este campo es obligatorio"

  @error @cubre:AC-063.3
  Escenario: Una cantidad negativa se marca como inválida
    Dado una rejilla de renglones con un renglón de cantidad -3
    Entonces la celda 0 1 de la rejilla muestra "Debe ser mayor o igual a 0"

  @borde @cubre:AC-063.3
  Escenario: Quitar el único renglón enfoca el botón de agregar
    Dado una rejilla de renglones con 1 renglones válidos
    Cuando se quita el renglón 1 de la rejilla
    Entonces el foco de la rejilla está en «Agregar renglón»

  @borde @cubre:AC-063.3
  Escenario: Agregar un renglón usa el renglón nuevo de la aplicación
    Dado una rejilla de renglones con 1 renglones válidos
    Cuando se agrega un renglón a la rejilla
    Entonces la rejilla tiene 2 renglones
    Y la rejilla emitió el aviso de renglón agregado

  @borde @cubre:AC-063.3
  Escenario: Escape revierte el valor que se estaba editando
    Dado una rejilla de renglones con 1 renglones válidos
    Cuando se edita la descripción 0 de la rejilla con "Cambiado" y se pulsa Escape
    Entonces la descripción 0 de la rejilla vale "Tornillos"

  @borde @cubre:AC-063.3
  Escenario: Los editores de la rejilla no reciben foco fuera del modo de edición
    Dado una rejilla de renglones con 2 renglones válidos
    Entonces los editores de la rejilla son inertes y hay una sola celda con tabulador

  @happy @cubre:AC-063.3
  Escenario: Editar la cantidad de un renglón actualiza el subtotal y el total
    Dado una rejilla de renglones con 2 renglones válidos
    Cuando se escribe la cantidad 5 en el renglón 1 de la rejilla
    Entonces el subtotal del renglón 1 de la rejilla es "$50.00"
    Y el total de la rejilla es "$80.00"
