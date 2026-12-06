import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { Given, Then, When } from "@cucumber/cucumber";
import { applyDensity, density, initDensity, type DensityMode } from "../../packages/ui/src/stores/density";
import { demandsOf44, MODES, px, REDUCED_TOKENS, targetViolations, tokensFor } from "../../packages/ui/tests/support/density-css";

interface DensityWorld {
  css: string;
  tokens: Map<string, string>;
  modes: Map<string, string>[];
  findings: string[];
  globals: Record<string, PropertyDescriptor>;
  failure: unknown;
}

const published = () => readFileSync(resolve(__dirname, "../../packages/tokens/css/tokens.css"), "utf8");

function withGlobals<T>(overrides: Record<string, PropertyDescriptor>, action: () => T): T {
  const previous = Object.keys(overrides).map((name) => [name, Object.getOwnPropertyDescriptor(globalThis, name)] as const);
  for (const [name, descriptor] of Object.entries(overrides)) Object.defineProperty(globalThis, name, { configurable: true, ...descriptor });
  try {
    return action();
  } finally {
    for (const [name, descriptor] of previous) {
      if (descriptor) Object.defineProperty(globalThis, name, descriptor);
      else delete (globalThis as Record<string, unknown>)[name];
    }
  }
}

Given("la hoja de tokens publicada", function (this: DensityWorld) {
  this.css = published();
});

Given("la hoja de tokens con {string} compacto en {string}", function (this: DensityWorld, token: string, value: string) {
  this.css = `${published()}\n[data-density='compact'] { ${token}: ${value}; }`;
});

Given("una preferencia guardada {string}", function (this: DensityWorld, saved: string) {
  this.globals = { localStorage: { value: { getItem: () => saved, setItem: () => undefined } } };
});

Given("un almacenamiento que lanza errores", function (this: DensityWorld) {
  const fail = () => { throw new Error("SecurityError"); };
  this.globals = { localStorage: { value: { getItem: fail, setItem: fail } } };
});

Given("un entorno sin documento", function (this: DensityWorld) {
  this.globals = { document: { value: undefined } };
});

When("se auditan los objetivos táctiles", function (this: DensityWorld) {
  this.findings = targetViolations(this.css);
});

When("se buscan exigencias de 44 px", function (this: DensityWorld) {
  this.findings = demandsOf44(this.css);
});

When("se inicializa la densidad pidiendo {string}", function (this: DensityWorld, mode: string) {
  density.mode = mode === "compact" ? "comfortable" : "compact";
  withGlobals(this.globals, () => initDensity({ mode: mode as DensityMode }));
});

When("se aplica la densidad", function (this: DensityWorld) {
  this.failure = undefined;
  withGlobals(this.globals, () => {
    assert.equal(typeof document, "undefined");
    try {
      applyDensity();
    } catch (error) {
      this.failure = error;
    }
  });
});

When("se leen los tokens sin atributo de densidad", function (this: DensityWorld) {
  this.tokens = tokensFor(this.css, "comfortable");
});

When("se comparan los modos compacto y cómodo", function (this: DensityWorld) {
  this.modes = MODES.map((mode) => tokensFor(this.css, mode));
});

Then("la auditoría rechaza {string}", function (this: DensityWorld, finding: string) {
  assert.deepEqual(this.findings, [finding]);
});

Then("la auditoría no rechaza ningún token", function (this: DensityWorld) {
  assert.deepEqual(this.findings, []);
});

Then("se señala la declaración {string}", function (this: DensityWorld, name: string) {
  assert.deepEqual(this.findings, [name]);
});

Then("no se señala ninguna declaración", function (this: DensityWorld) {
  assert.deepEqual(this.findings, []);
});

Then("el token {string} vale {string} en ambos modos", function (this: DensityWorld, token: string, value: string) {
  assert.deepEqual(MODES.map((mode) => tokensFor(this.css, mode).get(token)), [value, value]);
});

Then("la densidad activa es {string}", function (this: DensityWorld, mode: string) {
  assert.equal(density.mode, mode);
});

Then("no se produce ningún error", function (this: DensityWorld) {
  assert.equal(this.failure, undefined);
});

Then("{string} vale {string}", function (this: DensityWorld, token: string, value: string) {
  assert.equal(this.tokens.get(token), value);
});

Then("cada altura, espaciado y fila es menor en compacto", function (this: DensityWorld) {
  const [comfortable, compact] = this.modes;
  assert.ok(REDUCED_TOKENS.length >= 9);
  for (const token of REDUCED_TOKENS) assert.ok(px(compact, token) < px(comfortable, token), token);
});
