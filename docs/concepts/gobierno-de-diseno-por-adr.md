# Gobierno de diseño por ADR

## Por qué los cambios pasan por ADR

`DESIGN.md` es la fuente de verdad visual (`docs/constitution.md`, ADR 0001). Todo cambio de diseño que `DESIGN.md` no cubre se registra en un ADR para que la decisión, sus alternativas y sus consecuencias queden escritas antes de que exista código que dependa de ella. La implementación no modifica `DESIGN.md` para justificarse: las ambigüedades se anotan en `DEMO-NOTES.md`.

## Por qué solo autoriza Gestión de proyecto

`DESIGN.md` forma parte de la biblia del proyecto. Si cualquier implementación pudiera enmendarlo, dejaría de ser un criterio y pasaría a describir lo ya construido. Por eso solo Gestión de proyecto autoriza la enmienda y sin su aprobación no se enmienda.

El precedente son las enmiendas A1 a A6 (densidad, cifras, estados, iconografía, widgets en modo de edición y paleta de comandos), que se aprobaron mediante ADR antes de reflejarse en `DESIGN.md`.

## Por qué un componente nuevo no necesita ADR propio

Un componente que `DESIGN.md` no define no cambia por sí mismo el diseño: lo que debe demostrarse es que lo respeta. Esa demostración es el [checklist obligatorio](../catalog/checklist-validacion-componentes.md). Un componente fuera de `DESIGN.md` se acepta con su registro `docs/catalog/registro-validacion/<componente>.md` y sin ADR propio. Por ejemplo, NebulaCommandPalette, cuyo alcance de navegación y acciones ya autorizó el ADR 0018, se valida con el checklist.

El procedimiento está en [proponer un cambio de diseño con ADR](../to-skills/proponer-cambio-de-diseno-con-adr.md).
