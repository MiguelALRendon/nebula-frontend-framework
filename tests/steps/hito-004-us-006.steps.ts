import assert from "node:assert/strict";
import { After, Given, Then, When } from "@cucumber/cucumber";
import { mount, type VueWrapper } from "@vue/test-utils";
import { h } from "vue";
import NebulaDateRangePicker from "../../packages/ui/src/components/NebulaDateRangePicker.vue";
import NebulaDateTimePicker from "../../packages/ui/src/components/NebulaDateTimePicker.vue";
import NebulaMonthPicker from "../../packages/ui/src/components/NebulaMonthPicker.vue";
import NebulaProvider from "../../packages/ui/src/components/NebulaProvider.vue";
import NebulaTimePicker from "../../packages/ui/src/components/NebulaTimePicker.vue";
import { setLocale } from "../../packages/ui/src/utils/i18n";

interface PickerWorld {
  control?: VueWrapper;
}

After({ tags: "@selectores" }, function (this: PickerWorld) {
  this.control?.unmount();
  document.body.querySelectorAll("[role=dialog]").forEach((node) => node.remove());
  setLocale("es");
});

const settle = async (world: PickerWorld) => {
  await world.control!.vm.$nextTick();
  await world.control!.vm.$nextTick();
  await new Promise((resolve) => setTimeout(resolve, 0));
};
const click = async (world: PickerWorld, selector: string) => {
  (document.body.querySelector(selector) as HTMLElement).click();
  await settle(world);
};

function build(world: PickerWorld, component: unknown, props: Record<string, unknown>, locale?: "en") {
  world.control?.unmount();
  const all = {
    label: "Campo",
    "onUpdate:modelValue": (value: unknown) => void world.control!.setProps({ modelValue: value } as never),
    ...props,
  };
  world.control = (locale
    ? mount(NebulaProvider, { props: { locale }, slots: { default: () => h(component as never, all) }, attachTo: document.body })
    : mount(component as never, { props: all, attachTo: document.body })) as unknown as VueWrapper;
}

const emitted = (world: PickerWorld, component: unknown) =>
  (world.control!.emitted("update:modelValue") ?? world.control!.findComponent(component as never).emitted("update:modelValue"))?.map((args) => (args as unknown[])[0]);

Given("un selector de hora con el valor {string}", function (this: PickerWorld, modelValue: string) {
  build(this, NebulaTimePicker, { modelValue });
});

When("se escribe {string} en el selector de hora y se confirma", async function (this: PickerWorld, text: string) {
  const input = this.control!.find("input");
  await input.setValue(text);
  await input.trigger("blur");
});

Then("el selector de hora muestra {string} y no emite nada", function (this: PickerWorld, text: string) {
  assert.equal((this.control!.find("input").element as HTMLInputElement).value, text);
  assert.equal(this.control!.emitted("update:modelValue"), undefined);
});

Then("el selector de hora emite {string}", function (this: PickerWorld, value: string) {
  const values = this.control!.emitted("update:modelValue")!.map((args) => args[0]);
  assert.equal(values[values.length - 1], value);
});

Given("un selector de fecha y hora con hoy {string}", function (this: PickerWorld, today: string) {
  build(this, NebulaDateTimePicker, { modelValue: "", today, region: "mx" });
});

When("se abre el selector de fecha y hora", async function (this: PickerWorld) {
  await this.control!.find("button.dt-field").trigger("click");
  await settle(this);
});

When("se elige el día {string} en el selector de fecha y hora", async function (this: PickerWorld, iso: string) {
  await click(this, `[data-iso="${iso}"]`);
});

When("se elige la hora {int} y el minuto {int} en el selector de fecha y hora", async function (this: PickerWorld, hour: number, minute: number) {
  await click(this, `[data-list=hour][data-value="${hour}"]`);
  await click(this, `[data-list=minute][data-value="${minute}"]`);
});

Then("el selector de fecha y hora no emite nada", function (this: PickerWorld) {
  assert.equal(emitted(this, NebulaDateTimePicker), undefined);
});

Then("el selector de fecha y hora emitió por último {string}", function (this: PickerWorld, value: string) {
  const values = emitted(this, NebulaDateTimePicker)!;
  assert.equal(values[values.length - 1], value);
});

Given("un selector de rango con hoy {string}", function (this: PickerWorld, today: string) {
  build(this, NebulaDateRangePicker, { modelValue: null, today, region: "mx" });
});

Given("un selector de rango en la región {string} con hoy {string}", function (this: PickerWorld, region: string, today: string) {
  build(this, NebulaDateRangePicker, { modelValue: null, today, region });
});

When("se abre el selector de rango", async function (this: PickerWorld) {
  document.body.querySelectorAll("[role=dialog]").forEach((node) => node.remove());
  await this.control!.find("button.dr-field").trigger("click");
  await settle(this);
});

When("se elige el día {string} en el selector de rango", async function (this: PickerWorld, iso: string) {
  await click(this, `[data-iso="${iso}"]`);
});

When("se pulsa el atajo {string}", async function (this: PickerWorld, label: string) {
  const button = [...document.body.querySelectorAll<HTMLElement>(".dr-shortcuts button")].find((candidate) => candidate.textContent?.trim() === label);
  assert.ok(button, `falta el atajo ${label}`);
  button.click();
  await settle(this);
});

Then("el selector de rango emitió {string} a {string}", function (this: PickerWorld, start: string, end: string) {
  const values = emitted(this, NebulaDateRangePicker)!;
  assert.deepEqual(values[values.length - 1], { start, end });
});

Then("el selector de rango no emitió nada", function (this: PickerWorld) {
  assert.equal(emitted(this, NebulaDateRangePicker), undefined);
});

Then("el primer día de la semana mostrado es {string}", function (this: PickerWorld, letter: string) {
  assert.equal(document.body.querySelector("[role=columnheader]")!.textContent, letter);
});

Given("un selector de mes con valor {string} mínimo {string} y máximo {string}", function (this: PickerWorld, modelValue: string, min: string, max: string) {
  build(this, NebulaMonthPicker, { modelValue, min: min || undefined, max: max || undefined, region: "mx" });
});

Given("un selector de mes en inglés con valor {string}", function (this: PickerWorld, modelValue: string) {
  build(this, NebulaMonthPicker, { modelValue, region: "us" }, "en");
});

When("se abre el selector de mes", async function (this: PickerWorld) {
  await this.control!.find("button.mp-field").trigger("click");
  await settle(this);
});

When("se elige el mes {int} en el selector de mes", async function (this: PickerWorld, month: number) {
  await click(this, `[data-month="${month}"]`);
});

Then("el selector de mes no emitió nada", function (this: PickerWorld) {
  assert.equal(emitted(this, NebulaMonthPicker), undefined);
});

Then("el selector de mes emitió {string}", function (this: PickerWorld, value: string) {
  const values = emitted(this, NebulaMonthPicker)!;
  assert.equal(values[values.length - 1], value);
});

Then("el selector de mes muestra {string}", function (this: PickerWorld, text: string) {
  assert.equal(this.control!.find(".mp-value").text().toLowerCase(), text);
});
