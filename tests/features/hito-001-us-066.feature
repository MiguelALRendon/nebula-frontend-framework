# language: es
Característica: Checklist obligatorio de validación

  @error @cubre:AC-066.2
  Escenario: El estado de aprobación es coherente con la firma
    Dado el documento del checklist
    Entonces la línea de estado del checklist concuerda con su registro de aprobación

  @borde @cubre:AC-066.1
  Escenario: La tabla de criterios está completa y con fuente
    Dado el documento del checklist
    Entonces existen los criterios CL-01 a CL-25 y cada uno cita su fuente

  @borde @cubre:AC-066.5
  Escenario: Las reglas de visibilidad esperan revisión
    Dado el documento del checklist
    Entonces CL-19 y CL-20 existen y mientras el checklist siga propuesto se marcan como supuesto

  @happy @cubre:AC-066.3 @cubre:AC-066.4
  Escenario: La exigencia no se negocia y admite componentes ausentes de DESIGN.md
    Dado el documento del checklist
    Entonces declara que un componente que incumple un criterio no se acepta
    Y declara que un componente ausente de DESIGN.md se incluye si cumple todos los criterios
