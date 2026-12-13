import assert from "node:assert/strict";
import { VARIANTS } from "../../packages/ui/e2e/variants";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { Given, Then, When } from "@cucumber/cucumber";
import { buildMatrix, missingMatrixSpecs, specPathFor, type Combo } from "../../packages/ui/src/utils/quality/matrix";

const ROOT = resolve(__dirname, "../..");
const read = (file: string) => readFileSync(resolve(ROOT, file), "utf8");

interface VisualWorld {
  tolerance?: number;
  updateSnapshots?: unknown;
  totalPixels?: number;
  gateFails?: boolean;
  matrix?: Combo[];
  storyPath?: string;
  specs?: Map<string, string | undefined>;
  missing?: string[];
  reviewed?: boolean;
}

const configValues = (file: string) => {
  const source = read(file);
  const ratio = source.match(/maxDiffPixelRatio:\s*([0-9.]+)/);
  const update = source.match(/updateSnapshots:\s*'([a-z]+)'/);
  assert.ok(ratio, "playwright.config.ts no declara maxDiffPixelRatio");
  return { tolerance: Number(ratio[1]), updateSnapshots: update?.[1] };
};

Given("la tolerancia de captura de {string}", function (this: VisualWorld, file: string) {
  const { tolerance, updateSnapshots } = configValues(file);
  this.tolerance = tolerance;
  this.updateSnapshots = updateSnapshots;
});

Given("una captura de referencia de {int} x {int} píxeles", function (this: VisualWorld, width: number, height: number) {
  this.totalPixels = width * height;
});

When("la captura nueva difiere en {int} píxeles por un cambio de sombra", function (this: VisualWorld, pixels: number) {
  assert.ok(this.tolerance !== undefined && this.totalPixels !== undefined, "falta la configuración");
  this.gateFails = pixels / this.totalPixels > this.tolerance;
});

When("la captura nueva difiere en {int} píxeles", function (this: VisualWorld, pixels: number) {
  assert.ok(this.tolerance !== undefined && this.totalPixels !== undefined, "falta la configuración");
  this.gateFails = pixels / this.totalPixels > this.tolerance;
});

Then("la compuerta visual falla", function (this: VisualWorld) {
  assert.equal(this.gateFails, true);
});

Then("la compuerta visual pasa", function (this: VisualWorld) {
  assert.equal(this.gateFails, false);
});

Then("la compuerta no actualiza las referencias por sí sola", function (this: VisualWorld) {
  assert.equal(this.updateSnapshots, "none");
});

When("se construye la matriz de combinaciones", function (this: VisualWorld) {
  this.matrix = buildMatrix();
});

Then("la matriz tiene {int} combinaciones sin repetir", function (this: VisualWorld, count: number) {
  assert.ok(this.matrix);
  assert.equal(this.matrix.length, count);
  assert.equal(new Set(this.matrix.map((combo) => combo.id)).size, count);
});

Then("{int} combinaciones usan movimiento {string}", function (this: VisualWorld, count: number, motion: string) {
  assert.ok(this.matrix);
  assert.equal(this.matrix.filter((combo) => combo.motion === motion).length, count);
});

Then("{int} combinaciones usan densidad {string}", function (this: VisualWorld, count: number, density: string) {
  assert.ok(this.matrix);
  assert.equal(this.matrix.filter((combo) => combo.density === density).length, count);
});

Then("{int} combinaciones usan el tema {string}", function (this: VisualWorld, count: number, theme: string) {
  assert.ok(this.matrix);
  assert.equal(this.matrix.filter((combo) => combo.theme === theme).length, count);
});

Given("la historia {string} sin spec visual", function (this: VisualWorld, story: string) {
  this.storyPath = story;
  this.specs = new Map();
});

Given("la historia {string} con un spec que no usa la matriz", function (this: VisualWorld, story: string) {
  this.storyPath = story;
  this.specs = new Map([[specPathFor(story), "test('captura', async () => {})"]]);
});

Given("la historia real {string}", function (this: VisualWorld, story: string) {
  this.storyPath = story;
  const spec = specPathFor(story);
  this.specs = new Map([[spec, readFileSync(resolve(ROOT, "packages/ui", spec), "utf8")]]);
});

When("se revisa la regla de la matriz", function (this: VisualWorld) {
  assert.ok(this.storyPath && this.specs, "falta la historia");
  this.missing = missingMatrixSpecs([specPathFor(this.storyPath)], this.specs);
  this.reviewed = true;
});

Then("la regla señala {string}", function (this: VisualWorld, spec: string) {
  assert.ok(this.reviewed, "no se revisó nada");
  assert.deepEqual(this.missing, [spec]);
});

Then("la regla no señala nada", function (this: VisualWorld) {
  assert.ok(this.reviewed, "no se revisó nada");
  assert.deepEqual(this.missing, []);
});

const specStates = (spec: string): readonly string[] => {
  const reference = spec.match(/const ESTADOS: readonly string\[\] = VARIANTS\.(\w+)/);
  assert.ok(reference, "el spec no declara ESTADOS");
  return VARIANTS[reference[1] as keyof typeof VARIANTS];
};

const listOf = (states: string) => states.split(",").map((state) => state.trim());

Then("la historia declara los estados {string}", function (this: VisualWorld, states: string) {
  assert.ok(this.storyPath);
  const story = read(this.storyPath);
  const declared = [...story.matchAll(/\{\s*id:\s*'([a-z]+)'/g)].map((match) => match[1]);
  assert.deepEqual(declared, listOf(states));
  assert.match(story, /<Story id="nbutton"/);
  assert.match(story, /:id="`nbutton-\$\{estado\.id\}`"/);
});

Then("el spec visual captura los mismos estados", function (this: VisualWorld) {
  assert.ok(this.storyPath);
  const spec = read(`packages/ui/${specPathFor(this.storyPath)}`);
  const captured = [...specStates(spec)];
  const story = read(this.storyPath);
  const declared = [...story.matchAll(/\{\s*id:\s*'([a-z]+)'/g)].map((match) => match[1]);
  assert.deepEqual(captured, declared);
  assert.match(spec, /toHaveScreenshot/);
});

Then("la matriz cubre los temas {string} y {string}", function (this: VisualWorld, first: string, second: string) {
  const themes = new Set(buildMatrix().map((combo) => combo.theme));
  assert.deepEqual([...themes].sort(), [first, second].sort());
});
