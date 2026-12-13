# language: es
@columnas
Característica: Selector de columnas y chips de filtro

  @borde @cubre:AC-017.1
  Escenario: La última columna visible no se puede ocultar
    Dado un selector de columnas con una sola visible
    Cuando se intenta ocultar la columna visible del selector
    Entonces el selector de columnas no avisa cambios

  @borde @cubre:AC-017.1
  Escenario: La primera columna no puede subir
    Dado un selector de columnas de pedidos
    Entonces el botón "Subir Folio" del selector está deshabilitado

  @borde @cubre:AC-017.3
  Escenario: Sin filtros activos no se muestra nada
    Dado unos chips de filtro sin filtros
    Entonces los chips de filtro no muestran elementos

  @borde @cubre:AC-017.3
  Escenario: Quitar un filtro que la aplicación conserva no mueve el foco
    Dado unos chips de filtro de pedidos
    Cuando se pide quitar el filtro "Estado"
    Entonces los chips de filtro piden quitar "estado"
    Y siguen mostrando 2 filtros

  @borde @cubre:AC-017.2
  Escenario: Restablecer solo avisa a la aplicación
    Dado un selector de columnas de pedidos
    Cuando se restablece el selector de columnas
    Entonces el selector de columnas pide restablecer sin guardar nada

  @happy @cubre:AC-017.1
  Escenario: Ocultar y reordenar columnas
    Dado un selector de columnas de pedidos
    Cuando se oculta la columna "Cliente" del selector
    Y se baja la columna "Folio" del selector
    Entonces el selector de columnas avisa las visibles "folio,importe" en el orden "cliente,folio,importe"
