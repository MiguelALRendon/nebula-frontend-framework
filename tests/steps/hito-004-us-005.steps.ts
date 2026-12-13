import assert from "node:assert/strict";
import { mock } from "node:test";
import { After, Before, Given, Then, When } from "@cucumber/cucumber";
import { mount, type VueWrapper } from "@vue/test-utils";
import { h, ref } from "vue";
import NebulaProvider from "../../packages/ui/src/components/NebulaProvider.vue";
import NebulaSearchInput from "../../packages/ui/src/components/NebulaSearchInput.vue";
import NebulaTextarea from "../../packages/ui/src/components/NebulaTextarea.vue";
import { setLocale } from "../../packages/ui/src/utils/i18n";

interface SearchWorld {
  control?: VueWrapper;
  other?: HTMLInputElement;
  cancelled?: boolean;
}

Before({ tags: "@busqueda" }, function () {
  mock.timers.enable({ apis: ["setTimeout"] });
});

After({ tags: "@busqueda" }, function (this: SearchWorld) {
  mock.timers.reset();
  this.control?.unmount();
  this.other?.remove();
  setLocale("es");
});

const input = (world: SearchWorld) => world.control!.find("input");
const area = (world: SearchWorld) => world.control!.find("textarea");
const searched = (world: SearchWorld) => (world.control!.emitted("search") ?? world.control!.findComponent(NebulaSearchInput as never).emitted("search"))?.map((args) => (args as unknown[])[0]);

function build(world: SearchWorld, component: typeof NebulaSearchInput | typeof NebulaTextarea, props: Record<string, unknown>, locale?: "en") {
  world.control?.unmount();
  const model = ref("");
  const all = () => ({ label: "Campo", ...props, modelValue: model.value, "onUpdate:modelValue": (value: string) => (model.value = value) });
  world.control = (locale
    ? mount(NebulaProvider, { props: { locale }, slots: { default: () => h(component as never, all()) }, attachTo: document.body })
    : mount({ render: () => h(component as never, all()) }, { attachTo: document.body })) as unknown as VueWrapper;
}

Given("una búsqueda con retardo de {int} milisegundos", function (this: SearchWorld, debounce: number) {
  build(this, NebulaSearchInput, { debounce });
});

Given("otro campo de texto enfocado", function (this: SearchWorld) {
  this.other = document.createElement("input");
  document.body.append(this.other);
  this.other.focus();
});

When("se escribe {string}, {string} y {string} en la búsqueda sin pausa", async function (this: SearchWorld, a: string, b: string, c: string) {
  for (const text of [a, b, c]) await input(this).setValue(text);
});

When("se escribe {string} en la búsqueda sin pausa", async function (this: SearchWorld, text: string) {
  await input(this).setValue(text);
});

When("se pulsa limpiar en la búsqueda", async function (this: SearchWorld) {
  await this.control!.find(".si-clear").trigger("click");
});

When("se pulsa Enter en la búsqueda", async function (this: SearchWorld) {
  await input(this).trigger("keydown", { key: "Enter" });
});

When("se espera {int} milisegundos", function (ms: number) {
  mock.timers.tick(ms);
});

When("se pulsa la barra en el otro campo", function (this: SearchWorld) {
  this.other!.dispatchEvent(new KeyboardEvent("keydown", { key: "/", bubbles: true, cancelable: true }));
});

When("se desmonta la búsqueda", function (this: SearchWorld) {
  this.control!.unmount();
});

When("se pulsa la barra fuera de un campo", function (this: SearchWorld) {
  const event = new KeyboardEvent("keydown", { key: "/", bubbles: true, cancelable: true });
  document.body.dispatchEvent(event);
  this.cancelled = event.defaultPrevented;
});

Then("la búsqueda emitió una sola vez {string}", function (this: SearchWorld, value: string) {
  assert.deepEqual(searched(this), [value]);
});

Then("el foco sigue en el otro campo", function (this: SearchWorld) {
  assert.equal(document.activeElement, this.other);
});

Then("la pulsación no se cancela", function (this: SearchWorld) {
  assert.equal(this.cancelled, false);
});

Given("un área de texto con límite de {int} caracteres", function (this: SearchWorld, maxlength: number) {
  build(this, NebulaTextarea, { maxlength });
});

Given("un área de texto en inglés con límite de {int} caracteres", function (this: SearchWorld, maxlength: number) {
  build(this, NebulaTextarea, { maxlength }, "en");
});

When("se pegan {int} caracteres en el área de texto", async function (this: SearchWorld, count: number) {
  await area(this).setValue("x".repeat(count));
});

When("se pega {string} en el área de texto", async function (this: SearchWorld, text: string) {
  await area(this).setValue(text);
});

Then("el área de texto contiene {int} caracteres y su contador dice {string}", function (this: SearchWorld, count: number, text: string) {
  assert.equal((area(this).element as HTMLTextAreaElement).value.length, count);
  assert.equal(this.control!.find(".ta-count").text(), text);
});

Then("el área de texto contiene {string}", function (this: SearchWorld, text: string) {
  assert.equal((area(this).element as HTMLTextAreaElement).value, text);
});

Then("el aviso del área de texto dice {string}", function (this: SearchWorld, text: string) {
  assert.equal(this.control!.find(".ta-limit").text(), text);
});
