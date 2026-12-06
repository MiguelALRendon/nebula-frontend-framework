import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";
import { Given, Then, When } from "@cucumber/cucumber";
import { evaluarPresupuesto, type Budget, type BudgetEvaluation } from "../../packages/ui/src/utils/quality/budget";

const ROOT = resolve(__dirname, "../..");
const MEASURE_TIMEOUT = 120000;

interface PerfWorld {
  budget?: Budget;
  name?: string;
  weight?: { js: number; css: number };
  evaluation?: BudgetEvaluation;
  run?: { status: number | null; output: string };
}

Given(
  "un presupuesto con base de {float} kB de JS y {float} kB de CSS y tope de {float} kB de JS y {float} kB de CSS",
  function (this: PerfWorld, baseJs: number, baseCss: number, topeJs: number, topeCss: number) {
    this.budget = { base: { js: baseJs, css: baseCss }, tope: { js: topeJs, css: topeCss }, entradas: {} };
  },
);

Given("la entrada {string} pesa {float} kB de JS y {float} kB de CSS", function (this: PerfWorld, name: string, js: number, css: number) {
  this.name = name;
  this.weight = { js, css };
});

Given("la entrada {string} tiene un límite de {float} kB de JS sin motivo", function (this: PerfWorld, name: string, js: number) {
  assert.ok(this.budget, "falta el presupuesto");
  this.budget.entradas = { ...this.budget.entradas, [name]: { js } };
});

Given(
  "la entrada {string} tiene un límite de {float} kB de JS con motivo {string}",
  function (this: PerfWorld, name: string, js: number, motivo: string) {
    assert.ok(this.budget, "falta el presupuesto");
    this.budget.entradas = { ...this.budget.entradas, [name]: { js, motivo } };
  },
);

When("se evalúa el presupuesto de la entrada", function (this: PerfWorld) {
  assert.ok(this.budget && this.name && this.weight, "faltan datos del presupuesto");
  this.evaluation = evaluarPresupuesto(this.name, this.weight, this.budget);
});

Then("el presupuesto pasa", function (this: PerfWorld) {
  assert.deepEqual(this.evaluation?.failures, []);
  assert.equal(this.evaluation?.exitCode, 0);
});

Then("el presupuesto falla con código {int}", function (this: PerfWorld, code: number) {
  assert.equal(this.evaluation?.exitCode, code);
});

Then("el informe menciona {string}", function (this: PerfWorld, text: string) {
  const report = (this.evaluation?.failures ?? []).join("\n");
  assert.ok(report.includes(text), `"${text}" no aparece en: ${report}`);
});

When(
  "se mide la entrada {string} de la fixture con la biblioteca pesada {string}",
  { timeout: MEASURE_TIMEOUT },
  function (this: PerfWorld, name: string, marker: string) {
    const result = spawnSync(
      "node",
      ["scripts/measure-entry-weight.mjs", name, "--entries", "packages/ui/e2e/fixtures/perf-entries.json", "--heavy", marker],
      { cwd: ROOT, encoding: "utf8" },
    );
    this.run = { status: result.status, output: `${result.stdout}${result.stderr}` };
  },
);

When("se mide la entrada {string} del proyecto", { timeout: MEASURE_TIMEOUT }, function (this: PerfWorld, name: string) {
  const result = spawnSync("node", ["scripts/measure-entry-weight.mjs", name], { cwd: ROOT, encoding: "utf8" });
  this.run = { status: result.status, output: `${result.stdout}${result.stderr}` };
});

Then("la medición termina con código {int}", function (this: PerfWorld, code: number) {
  assert.equal(this.run?.status, code, this.run?.output);
});

Then("la salida de la medición menciona {string}", function (this: PerfWorld, text: string) {
  assert.ok(this.run?.output.includes(text), `"${text}" no aparece en: ${this.run?.output}`);
});
