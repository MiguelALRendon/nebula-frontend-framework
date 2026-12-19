# language: es
Característica: Auditoría de accesibilidad de los componentes

  @borde @cubre:AC-055.2
  Escenario: Un contraste de 4.0:1 se rechaza para texto
    Dado una razón de contraste de 4.0:1
    Cuando se evalúa como texto
    Entonces el contraste se rechaza

  @borde @cubre:AC-055.2
  Escenario: Un contraste de 3:1 se acepta para un icono
    Dado una razón de contraste de 3:1
    Cuando se evalúa como icono
    Entonces el contraste se acepta

  @borde @cubre:AC-055.2
  Escenario: Un contraste de 2.99:1 se rechaza para un icono
    Dado una razón de contraste de 2.99:1
    Cuando se evalúa como icono
    Entonces el contraste se rechaza

  @error @cubre:AC-055.3
  Escenario: Un botón solo-icono sin etiqueta falla por nombre accesible
    Dado un botón "NebulaButton" solo-icono sin etiqueta
    Entonces el botón no tiene nombre accesible
    Y la fixture "packages/ui/e2e/fixtures/IconSinEtiqueta.story.vue" usa un botón solo-icono sin etiqueta

  @borde @cubre:AC-055.3
  Escenario: Un botón solo-icono con etiqueta tiene nombre accesible
    Dado un botón "NebulaButton" solo-icono con la etiqueta "Agregar"
    Entonces el botón tiene el nombre accesible "Agregar"

  @borde @cubre:AC-055.3
  Escenario: El movimiento reducido deja las transiciones en cero
    Dado las reglas de movimiento reducido de "packages/tokens/css/base.css"
    Entonces la preferencia forzada fija la duración de transición en "0.001ms"
    Y la preferencia del sistema fija la duración de transición en "0.001ms"

  @borde @cubre:AC-055.4
  Escenario: La política de legibilidad prevalece sobre el efecto visual
    Dado el documento "docs/catalog/politica-legibilidad.md"
    Entonces el documento declara que se reduce el efecto y no el contraste
    Y la fixture "packages/ui/e2e/fixtures/BotonSobreBlur.story.vue" tiene una variante "excesiva"

  @borde @cubre:AC-055.5
  Escenario: Sin firma humana la auditoría WCAG queda pendiente
    Dado el registro de validación "docs/catalog/registro-validacion/NebulaButton.md"
    Entonces el estado de la auditoría WCAG 2.2 AA es "pendiente"

  @happy @cubre:AC-055.1
  Escenario: El spec del piloto recorre todos los estados y combinaciones
    Dado el spec "packages/ui/e2e/NebulaButton.a11y.spec.ts"
    Entonces el spec audita los 6 estados en las 8 combinaciones de la matriz
    Y el spec exige texto desde 4.5 e iconos desde 3
