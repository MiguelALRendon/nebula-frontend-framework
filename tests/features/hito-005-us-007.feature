# language: es
@combobox
Característica: Campo con búsqueda asíncrona

  @borde @cubre:AC-007.1
  Escenario: Un texto de solo espacios no ofrece crear nuevo
    Dado un combobox con las opciones "Madrid,Málaga"
    Cuando se escribe "   " en el combobox
    Entonces el combobox no ofrece crear

  @borde @cubre:AC-007.1
  Escenario: Una respuesta tardía reemplaza la lista pero no el texto escrito
    Dado un combobox con las opciones ""
    Cuando se escribe "ma" en el combobox
    Y se espera la pausa de búsqueda
    Y la aplicación entrega las opciones "Madrid"
    Entonces la lista del combobox muestra "Madrid"
    Y el campo del combobox conserva "ma"

  @error @cubre:AC-007.1
  Escenario: Un error de carga se anuncia con alerta, icono y texto
    Dado un combobox con las opciones ""
    Cuando se abre el combobox
    Y la aplicación informa el error "Sin conexión"
    Entonces el combobox muestra la alerta "No se pudo cargar: Sin conexión" con icono

  @borde @cubre:AC-007.1
  Escenario: Mientras carga se ve el estado de carga y no el de vacío
    Dado un combobox con las opciones ""
    Cuando se abre el combobox
    Y la aplicación marca el combobox como cargando
    Entonces el combobox muestra "Cargando…"
    Y el combobox no muestra "Sin resultados"

  @borde @cubre:AC-007.1
  Escenario: Pulsar Enter dos veces sobre la fila crear emite una sola vez
    Dado un combobox con las opciones "Madrid,Málaga"
    Cuando se escribe "Lima" en el combobox
    Y se baja hasta la fila crear del combobox
    Y se pulsa Enter en el combobox
    Y se pulsa Enter en el combobox
    Entonces el combobox emitió create "Lima" 1 vez
    Y el combobox no cambió su valor

  @borde @cubre:AC-007.1
  Escenario: Un texto igual a una opción no ofrece crear
    Dado un combobox con las opciones "Madrid,Málaga"
    Cuando se escribe "MÁLAGA" en el combobox
    Entonces el combobox no ofrece crear

  @borde @cubre:AC-007.1
  Escenario: Un texto que solo cambia en acentos ofrece crear
    Dado un combobox con las opciones "Madrid,Málaga"
    Cuando se escribe "Malaga" en el combobox
    Entonces el combobox ofrece crear "Malaga"

  @borde @cubre:AC-007.2
  Escenario: Sin configurar nada la búsqueda y crear nuevo vienen activados
    Dado un combobox con las opciones "Madrid,Málaga"
    Cuando se escribe "mad" en el combobox
    Y se espera la pausa de búsqueda
    Entonces el combobox emitió search "mad"
    Y el combobox ofrece crear "mad"

  @borde @cubre:AC-007.2
  Escenario: Con la búsqueda desactivada no se emite y se filtra localmente
    Dado un combobox con las opciones "Madrid,Málaga" sin "search"
    Cuando se escribe "mal" en el combobox
    Y se espera la pausa de búsqueda
    Entonces el combobox no emitió search
    Y la lista del combobox muestra "Málaga"
    Y la lista del combobox no muestra "Madrid"

  @borde @cubre:AC-007.2
  Escenario: Con crear nuevo desactivado no hay fila
    Dado un combobox con las opciones "Madrid,Málaga" sin "creatable"
    Cuando se escribe "nuevo" en el combobox
    Entonces el combobox no ofrece crear

  @borde @cubre:AC-007.3
  Escenario: Buscar, elegir y crear no usan la red ni el almacenamiento
    Dado un combobox con las opciones "Madrid,Málaga"
    Y se vigilan la red y el almacenamiento
    Cuando se escribe "Lima" en el combobox
    Y se espera la pausa de búsqueda
    Y se baja hasta la fila crear del combobox
    Y se pulsa Enter en el combobox
    Entonces no hubo llamadas a la red ni al almacenamiento

  @borde @cubre:AC-007.4
  Escenario: Un color quemado en el combobox se detecta
    Dado el estilo del componente "NebulaCombobox" con la declaración añadida "background: rgba(0, 0, 0, 0.5)"
    Entonces la revisión de estilos reporta 1 hallazgo

  @borde @cubre:AC-007.4
  Escenario: Los estilos del combobox usan solo variables de tokens y su registro está completo
    Dado los componentes "NebulaCombobox"
    Entonces la revisión de estilos no reporta hallazgos en ninguno
    Dado los registros de validación de "NebulaCombobox"
    Entonces ningún registro tiene criterios sin resolver

  @happy @cubre:AC-007.1 @cubre:AC-007.2 @cubre:AC-007.3
  Escenario: Buscar, recibir resultados y elegir una opción
    Dado un combobox con las opciones ""
    Cuando se escribe "ma" en el combobox
    Y se espera la pausa de búsqueda
    Y la aplicación entrega las opciones "Madrid,Málaga"
    Y se baja hasta la opción 2 del combobox
    Y se pulsa Enter en el combobox
    Entonces el combobox emitió el valor "málaga"
    Y el campo del combobox conserva "Málaga"
