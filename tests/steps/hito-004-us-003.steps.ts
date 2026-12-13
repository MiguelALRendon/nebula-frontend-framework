import assert from "node:assert/strict";
import { After, Given, Then, When } from "@cucumber/cucumber";
import { mount, type VueWrapper } from "@vue/test-utils";
import { h } from "vue";
import NebulaCurrencyInput from "../../packages/ui/src/components/NebulaCurrencyInput.vue";
import NebulaNumberInput from "../../packages/ui/src/components/NebulaNumberInput.vue";
import NebulaPercentInput from "../../packages/ui/src/components/NebulaPercentInput.vue";
import NebulaProvider from "../../packages/ui/src/components/NebulaProvider.vue";
import { setLocale } from "../../packages/ui/src/utils/i18n";
import { registerRegion } from "../../packages/ui/src/utils/region";

interface NumericWorld {
  control?: VueWrapper;
}

After({ tags: "@numericas" }, function (this: NumericWorld) {
  this.control?.unmount();
  setLocale("es");
});

type Component = typeof NebulaNumberInput | typeof NebulaCurrencyInput | typeof NebulaPercentInput;

function build(world: NumericWorld, component: Component, props: Record<string, unknown>, locale?: "en") {
  world.control?.unmount();
  const all = {
    label: "Campo",
    region: "mx",
    "onUpdate:modelValue": (value: unknown) => void world.control!.setProps({ modelValue: value as number | null }),
    ...props,
  };
  world.control = (locale
    ? mount(NebulaProvider, { props: { locale }, slots: { default: () => h(component as never, all) }, attachTo: document.body })
    : mount(component as never, { props: all, attachTo: document.body })) as unknown as VueWrapper;
}

const input = (world: NumericWorld) => world.control!.find("input");
const emittedValues = (world: NumericWorld) =>
  (world.control!.emitted("update:modelValue") ?? world.control!.findComponent(component(world)).emitted("update:modelValue"))?.map((args) => (args as unknown[])[0]);
const component = (world: NumericWorld): Component =>
  [NebulaNumberInput, NebulaCurrencyInput, NebulaPercentInput].find((candidate) => world.control!.findComponent(candidate as never).exists()) as Component;

async function typeAndConfirm(world: NumericWorld, text: string) {
  await input(world).trigger("focus");
  await input(world).setValue(text);
  await input(world).trigger("blur");
}

Given("un campo numérico con el valor {int}", function (this: NumericWorld, value: number) {
  build(this, NebulaNumberInput, { modelValue: value });
});

Given("un campo numérico en inglés con el valor {int}", function (this: NumericWorld, value: number) {
  build(this, NebulaNumberInput, { modelValue: value }, "en");
});

Given("un campo numérico de 0 a 3 con paso 1 en 0", function (this: NumericWorld) {
  build(this, NebulaNumberInput, { modelValue: 0, min: 0, max: 3, step: 1 });
});

Given("una región de prueba {string} con separadores alemanes para cifras", function (id: string) {
  try {
    registerRegion({ id, locale: "de-DE", currency: "EUR", firstDayOfWeek: 1 });
  } catch {
    assert.ok(true);
  }
});

Given("un campo numérico en la región {string} con el valor {int}", function (this: NumericWorld, region: string, value: number) {
  build(this, NebulaNumberInput, { modelValue: value, region });
});

Given("un campo de importe sin negativos", function (this: NumericWorld) {
  build(this, NebulaCurrencyInput, { modelValue: null, allowNegative: false });
});

Given("un campo de importe con el valor {float}", function (this: NumericWorld, value: number) {
  build(this, NebulaCurrencyInput, { modelValue: value });
});

Given("un campo de porcentaje con el valor {int}", function (this: NumericWorld, value: number) {
  build(this, NebulaPercentInput, { modelValue: value });
});

Given("un campo de porcentaje con el valor {int} y paso {float}", function (this: NumericWorld, value: number, step: number) {
  build(this, NebulaPercentInput, { modelValue: value, step });
});

When("se escribe {string} y se confirma", async function (this: NumericWorld, text: string) {
  await typeAndConfirm(this, text);
});

When("se escribe {string} en el importe y se confirma", async function (this: NumericWorld, text: string) {
  await typeAndConfirm(this, text);
});

When("se escribe {string} en el porcentaje y se confirma", async function (this: NumericWorld, text: string) {
  await typeAndConfirm(this, text);
});

When("se pulsa más {int} veces", async function (this: NumericWorld, times: number) {
  for (let index = 0; index < times; index += 1) {
    await this.control!.findAll("button")[1].trigger("click");
    await this.control!.vm.$nextTick();
  }
});

When("se pulsa la flecha arriba en el porcentaje", async function (this: NumericWorld) {
  await input(this).trigger("keydown", { key: "ArrowUp" });
});

Then("el campo numérico muestra {string} y avisa {string}", function (this: NumericWorld, shown: string, warning: string) {
  assert.equal(input(this).element.value, shown);
  assert.equal(this.control!.find("[role=alert]").text(), warning);
});

Then("el campo numérico no emite ningún valor", function (this: NumericWorld) {
  assert.equal(emittedValues(this), undefined);
});

Then("el campo numérico emite {float}", function (this: NumericWorld, value: number) {
  const values = emittedValues(this)!;
  assert.equal(values[values.length - 1], value);
});

Then("el campo numérico emite nulo", function (this: NumericWorld) {
  assert.deepEqual(emittedValues(this), [null]);
});

Then("el botón más está deshabilitado", function (this: NumericWorld) {
  assert.notEqual(this.control!.findAll("button")[1].attributes("disabled"), undefined);
});

Then("el importe emite {float}", function (this: NumericWorld, value: number) {
  const values = emittedValues(this)!;
  assert.equal(values[values.length - 1], value);
});

Then("el importe muestra {string}", async function (this: NumericWorld, text: string) {
  await this.control!.vm.$nextTick();
  assert.equal(input(this).element.value, text);
});

Then("el porcentaje emite {float}", function (this: NumericWorld, value: number) {
  const values = emittedValues(this)!;
  assert.equal(values[values.length - 1], value);
});
