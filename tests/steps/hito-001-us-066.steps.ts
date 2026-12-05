import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Given, Then } from "@cucumber/cucumber";

const path = "docs/catalog/checklist-validacion-componentes.md";
let checklist = "";

function approvalRow(text: string, field: string): string {
  const section = text.split("## Registro de aprobación")[1] ?? "";
  const match = section.match(new RegExp(`^\\| ${field} \\|(.*)\\|\\s*$`, "m"));
  return (match?.[1] ?? "").trim();
}

Given("el documento del checklist", () => {
  checklist = readFileSync(path, "utf8");
});

Then("la línea de estado del checklist concuerda con su registro de aprobación", () => {
  const state = checklist.match(/^estado: (propuesto|aprobado)/m)?.[1];
  assert.ok(state, "falta la línea de estado");
  const signed = approvalRow(checklist, "Aprobado por") !== "" && approvalRow(checklist, "Fecha") !== "";
  assert.equal(signed, state === "aprobado");
});

Then("existen los criterios CL-01 a CL-25 y cada uno cita su fuente", () => {
  for (let n = 1; n <= 25; n += 1) {
    const id = `CL-${String(n).padStart(2, "0")}`;
    const row = checklist.split("\n").find((line) => line.startsWith(`| ${id} |`));
    assert.ok(row, `falta ${id}`);
    assert.ok(row.split("|")[4]?.trim(), `${id} sin fuente`);
  }
});

Then("CL-19 y CL-20 existen y mientras el checklist siga propuesto se marcan como supuesto", () => {
  const proposed = /^estado: propuesto/m.test(checklist);
  for (const id of ["CL-19", "CL-20"]) {
    const row = checklist.split("\n").find((line) => line.startsWith(`| ${id} |`));
    assert.ok(row, `falta ${id}`);
    if (proposed) assert.match(row, /supuesto — verificar/);
  }
});

Then("declara que un componente que incumple un criterio no se acepta", () => {
  assert.match(checklist, /incumple un solo criterio CL no se acepta/);
});

Then("declara que un componente ausente de DESIGN.md se incluye si cumple todos los criterios", () => {
  assert.match(checklist, /ausente de `DESIGN\.md` se incluye si cumple todos los criterios CL/);
});
