import assert from "node:assert/strict";
import { After, Given, Then, When } from "@cucumber/cucumber";
import { mount, type VueWrapper } from "@vue/test-utils";
import { h } from "vue";
import NebulaMaskedInput from "../../packages/ui/src/components/NebulaMaskedInput.vue";
import NebulaPasswordInput from "../../packages/ui/src/components/NebulaPasswordInput.vue";
import NebulaProvider from "../../packages/ui/src/components/NebulaProvider.vue";
import { setLocale } from "../../packages/ui/src/utils/i18n";
import { registerRegion } from "../../packages/ui/src/utils/region";

interface MaskWorld {
  control?: VueWrapper;
  component?: typeof NebulaMaskedInput | typeof NebulaPasswordInput;
}

After({ tags: "@mascaras" }, function (this: MaskWorld) {
  this.control?.unmount();
  setLocale("es");
});

function build(world: MaskWorld, component: NonNullable<MaskWorld["component"]>, props: Record<string, unknown>, locale?: "en") {
  world.control?.unmount();
  world.component = component;
  const all = {
    label: "Campo",
    "onUpdate:modelValue": (value: unknown) => void world.control!.setProps({ modelValue: value as string }),
    ...props,
  };
  world.control = (locale
    ? mount(NebulaProvider, { props: { locale }, slots: { default: () => h(component as never, all) }, attachTo: document.body })
    : mount(component as never, { props: all, attachTo: document.body })) as unknown as VueWrapper;
}

const input = (world: MaskWorld) => world.control!.find("input");
const validations = (world: MaskWorld) => (world.control!.emitted("validate") ?? world.control!.findComponent(NebulaMaskedInput as never).emitted("validate"))?.map((args) => (args as unknown[])[0]);

async function typeIn(world: MaskWorld, text: string) {
  const element = input(world).element as HTMLInputElement;
  element.value = text;
  element.setSelectionRange(text.length, text.length);
  element.dispatchEvent(new InputEvent("input", { inputType: "insertText", bubbles: true }));
  await world.control!.vm.$nextTick();
}

Given("un campo con máscara {string} en la región {string}", function (this: MaskWorld, mask: string, region: string) {
  build(this, NebulaMaskedInput, { mask, region, modelValue: "" });
});

Given("un campo con máscara en inglés {string} con el valor {string}", function (this: MaskWorld, mask: string, value: string) {
  build(this, NebulaMaskedInput, { mask, modelValue: value }, "en");
});

Given("una región de prueba {string} con teléfono {string}", function (id: string, phoneMask: string) {
  try {
    registerRegion({ id, locale: "fr-FR", currency: "EUR", firstDayOfWeek: 1, phoneMask });
  } catch {
    assert.ok(true);
  }
});

When("se escribe {string} en el campo con máscara", async function (this: MaskWorld, text: string) {
  await typeIn(this, text);
});

When("se escribe {string} en el campo con máscara y se sale", async function (this: MaskWorld, text: string) {
  await typeIn(this, text);
  await input(this).trigger("blur");
});

When("se sale del campo con máscara sin escribir", async function (this: MaskWorld) {
  await input(this).trigger("blur");
});

Then("el campo con máscara muestra {string}", function (this: MaskWorld, text: string) {
  assert.equal((input(this).element as HTMLInputElement).value, text);
});

Then("el campo con máscara avisa {string}", function (this: MaskWorld, text: string) {
  assert.equal(this.control!.find("[role=alert]").text(), text);
});

Then("el campo con máscara emite validación inválida por {string}", function (this: MaskWorld, reason: string) {
  assert.deepEqual(validations(this), [{ valid: false, reason }]);
});

Then("el campo con máscara emite validación válida", function (this: MaskWorld) {
  assert.deepEqual(validations(this), [{ valid: true, reason: null }]);
});

Given("una contraseña {string} con el indicador de fortaleza", function (this: MaskWorld, value: string) {
  build(this, NebulaPasswordInput, { modelValue: value });
});

When("se pulsa el ojo", async function (this: MaskWorld) {
  await this.control!.find(".pw-eye").trigger("click");
});

Then("la fortaleza mostrada es {string}", function (this: MaskWorld, text: string) {
  assert.equal(this.control!.find(".pw-text").text(), text);
});

Then("el campo de contraseña es de tipo {string}", function (this: MaskWorld, type: string) {
  assert.equal(input(this).attributes("type"), type);
});
