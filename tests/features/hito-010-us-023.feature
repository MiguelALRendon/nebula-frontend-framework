# language: es
@navegacion-interna
Característica: Pestañas internas, migas, pasos y acordeón

  @borde @cubre:AC-023.1
  Escenario: La flecha salta la pestaña deshabilitada
    Dado unas pestañas con la segunda deshabilitada
    Cuando se pulsa "ArrowRight" en la pestaña "Datos"
    Entonces se pide activar la pestaña "notas"

  @borde @cubre:AC-023.2
  Escenario: En móvil una sola miga no se colapsa
    Dado unas migas móviles con solo "Inicio"
    Entonces no se ofrece mostrar la ruta completa

  @borde @cubre:AC-023.3
  Escenario: Un paso completado con error se muestra con error
    Dado unos pasos en el tercero con error en el primero
    Entonces el paso 1 se anuncia como "con error"
    Y el paso 2 se anuncia como "completado"

  @borde @cubre:AC-023.4
  Escenario: Un acordeón con todo deshabilitado no abre
    Dado un acordeón con todas las secciones deshabilitadas
    Cuando se pulsa la primera cabecera
    Entonces el acordeón no pide abrir ninguna sección

  @borde @cubre:AC-023.5
  Escenario: Los pasos se traducen al inglés
    Dado unos pasos en inglés en el segundo de 4
    Entonces el paso 2 muestra "Step 2 of 4"

  @happy @cubre:AC-023.4
  Escenario: Abrir una sección de un acordeón
    Dado un acordeón cerrado
    Cuando se pulsa la primera cabecera
    Entonces el acordeón pide abrir la sección "envio"
