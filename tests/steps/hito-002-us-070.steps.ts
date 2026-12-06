import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { After, Before, Given, Then, When } from "@cucumber/cucumber";
import { mount, type VueWrapper } from "@vue/test-utils";
import { nextTick } from "vue";
import NDatePicker from "../../packages/ui/src/components/NDatePicker.vue";
import { setLocale } from "../../packages/ui/src/utils/i18n";
import { formatDate, formatMoney, loadRegions, regionState, registerRegion, setRegion } from "../../packages/ui/src/utils/region";

interface RegionWorld {
  failure?: Error;
  warnings: string[];
  restore: () => void;
  wrapper?: VueWrapper;
}

const spaces = (text: string) => text.replace(/\s/g, " ");

const attempt = (world: RegionWorld, action: () => void) => {
  try { action(); } catch (error) { world.failure = error as Error; }
};

Before({ tags: "@region" }, function (this: RegionWorld) {
  const original = console.warn;
  this.warnings = [];
  console.warn = (text: string) => { this.warnings.push(String(text)); };
  this.restore = () => { console.warn = original; };
  setLocale("es");
  setRegion("mx");
});

After({ tags: "@region" }, function (this: RegionWorld) {
  this.wrapper?.unmount();
  this.restore();
  setLocale("es");
  setRegion("mx");
});

Given("la región activa {string}", function (id: string) {
  setRegion(id);
  assert.equal(regionState.active, id);
});

Given("un calendario abierto en la región por defecto", async function (this: RegionWorld) {
  this.wrapper = mount(NDatePicker, { props: { today: "2026-03-15" }, global: { stubs: { teleport: true } } });
  await this.wrapper.find("button.control").trigger("click");
  assert.equal(this.wrapper.find("[role=columnheader]").text(), "L");
});

When("se fija la región {string} {int} veces", function (id: string, times: number) {
  setRegion("us");
  for (let round = 0; round < times; round++) setRegion(id);
});

When("se registra la región {string} con locale {string} y moneda {string}", function (this: RegionWorld, id: string, locale: string, currency: string) {
  attempt(this, () => registerRegion({ id, locale, currency, firstDayOfWeek: 1 }));
});

When("se carga el texto de regiones {string}", function (this: RegionWorld, text: string) {
  attempt(this, () => loadRegions(text));
});

When("se carga un lote con la región válida {string} y otra sin locale", function (this: RegionWorld, id: string) {
  attempt(this, () => loadRegions([{ id, locale: "es-PE", currency: "PEN", firstDayOfWeek: 1 }, { id: `${id}-2`, currency: "PEN", firstDayOfWeek: 1 } as never]));
});

When("se carga el archivo de regiones de la demo", function () {
  loadRegions(readFileSync(path.resolve(__dirname, "../../apps/demo/src/nebula.regions.json"), "utf8"));
});

When("cambia la región activa a {string}", async function (id: string) {
  setRegion(id);
  assert.equal(regionState.active, id);
  await nextTick();
});

Then("la región activa es {string}", function (id: string) {
  assert.equal(regionState.active, id);
});

Then("se ha emitido {int} aviso de región", function (this: RegionWorld, count: number) {
  assert.equal(this.warnings.filter((text) => text.includes("Región desconocida")).length, count);
});

Then("la operación falla con {string}", function (this: RegionWorld, fragment: string) {
  assert.ok(this.failure, "se esperaba un error");
  assert.ok(this.failure.message.includes(fragment), this.failure.message);
});

Then("la región {string} sigue sin existir", function (this: RegionWorld, id: string) {
  setRegion(id);
  assert.equal(regionState.active, "mx");
});

Then("la fecha {string} en formato numérico es {string}", function (value: string, expected: string) {
  assert.equal(formatDate(value), expected);
});

Then("la fecha {string} en formato largo es {string}", function (value: string, expected: string) {
  assert.equal(formatDate(value, { day: "numeric", month: "long", year: "numeric" }), expected);
});

Then("el importe {float} con código de moneda es {string}", function (value: number, expected: string) {
  assert.equal(spaces(formatMoney(value, { currencyDisplay: "code" })), expected);
});

Then("el importe {float} es {string}", function (value: number, expected: string) {
  assert.equal(spaces(formatMoney(value)), expected);
});

Then("el primer día de la cabecera es {string}", function (this: RegionWorld, expected: string) {
  assert.equal(this.wrapper!.find("[role=columnheader]").text(), expected);
});
