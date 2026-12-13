# language: es
@carcasa
Característica: Barra lateral de navegación

  @borde @cubre:AC-024.1
  Escenario: Un cuarto nivel no se muestra
    Dado una barra lateral con un árbol de cuatro niveles
    Entonces la barra lateral muestra 3 elementos y avisa en consola

  @borde @cubre:AC-024.1
  Escenario: Una búsqueda sin coincidencias lo dice
    Dado una barra lateral con informes de tres niveles
    Cuando se busca el módulo "zzz"
    Entonces la barra lateral dice "Ningún módulo coincide con «zzz»."

  @borde @cubre:AC-024.1
  Escenario: Una coincidencia en un nieto abre sus ancestros
    Dado una barra lateral con informes de tres niveles
    Cuando se busca el módulo "ing"
    Entonces la barra lateral lista "Informes,Financieros,Ingresos mensuales"

  @borde @cubre:AC-024.2
  Escenario: Contraída, un elemento con hijos abre un menú
    Dado una barra lateral contraída
    Cuando se elige el elemento "Informes" de la barra lateral
    Entonces el menú de la barra lateral lista "Informes,Financieros,— Ingresos mensuales"

  @happy @cubre:AC-024.1
  Escenario: Elegir una hoja de tercer nivel
    Dado una barra lateral con informes de tres niveles
    Cuando se elige el elemento "Informes" de la barra lateral
    Y se elige el elemento "Financieros" de la barra lateral
    Y se elige el elemento "Ingresos mensuales" de la barra lateral
    Entonces la barra lateral avisa la selección "ing"
