# language: es
@acciones
Característica: Acciones del formulario y autoguardado

  @borde @cubre:AC-014.1
  Escenario: Guardar no emite mientras se está guardando
    Dada una barra de acciones con cambios y guardando
    Cuando se pulsa "Guardar" en la barra
    Entonces la barra no emite "save"

  @borde @cubre:AC-014.1
  Escenario: Sin cambios no hay aviso ni se puede guardar
    Dada una barra de acciones sin cambios
    Cuando se pulsa "Guardar" en la barra
    Entonces la barra no emite "save"
    Y la barra no muestra el aviso de cambios

  @borde @cubre:AC-014.2 @cubre:AC-014.3
  Escenario: Desactivado no pinta nada
    Dado un indicador de autoguardado desactivado en "error"
    Entonces el indicador no pinta nada

  @error @cubre:AC-014.2
  Escenario: Un estado desconocido no muestra texto
    Dado un indicador de autoguardado en "desconocido"
    Entonces el indicador no muestra texto ni icono

  @error @cubre:AC-014.2 @cubre:AC-014.3
  Escenario: El error ofrece reintentar y solo avisa con un evento
    Dado un indicador de autoguardado en "error"
    Cuando se pulsa "Reintentar" en el indicador
    Entonces el indicador emite "retry"

  @borde @cubre:AC-014.4
  Escenario: Los estilos usan solo tokens y el registro está completo
    Dado los componentes "NebulaFormActions,NebulaAutosaveIndicator"
    Entonces la revisión de estilos no reporta hallazgos en ninguno
    Dado los registros de validación de "NebulaFormActions,NebulaAutosaveIndicator"
    Entonces ningún registro tiene criterios sin resolver

  @happy @cubre:AC-014.1 @cubre:AC-014.2
  Escenario: Guardar cambios y ver el resultado
    Dada una barra de acciones con cambios
    Cuando se pulsa "Guardar" en la barra
    Entonces la barra emite "save"
    Y la barra muestra el aviso "Cambios sin guardar"
    Dado un indicador de autoguardado en "saved"
    Entonces el indicador muestra "Guardado" con icono
