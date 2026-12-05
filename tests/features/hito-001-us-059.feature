# language: es
Característica: Gobierno de diseño por ADR

  @borde @cubre:AC-059.1
  Escenario: El ADR 0019 existe con un estado coherente
    Dado el gobierno de diseño documentado
    Entonces el ADR 0019 está propuesto sin decisores o aceptado con al menos uno

  @error @cubre:AC-059.2
  Escenario: Sin aprobación no se enmienda DESIGN.md
    Dado el gobierno de diseño documentado
    Entonces el procedimiento exige aprobación antes de enmendar DESIGN.md

  @error @cubre:AC-059.3
  Escenario: La implementación no modifica DESIGN.md para justificarse
    Dado el gobierno de diseño documentado
    Entonces DEMO-NOTES.md anota el ADR 0019 y DESIGN.md no lo cita mientras siga propuesto

  @happy @cubre:AC-059.4
  Escenario: Un componente fuera de DESIGN.md se acepta con el checklist
    Dado el gobierno de diseño documentado
    Entonces el concepto declara que se acepta con el checklist y sin ADR propio
