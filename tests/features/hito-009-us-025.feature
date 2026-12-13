# language: es
@barra-superior
Característica: Barra superior

  @borde @cubre:AC-025.1
  Escenario: Una búsqueda vacía no abre resultados
    Dado una barra superior con resultados de búsqueda
    Cuando se escribe "   " en la búsqueda contextual
    Entonces la barra superior no muestra resultados

  @borde @cubre:AC-025.1
  Escenario: Escape cierra el panel de resultados
    Dado una barra superior con resultados de búsqueda
    Cuando se escribe "pro" en la búsqueda contextual
    Y se pulsa Escape en la búsqueda contextual
    Entonces la barra superior no muestra resultados

  @borde @cubre:AC-025.1
  Escenario: Sin migas no queda una lista vacía
    Dado una barra superior sin migas
    Entonces la barra superior no pinta la ruta de navegación

  @borde @cubre:AC-025.2
  Escenario: En móvil se ocultan las migas y aparece el menú
    Dado una barra superior móvil con migas
    Entonces la barra superior no pinta la ruta de navegación
    Y la barra superior ofrece "Abrir navegación"

  @happy @cubre:AC-025.1
  Escenario: Migas, búsqueda contextual y acciones
    Dado una barra superior con resultados de búsqueda
    Cuando se escribe "pro" en la búsqueda contextual
    Y se elige la miga "Proyectos"
    Entonces la barra superior muestra el resultado "Atlas (pro)"
    Y la barra superior avisa la miga "Proyectos"
    Y la barra superior muestra la acción "Nuevo"
