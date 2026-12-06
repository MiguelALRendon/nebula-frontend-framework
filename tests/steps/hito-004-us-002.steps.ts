import assert from "node:assert/strict";
import { After, Given, Then, When } from "@cucumber/cucumber";
import { mount, type VueWrapper } from "@vue/test-utils";
import { h } from "vue";
import NebulaProvider from "../../packages/ui/src/components/NebulaProvider.vue";
import NebulaRangeSlider from "../../packages/ui/src/components/NebulaRangeSlider.vue";
import NebulaSlider from "../../packages/ui/src/components/NebulaSlider.vue";
import { registerRegion } from "../../packages/ui/src/utils/region";
import { setLocale } from "../../packages/ui/src/utils/i18n";

interface SliderWorld {
  control?: VueWrapper;
  asProvider?: boolean;
}

const rect = (width: number) => ({ left: 0, width, top: 0, right: width, bottom: 20, height: 20, x: 0, y: 0, toJSON: () => ({}) });
const laneOf = (world: SliderWorld) => world.control!.find(".sl-lane").element as HTMLElement;
const sliderThumbs = (world: SliderWorld) => world.control!.findAll("[role=slider]");

After({ tags: "@deslizadores" }, function (this: SliderWorld) {
  this.control?.unmount();
  setLocale("es");
});

function slider(world: SliderWorld, props: Record<string, unknown>, width = 200) {
  world.control?.unmount();
  world.control = mount(NebulaSlider, {
    props: {
      label: "Descuento",
      "onUpdate:modelValue": (value: unknown) => void world.control!.setProps({ modelValue: value as number }),
      ...props,
    },
    attachTo: document.body,
  });
  laneOf(world).getBoundingClientRect = () => rect(width) as DOMRect;
}

function range(world: SliderWorld, props: Record<string, unknown>, locale?: "en") {
  world.control?.unmount();
  const rangeProps = {
    label: "Precio",
    "onUpdate:modelValue": (value: unknown) => void world.control!.setProps({ modelValue: value as [number, number] }),
    ...props,
  };
  world.control = (locale
    ? mount(NebulaProvider, { props: { locale }, slots: { default: () => h(NebulaRangeSlider, rangeProps) }, attachTo: document.body })
    : mount(NebulaRangeSlider, { props: rangeProps, attachTo: document.body })) as unknown as VueWrapper;
  laneOf(world).getBoundingClientRect = () => rect(200) as DOMRect;
}

Given("un deslizador de 0 a 10 con paso {float} en {float} deshabilitado", function (this: SliderWorld, step: number, value: number) {
  slider(this, { min: 0, max: 10, step, modelValue: value, disabled: true });
});

Given("un deslizador de 0 a 10 con paso {float} en {float}", function (this: SliderWorld, step: number, value: number) {
  slider(this, { min: 0, max: 10, step, modelValue: value, marks: true });
});

Given("un deslizador de 0 a 100 con paso {int} en {int} y un riel de ancho {int}", function (this: SliderWorld, step: number, value: number, width: number) {
  slider(this, { min: 0, max: 100, step, modelValue: value }, width);
});

Given("un deslizador de 0 a 2000 con paso {float} en {float} en la región {string}", function (this: SliderWorld, step: number, value: number, region: string) {
  slider(this, { min: 0, max: 2000, step, modelValue: value, region, showValue: true });
});

Given("una región de prueba {string} con separadores alemanes", function (_name: string) {
  try {
    registerRegion({ id: _name, locale: "de-DE", currency: "EUR", firstDayOfWeek: 1 });
  } catch {
    assert.ok(true);
  }
});

When("se pulsa la tecla {string} en el deslizador", async function (this: SliderWorld, key: string) {
  await sliderThumbs(this)[0].trigger("keydown", { key });
});

When("se pulsa el riel del deslizador en la posición {int}", async function (this: SliderWorld, x: number) {
  await this.control!.find(".sl-track").trigger("pointerdown", { clientX: x });
  window.dispatchEvent(new MouseEvent("pointerup"));
});

When("se pulsa la marca {int} del deslizador", async function (this: SliderWorld, value: number) {
  const marks = this.control!.findAll(".sl-mark");
  await marks[value / 2].trigger("click");
});

Then("el deslizador no emite ningún valor", function (this: SliderWorld) {
  assert.equal(this.control!.emitted("update:modelValue"), undefined);
});

Then("el deslizador emite {float}", function (this: SliderWorld, value: number) {
  const values = this.control!.emitted("update:modelValue")!.map((args) => args[0]);
  assert.equal(values[values.length - 1], value);
});

Then("el valor mostrado del deslizador es {string}", function (this: SliderWorld, text: string) {
  assert.equal(this.control!.find("output").text(), text);
});

Given("un rango de 0 a 100 de {int} a {int} con separación {int}", function (this: SliderWorld, low: number, high: number, minGap: number) {
  range(this, { min: 0, max: 100, modelValue: [low, high], minGap });
});

Given("un rango en inglés de 0 a 100 de {int} a {int} con la etiqueta {string}", function (this: SliderWorld, low: number, high: number, label: string) {
  range(this, { min: 0, max: 100, modelValue: [low, high], label }, "en");
});

When("se arrastra la perilla mínima hasta la posición {int}", async function (this: SliderWorld, x: number) {
  await sliderThumbs(this)[0].trigger("pointerdown", { clientX: 40 });
  window.dispatchEvent(new MouseEvent("pointermove", { clientX: x, buttons: 1 }));
  window.dispatchEvent(new MouseEvent("pointerup"));
  await this.control!.vm.$nextTick();
});

When("se arrastra la perilla máxima hasta la posición {int}", async function (this: SliderWorld, x: number) {
  await sliderThumbs(this)[1].trigger("pointerdown", { clientX: 160 });
  window.dispatchEvent(new MouseEvent("pointermove", { clientX: x, buttons: 1 }));
  window.dispatchEvent(new MouseEvent("pointerup"));
  await this.control!.vm.$nextTick();
});

Then("el rango emite {int} y {int}", function (this: SliderWorld, low: number, high: number) {
  const values = this.control!.emitted("update:modelValue")!.map((args) => args[0]);
  assert.deepEqual(values[values.length - 1], [low, high]);
});

Then("las perillas del rango muestran {int} y {int}", function (this: SliderWorld, low: number, high: number) {
  assert.deepEqual(sliderThumbs(this).map((thumb) => thumb.attributes("aria-valuenow")), [String(low), String(high)]);
});

Then("las perillas se anuncian {string} y {string}", function (this: SliderWorld, low: string, high: string) {
  assert.deepEqual(sliderThumbs(this).map((thumb) => thumb.attributes("aria-label")), [low, high]);
});
