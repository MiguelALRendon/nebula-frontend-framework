# language: es
@iconos
Característica: Iconografía Lucide con registro extensible

  @error @cubre:AC-060.3
  Esquema del escenario: Un nombre que no está registrado no pinta ningún icono
    Cuando se pinta el icono "<nombre>"
    Entonces no se pinta ningún icono

    Ejemplos:
      | nombre      |
      | no-existe   |
      | Home        |
      | toString    |
      | constructor |
      | __proto__   |

  @error @cubre:AC-060.2
  Escenario: Registrar un icono llamado __proto__ no altera el registro
    Cuando la aplicación registra el icono animado "Intruso" como "__proto__"
    Y se pinta el icono "name"
    Entonces no se pinta ningún icono
    Y el prototipo del registro no cambia

  @borde @cubre:AC-060.2
  Escenario: Registrar dos veces el mismo nombre deja el último
    Cuando la aplicación registra el icono animado "Primero" como "home"
    Y la aplicación registra el icono animado "Segundo" como "home"
    Y se pinta el icono "home"
    Entonces se pinta el icono animado "Segundo"

  @borde @cubre:AC-060.2
  Escenario: Un icono animado recibe el tamaño y el trazo del componente
    Cuando la aplicación registra el icono animado "Latido" como "erp-latido"
    Y se pinta el icono "erp-latido"
    Entonces se pinta el icono animado "Latido"
    Y el icono animado recibe el tamaño "20" y el trazo "2.5"

  @borde @cubre:AC-060.3
  Escenario: Sin AnimateIcons registrado todo el registro se pinta con Lucide
    Cuando se pintan todos los iconos del registro de la librería
    Entonces cada uno es un svg de Lucide con su dibujo

  @happy @cubre:AC-060.1
  Escenario: La aplicación sustituye un icono y los demás siguen siendo de Lucide
    Cuando la aplicación registra el icono animado "Casa" como "home"
    Y se pinta el icono "home"
    Entonces se pinta el icono animado "Casa"
    Y el icono "bell" sigue siendo el "Bell" de Lucide
