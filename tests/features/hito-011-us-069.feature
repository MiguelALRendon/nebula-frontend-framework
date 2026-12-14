# language: es
@adopcion-demo
Característica: La demo usa los componentes de la librería sin copias ni alias

  @borde @cubre:AC-069.1
  Escenario: No queda ninguna copia local de la carcasa
    Dado las fuentes de la demo
    Entonces ninguna menciona las copias locales de la carcasa
    Y la carpeta de la carcasa local no existe

  @borde @cubre:AC-069.2
  Escenario: Los componentes se importan sin alias
    Dado las fuentes de la demo
    Entonces ninguna importa un componente de la librería con alias

  @borde @cubre:AC-069.2
  Escenario: El documento ya no tiene el desplazamiento bloqueado
    Entonces la regla global de la página no oculta el desbordamiento

  @borde @cubre:AC-069.3
  Escenario: Los adaptadores, los datos y el estado siguen en la demo
    Entonces la demo conserva sus adaptadores, datos, estado y 12 vistas
    Y la librería no incorpora ningún adaptador de la demo

  @happy @cubre:AC-069.1
  Escenario: La demo se compone con los componentes de la librería
    Entonces "App.vue" usa "NebulaAppContainer, NebulaSidebar, NebulaTopbar, NebulaTabStrip"
    Y "views/ProjectsView.vue" usa "NebulaTable, NebulaPagination"
    Y "views/ProjectFormView.vue" usa "NebulaForm, NebulaFormSection, NebulaFormField"
