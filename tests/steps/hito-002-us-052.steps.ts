import assert from "node:assert/strict";
import { After, Before, Given, Then, When } from "@cucumber/cucumber";
import { mount, type VueWrapper } from "@vue/test-utils";
import { h, nextTick } from "vue";
import NDatePicker from "../../packages/ui/src/components/NDatePicker.vue";
import NebulaProvider from "../../packages/ui/src/components/NebulaProvider.vue";
import NObjectPicker from "../../packages/ui/src/components/NObjectPicker.vue";
import { createI18n, extendDictionary, setLocale, useI18n, type NebulaI18n, type NebulaLocale } from "../../packages/ui/src/utils/i18n";

interface TextWorld {
  text: string;
  texts: string[];
  instances: NebulaI18n[];
  wrapper?: VueWrapper;
}

const stubs = { teleport: true };

Before({ tags: "@textos" }, function () {
  setLocale("es");
});

After({ tags: "@textos" }, function (this: TextWorld) {
  this.wrapper?.unmount();
  setLocale("es");
});

Given("el idioma global {string}", function (locale: string) {
  setLocale(locale as NebulaLocale);
});

Given("el diccionario {string} ampliado con {string} igual a {string}", function (locale: string, key: string, value: string) {
  assert.equal(useI18n().t(key), key);
  extendDictionary(locale as NebulaLocale, { [key]: value });
});

Given("una instancia con {string} igual a {string} y otra sin él", function (this: TextWorld, key: string, value: string) {
  this.instances = [createI18n({ dictionaries: { es: { [key]: value } } }), createI18n()];
});

Given("un selector de fecha abierto", async function (this: TextWorld) {
  this.wrapper = mount(NDatePicker, { props: { today: "2026-03-15" }, global: { stubs } });
  await this.wrapper.find("button.control").trigger("click");
  assert.equal(this.wrapper.find(".cal footer button").text(), "Hoy");
});

Given("un proveedor en {string} con los selectores de fecha y de objetos", async function (this: TextWorld, locale: string) {
  this.wrapper = mount(NebulaProvider, {
    props: { locale: locale as NebulaLocale },
    slots: { default: () => [h(NDatePicker), h(NObjectPicker, { title: "Elementos", items: [], modelValue: [] })] },
    global: { stubs },
  });
  await nextTick();
});

When("se traduce {string}", function (this: TextWorld, key: string) {
  this.text = useI18n().t(key);
});

When("se traduce {string} con la etiqueta {string}", function (this: TextWorld, key: string, label: string) {
  this.text = useI18n().t(key, { label });
});

When("cada instancia traduce {string}", function (this: TextWorld, key: string) {
  this.texts = this.instances.map((instance) => instance.t(key));
});

When("cambia el idioma global a {string}", async function (locale: string) {
  setLocale(locale as NebulaLocale);
  await nextTick();
});

Then("el texto obtenido es {string}", function (this: TextWorld, expected: string) {
  assert.equal(this.text, expected);
});

Then("los textos obtenidos son {string} y {string}", function (this: TextWorld, first: string, second: string) {
  assert.deepEqual(this.texts, [first, second]);
});

Then("el botón de la fecha actual dice {string}", function (this: TextWorld, expected: string) {
  assert.equal(this.wrapper!.find(".cal footer button").text(), expected);
});

Then("el selector de fecha dice {string}", function (this: TextWorld, expected: string) {
  assert.equal(this.wrapper!.find(".control .val").text(), expected);
});

Then("el selector de objetos dice {string}", function (this: TextWorld, expected: string) {
  assert.equal(this.wrapper!.find(".chips .ph").text(), expected);
});
