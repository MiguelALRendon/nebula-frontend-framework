import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Given, Then } from "@cucumber/cucumber";

let adr = "";
let procedure = "";
let concept = "";
let notes = "";
let design = "";

const read = (path: string) => readFileSync(path, "utf8");

Given("el gobierno de diseño documentado", () => {
  adr = read("docs/adr/0019-cuatro-tonos-y-objetivo-tactil-24px.md");
  procedure = read("docs/to-skills/proponer-cambio-de-diseno-con-adr.md");
  concept = read("docs/concepts/gobierno-de-diseno-por-adr.md");
  notes = read("DEMO-NOTES.md");
  design = read("DESIGN.md");
});

Then("el ADR 0019 está propuesto sin decisores o aceptado con al menos uno", () => {
  const status = adr.match(/^status: (proposed|accepted)/m)?.[1];
  const deciders = adr.match(/^deciders: \[(.*)\]/m)?.[1]?.trim();
  assert.ok(status, "estado inválido");
  assert.equal(Boolean(deciders), status === "accepted");
});

Then("el procedimiento exige aprobación antes de enmendar DESIGN.md", () => {
  assert.match(procedure, /Solo tras la aprobación, enmienda `DESIGN\.md`/);
});

Then("DEMO-NOTES.md anota el ADR 0019 y DESIGN.md no lo cita mientras siga propuesto", () => {
  assert.match(notes, /ADR 0019/);
  if (/^status: proposed/m.test(adr)) {
    const history = design.split("## Historial de enmiendas")[1] ?? "";
    assert.doesNotMatch(history, /0019/);
    assert.match(design, /cinco tonos/);
  }
});

Then("el concepto declara que se acepta con el checklist y sin ADR propio", () => {
  assert.match(concept, /checklist-validacion-componentes\.md/);
  assert.match(concept, /sin ADR propio/);
});
