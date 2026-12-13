import assert from "node:assert/strict";
import { VARIANTS } from "../../packages/ui/e2e/variants";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { Given, Then, When } from "@cucumber/cucumber";
import { mount, type VueWrapper } from "@vue/test-utils";
import NButton from "../../packages/ui/src/components/NButton.vue";
import { meetsContrast, type ContrastKind } from "../../packages/ui/src/utils/quality/contrast";
import { wcagStatus } from "../../packages/ui/src/utils/quality/baseline";
import { buildMatrix } from "../../packages/ui/src/utils/quality/matrix";

const ROOT = resolve(__dirname, "../..");
const read = (file: string) => readFileSync(resolve(ROOT, file), "utf8");

interface A11yWorld {
  ratio?: number;
  accepted?: boolean;
  button?: VueWrapper;
  css?: string;
  document?: string;
  registry?: string;
  spec?: string;
}

Given("una razón de contraste de {float}:1", function (this: A11yWorld, ratio: number) {
  this.ratio = ratio;
});

When("se evalúa como {word}", function (this: A11yWorld, kind: string) {
  assert.ok(this.ratio !== undefined, "falta la razón");
  assert.ok(kind === "texto" || kind === "icono" || kind === "foco", `tipo desconocido ${kind}`);
  this.accepted = meetsContrast(this.ratio, kind as ContrastKind);
});

Then("el contraste se rechaza", function (this: A11yWorld) {
  assert.equal(this.accepted, false);
});

Then("el contraste se acepta", function (this: A11yWorld) {
  assert.equal(this.accepted, true);
});

Given("un botón {string} solo-icono sin etiqueta", function (this: A11yWorld, name: string) {
  assert.equal(name, "NButton");
  this.button = mount(NButton, { props: { icon: "plus" } });
});

Given("un botón {string} solo-icono con la etiqueta {string}", function (this: A11yWorld, name: string, label: string) {
  assert.equal(name, "NButton");
  this.button = mount(NButton, { props: { icon: "plus", label } });
});

Then("el botón no tiene nombre accesible", function (this: A11yWorld) {
  assert.ok(this.button);
  const element = this.button.element as HTMLElement;
  assert.equal(element.getAttribute("aria-label"), null);
  assert.equal((element.textContent ?? "").trim(), "");
  this.button.unmount();
});

Then("el botón tiene el nombre accesible {string}", function (this: A11yWorld, label: string) {
  assert.ok(this.button);
  assert.equal((this.button.element as HTMLElement).getAttribute("aria-label"), label);
  this.button.unmount();
});

Then("la fixture {string} usa un botón solo-icono sin etiqueta", function (fixture: string) {
  const source = read(fixture);
  assert.match(source, /<NButton\s+icon="[a-z-]+"\s*\/>/);
  assert.doesNotMatch(source, /label=/);
});

Given("las reglas de movimiento reducido de {string}", function (this: A11yWorld, file: string) {
  this.css = read(file);
});

const durationOf = (css: string, selector: string): string | undefined => {
  css = css.replace(/\s+/g, " ");
  const start = css.indexOf(selector);
  if (start < 0) return undefined;
  const block = css.slice(start, css.indexOf("}", start));
  return block.match(/transition-duration:\s*([0-9.]+ms)/)?.[1];
};

Then("la preferencia forzada fija la duración de transición en {string}", function (this: A11yWorld, expected: string) {
  assert.ok(this.css);
  assert.equal(durationOf(this.css, "html[data-motion='reduce'] *, "), expected);
});

Then("la preferencia del sistema fija la duración de transición en {string}", function (this: A11yWorld, expected: string) {
  assert.ok(this.css);
  const media = this.css.slice(this.css.indexOf("@media (prefers-reduced-motion: reduce)"));
  assert.equal(durationOf(media, "html:not([data-motion='full']) *, "), expected);
});

Given("el documento {string}", function (this: A11yWorld, file: string) {
  this.document = read(file);
});

Then("el documento declara que se reduce el efecto y no el contraste", function (this: A11yWorld) {
  assert.ok(this.document);
  assert.match(this.document, /se reduce el efecto, no el contraste/);
  assert.match(this.document, /4,5:1/);
  assert.match(this.document, /3:1/);
});

Then("la fixture {string} tiene una variante {string}", function (fixture: string, variant: string) {
  assert.match(read(fixture), new RegExp(`id:\\s*'${variant}'`));
  assert.match(read(fixture), /backdrop-filter:\s*blur\(var\(--glass-blur\)\)/);
});

Given("el registro de validación {string}", function (this: A11yWorld, file: string) {
  this.registry = read(file);
});

Then("el estado de la auditoría WCAG 2.2 AA es {string}", function (this: A11yWorld, expected: string) {
  assert.ok(this.registry);
  const line = this.registry.match(/^Auditoria WCAG 2\.2 AA:.*$/m);
  assert.ok(line, "el registro no tiene la línea de auditoría");
  const status = wcagStatus(this.registry);
  assert.equal(line[0].replace(/\s+/g, " ").trim(), `Auditoria WCAG 2.2 AA: ${status}`, "la línea de auditoría no tiene un formato válido");
  assert.equal(status, expected);
  assert.equal(wcagStatus(undefined), expected);
});

const specStates = (spec: string): readonly string[] => {
  const reference = spec.match(/const ESTADOS: readonly string\[\] = VARIANTS\.(\w+)/);
  assert.ok(reference, "el spec no declara ESTADOS");
  return VARIANTS[reference[1] as keyof typeof VARIANTS];
};

Given("el spec {string}", function (this: A11yWorld, file: string) {
  this.spec = read(file);
});

Then("el spec audita los {int} estados en las {int} combinaciones de la matriz", function (this: A11yWorld, states: number, combos: number) {
  assert.ok(this.spec);
  assert.equal(specStates(this.spec).length, states);
  assert.equal(buildMatrix().length, combos);
  assert.match(this.spec, /for \(const combo of buildMatrix\(\)\)/);
  assert.match(this.spec, /auditStory\(/);
});

Then("el spec exige texto desde {float} e iconos desde {int}", function (this: A11yWorld, text: number, icon: number) {
  assert.ok(this.spec);
  assert.equal(meetsContrast(text, "texto"), true);
  assert.equal(meetsContrast(text - 0.01, "texto"), false);
  assert.equal(meetsContrast(icon, "icono"), true);
  assert.equal(meetsContrast(icon - 0.01, "icono"), false);
  assert.match(this.spec, /'texto'/);
  assert.match(this.spec, /'icono'/);
  assert.match(this.spec, /meetsContrast\(ratio, kind\)/);
});
