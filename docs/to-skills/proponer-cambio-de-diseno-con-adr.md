# Proponer un cambio de diseño con ADR

1. Comprueba que `DESIGN.md` no cubre la necesidad. Si el caso es solo un componente sin definición en `DESIGN.md`, aplica el [checklist obligatorio](../catalog/checklist-validacion-componentes.md) y no abras un ADR.
2. Redacta `docs/adr/00NN-<titulo>.md` a partir de la [plantilla de ADR](../adr/0000-template.md) con `status: proposed`.
3. Pide la aprobación a Gestión de proyecto. Solo Gestión de proyecto autoriza.
4. Solo tras la aprobación, enmienda `DESIGN.md` y anota la fila en «Historial de enmiendas».
5. Mientras no haya aprobación, la implementación no modifica `DESIGN.md` y las ambigüedades se anotan en `DEMO-NOTES.md`.

El porqué de estas reglas está en [gobierno de diseño por ADR](../concepts/gobierno-de-diseno-por-adr.md).
