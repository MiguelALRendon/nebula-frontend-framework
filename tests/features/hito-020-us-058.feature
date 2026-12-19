# language: es
@publicacion-us058
Característica: Empaquetado y publicación de los paquetes

  @borde @cubre:AC-058.3
  Escenario: Renombrar un token CSS se clasifica como cambio mayor
    Dado la guía de publicación con Changesets
    Entonces la tabla clasifica "Renombrar o eliminar una prop, evento, slot, servicio, directiva o token CSS" como "major"

  @borde @cubre:AC-058.3
  Escenario: Cambiar solo el valor de un token se clasifica como cambio menor
    Dado la guía de publicación con Changesets
    Entonces la tabla clasifica "Cambiar solo el valor de un token" como "minor"

  @borde @cubre:AC-058.4
  Escenario: El scope publicado está definido por un ADR aceptado
    Dado los metadatos de los paquetes publicables
    Entonces ambos nombres empiezan por "@nebulafrw/"
    Y el ADR "0027-scope-nebulafrw-en-npm.md" está aceptado

  @borde @cubre:AC-058.2
  Escenario: Un pull request sin changeset es rechazado por el chequeo
    Dado el workflow "quality-gate.yml"
    Entonces ejecuta "changeset status" solo en pull request y fuera de "changeset-release/main"
    Y ejecuta "commitlint" en pull request

  @borde @cubre:AC-058.1
  Escenario: La publicación exige aprobación y no guarda token
    Dado el workflow "release.yml"
    Entonces el job "publish" usa el entorno "npm-publish"
    Y el job "publish" declara "id-token: write"
    Y no referencia ningún secreto de npm

  @cubre:AC-058.1
  Escenario: Ambos paquetes declaran licencia MIT y acceso público
    Dado los metadatos de los paquetes publicables
    Entonces cada paquete declara la licencia "MIT" y el acceso "public"
    Y cada paquete lleva su LICENSE igual al de la raíz
