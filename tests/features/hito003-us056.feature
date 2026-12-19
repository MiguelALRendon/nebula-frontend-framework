# language: es
Característica: Umbrales de cobertura y mutación sobre el código nuevo o modificado

  @borde @cubre:AC-056.1
  Escenario: Un archivo cambiado al 75 % de cobertura no cumple
    Dado el archivo cambiado "packages/ui/src/components/NebulaButton.vue" con "75" % de cobertura
    Cuando se evalúa la cobertura de los archivos cambiados
    Entonces la evaluación falla
    Y señala "packages/ui/src/components/NebulaButton.vue"

  @borde @cubre:AC-056.1
  Escenario: El límite de cobertura es 80 % exacto
    Dado el archivo cambiado "packages/ui/src/components/NebulaButton.vue" con "79.99" % de cobertura
    Cuando se evalúa la cobertura de los archivos cambiados
    Entonces la evaluación falla

  @borde @cubre:AC-056.2
  Escenario: Un archivo no cambiado con 13 % de cobertura no bloquea
    Dado el archivo cambiado "packages/ui/src/components/NebulaButton.vue" con "85" % de cobertura
    Y el archivo no cambiado "packages/ui/src/components/NOld.vue" con "13" % de cobertura
    Cuando se evalúa la cobertura de los archivos cambiados
    Entonces la evaluación pasa
    Y no señala "packages/ui/src/components/NOld.vue"

  @borde @cubre:AC-056.2
  Escenario: Un archivo no cambiado con 17 % de mutación no bloquea
    Dado el archivo cambiado "packages/ui/src/components/NebulaButton.vue" con "100" % de mutación
    Y el archivo no cambiado "packages/ui/src/components/NOld.vue" con "17" % de mutación
    Cuando se evalúa la mutación de los archivos cambiados
    Entonces la evaluación pasa
    Y no señala "packages/ui/src/components/NOld.vue"

  @error @cubre:AC-056.1
  Escenario: Un archivo cambiado ausente del reporte de cobertura falla
    Dado el archivo cambiado "packages/ui/src/components/NebulaButton.vue" ausente del reporte de cobertura
    Cuando se evalúa la cobertura de los archivos cambiados
    Entonces la evaluación falla
    Y señala "packages/ui/src/components/NebulaButton.vue"

  @error @cubre:AC-056.1
  Escenario: Un archivo cambiado ausente del reporte de mutación falla
    Dado el archivo cambiado "packages/ui/src/components/NebulaButton.vue" ausente del reporte de mutación
    Cuando se evalúa la mutación de los archivos cambiados
    Entonces la evaluación falla
    Y señala "packages/ui/src/components/NebulaButton.vue"

  @error @cubre:AC-056.1
  Escenario: Un archivo cambiado con 59 % de mutación falla
    Dado el archivo cambiado "packages/ui/src/components/NebulaButton.vue" con "59" % de mutación
    Cuando se evalúa la mutación de los archivos cambiados
    Entonces la evaluación falla
    Y señala "packages/ui/src/components/NebulaButton.vue"

  @borde @cubre:AC-056.1
  Escenario: El límite de mutación es 60 % exacto
    Dado el archivo cambiado "packages/ui/src/components/NebulaButton.vue" con "60" % de mutación
    Cuando se evalúa la mutación de los archivos cambiados
    Entonces la evaluación pasa

  @borde @cubre:AC-056.3
  Escenario: La línea base lista un renglón por cada componente exportado
    Dado el índice de la librería "packages/ui/src/index.ts" y la línea base "docs/catalog/baseline-calidad.md"
    Cuando se leen los renglones de la línea base
    Entonces hay un renglón por cada componente exportado
    Y cada renglón trae cobertura, mutación y auditoría WCAG

  @error @cubre:AC-056.3
  Escenario: Un componente existente con 59 % de mutación no alcanza el umbral de cierre de la épica
    Dado el archivo cambiado "packages/ui/src/components/NebulaCard.vue" con "59" % de mutación
    Cuando se evalúa la mutación de los archivos cambiados
    Entonces la evaluación falla
    Y señala "packages/ui/src/components/NebulaCard.vue"

  @error @cubre:AC-056.3
  Escenario: Un componente existente con 79 % de cobertura no alcanza el umbral de cierre de la épica
    Dado el archivo cambiado "packages/ui/src/components/NebulaCard.vue" con "79" % de cobertura
    Cuando se evalúa la cobertura de los archivos cambiados
    Entonces la evaluación falla
    Y señala "packages/ui/src/components/NebulaCard.vue"

  @happy @cubre:AC-056.1
  Escenario: Un archivo cambiado con 80 % de cobertura y 60 % de mutación cumple
    Dado el archivo cambiado "packages/ui/src/components/NebulaButton.vue" con "80" % de cobertura
    Y el archivo cambiado "packages/ui/src/components/NebulaButton.vue" con "60" % de mutación
    Cuando se evalúa la cobertura de los archivos cambiados
    Y se evalúa la mutación de los archivos cambiados
    Entonces la evaluación pasa
