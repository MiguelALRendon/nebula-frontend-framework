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
    Entonces ambos nombres empiezan por "@miguelalrendon/"
    Y el ADR "0031-publicacion-en-github-packages.md" está aceptado

  @borde @cubre:AC-058.2
  Escenario: Un pull request sin changeset es rechazado por el chequeo
    Dado el workflow "quality-gate.yml"
    Entonces ejecuta "changeset status" solo en pull request y fuera de "changeset-release/main"
    Y ejecuta "commitlint" en pull request

  @borde @cubre:AC-058.1
  Escenario: La publicación exige aprobación y publica en GitHub Packages sin secretos propios
    Dado el workflow "release.yml"
    Entonces el job "publish" usa el entorno "npm-publish"
    Y el job "publish" declara "packages: write"
    Y el job "publish" declara "registry-url: 'https://npm.pkg.github.com'"
    Y el job "publish" declara "scope: '@miguelalrendon'"
    Y el job "publish" no declara "id-token"
    Y no usa provenance
    Y no referencia ningún secreto de npm

  @borde @cubre:AC-058.1
  Escenario: La primera publicación manual exige aprobación y es idempotente
    Dado el workflow "publish-manual.yml"
    Entonces se dispara solo con "workflow_dispatch"
    Y el job "publish" usa el entorno "npm-publish"
    Y el job "publish" declara "packages: write"
    Y el job "publish" declara "registry-url: 'https://npm.pkg.github.com'"
    Y el job "publish" declara "npm view"
    Y el job "publish" no declara "id-token"
    Y no usa provenance
    Y no referencia ningún secreto de npm

  @happy @cubre:AC-058.1
  Escenario: Ambos paquetes declaran licencia MIT y acceso público
    Dado los metadatos de los paquetes publicables
    Entonces cada paquete declara la licencia "MIT" y el acceso "public" en el registro "https://npm.pkg.github.com"
    Y cada paquete lleva su LICENSE igual al de la raíz
