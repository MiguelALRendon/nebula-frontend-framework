import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { After, Given, Then, When } from "@cucumber/cucumber";
import * as lucide from "@lucide/vue";
import { icons } from "../../packages/ui/src/icons";
import { createI18n } from "../../packages/ui/src/utils/i18n";
import { hasStatus, registerStatuses, resolveStatus, type StatusDefinition, type StatusTone } from "../../packages/ui/src/utils/status";
import { contrastViolations, toneContrast, type Theme } from "../../packages/ui/tests/support/contrast";
import { numericViolations } from "../../packages/ui/tests/support/css-rules";
import { catalogRows, pascalCase, registryKey, toneNames, type CatalogRow } from "../../packages/ui/tests/support/status-catalog";

interface StatusWorld {
  failure?: Error;
  css: string;
  findings: string[];
  cell?: HTMLElement;
  sheet?: HTMLStyleElement;
  theme: Theme;
  rows: CatalogRow[];
  tones: Map<string, string>;
  resolved: StatusDefinition[];
}

const read = (path: string) => readFileSync(resolve(__dirname, "../..", path), "utf8");
const baseCss = () => read("packages/tokens/css/base.css");
const tokensCss = () => read("packages/tokens/css/tokens.css");
const capture = (action: () => void): Error | undefined => {
  try {
    action();
  } catch (error) {
    return error as Error;
  }
};
const entry = (tone: string) => ({ tone: tone as StatusTone, icon: "info", labelKey: "erp.status.x" });

After({ tags: "@estados" }, function (this: StatusWorld) {
  this.cell?.remove();
  this.sheet?.remove();
});

Given("la hoja base con las cifras alineadas en {string}", function (this: StatusWorld, align: string) {
  assert.deepEqual(numericViolations(baseCss()), []);
  this.css = `${baseCss()}\n.n-num { text-align: ${align}; }`;
});

Given("una celda con la clase numérica y la cifra {string}", function (this: StatusWorld, figure: string) {
  this.sheet = document.createElement("style");
  this.sheet.textContent = baseCss().replace(/@import[^;]*;/g, "");
  document.head.append(this.sheet);
  this.cell = document.createElement("span");
  this.cell.textContent = figure;
  document.body.append(this.cell);
  assert.notEqual(getComputedStyle(this.cell).textAlign, "right");
  this.cell.className = "n-num";
});

When("se resuelve el sub-estado {string}", function (this: StatusWorld, id: string) {
  this.failure = capture(() => resolveStatus(id));
});

When("el generador registra el estado {string} con el tono {string} junto a uno válido", function (this: StatusWorld, id: string, tone: string) {
  this.failure = capture(() => registerStatuses({ "erp-valido": entry("info"), [id]: entry(tone) }));
});

When("el generador registra el estado {string} con el tono {string}", function (this: StatusWorld, id: string, tone: string) {
  this.failure = capture(() => registerStatuses({ [id]: entry(tone) }));
});

When("se auditan las cifras numéricas", function (this: StatusWorld) {
  this.findings = numericViolations(this.css);
});

When("se mide el contraste de los tonos en el tema {string}", function (this: StatusWorld, theme: Theme) {
  this.theme = theme;
});

When("se resuelven todos los sub-estados del catálogo de estados", function (this: StatusWorld) {
  const catalog = read("docs/catalog/catalogo-subestados.md");
  this.rows = catalogRows(catalog);
  this.tones = toneNames(catalog);
  this.resolved = this.rows.map((row) => resolveStatus(row.id));
});

Then("la resolución falla nombrando {string}", function (this: StatusWorld, id: string) {
  assert.equal(this.failure?.message, `Sub-estado desconocido: ${id}`);
  assert.equal(hasStatus(id), false);
});

Then("el registro se rechaza nombrando {string}", function (this: StatusWorld, id: string) {
  assert.ok(this.failure instanceof Error);
  assert.ok(this.failure.message.includes(id), this.failure.message);
});

Then("ninguno de los dos estados queda registrado", function () {
  assert.deepEqual([hasStatus("erp-valido"), hasStatus("erp-quinto")], [false, false]);
});

Then("el sub-estado {string} se resuelve con el tono {string}", function (id: string, tone: string) {
  assert.equal(resolveStatus(id).tone, tone);
});

Then("la auditoría de cifras señala {string}", function (this: StatusWorld, name: string) {
  assert.deepEqual(this.findings, [name]);
});

Then("la celda se alinea a la derecha con cifras tabulares", function (this: StatusWorld) {
  const style = getComputedStyle(this.cell!);
  assert.equal(style.textAlign, "right");
  assert.equal(style.getPropertyValue("font-variant-numeric"), "tabular-nums");
});

Then("todo texto llega a 4.5 y todo icono a 3", function (this: StatusWorld) {
  const measured = toneContrast(tokensCss()).filter((measure) => measure.theme === this.theme);
  assert.equal(measured.length, 32);
  assert.ok(measured.every((measure) => measure.ratio >= (measure.pair === "fg" ? 4.5 : 3)));
  assert.deepEqual(contrastViolations(tokensCss()).filter((violation) => violation.startsWith(this.theme)), []);
});

Then("cada uno coincide con su fila en tono, icono, texto en español y texto en inglés", function (this: StatusWorld) {
  assert.equal(this.rows.length, 32);
  const es = createI18n({ locale: "es" });
  const en = createI18n({ locale: "en" });
  const glyphs = lucide as unknown as Record<string, unknown>;
  this.rows.forEach((row, index) => {
    const found = this.resolved[index];
    assert.equal(found.tone, this.tones.get(row.tone), row.id);
    assert.equal(found.icon, registryKey(row.icon), row.id);
    assert.ok(glyphs[pascalCase(row.icon)], row.icon);
    assert.equal(icons[found.icon], glyphs[pascalCase(row.icon)], row.id);
    assert.deepEqual([es.t(found.labelKey), en.t(found.labelKey)], [row.es, row.en], row.id);
  });
});
