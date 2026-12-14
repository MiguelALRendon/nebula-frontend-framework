# language: es
@bandeja
Característica: Centro de notificaciones

  @borde @cubre:AC-034.1
  Escenario: Bandeja vacía
    Dado un historial de notificaciones vacío
    Cuando la persona abre la bandeja
    Entonces la bandeja muestra "Sin notificaciones"

  @borde @cubre:AC-034.1
  Escenario: El aviso ciento uno desplaza al más antiguo
    Dado un historial con 101 avisos
    Entonces el historial guarda 100 avisos y ya no está "aviso 1"

  @error @cubre:AC-034.1
  Escenario: Marcar un aviso inexistente no falla
    Dado un historial con 1 avisos
    Cuando se marca como leído un aviso que no existe
    Entonces quedan 1 avisos sin leer

  @borde @cubre:AC-034.1
  Escenario: El toast expira y el aviso queda
    Dado un historial de notificaciones vacío
    Cuando se notifica "Fallo" y expira su toast
    Entonces no queda ningún toast y el historial guarda "Fallo"

  @borde @cubre:AC-034.1
  Escenario: Un aviso excluido del historial
    Dado un historial de notificaciones vacío
    Cuando se notifica "Guardado" sin historial
    Entonces el historial está vacío

  @happy @cubre:AC-034.1
  Escenario: Marcar todo como leído
    Dado un historial con 3 avisos
    Cuando la persona abre la bandeja
    Y marca todo como leído
    Entonces quedan 0 avisos sin leer y la campana no tiene burbuja
