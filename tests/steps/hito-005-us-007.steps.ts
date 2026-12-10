import assert from "node:assert/strict";
import { After, Given, Then, When } from "@cucumber/cucumber";
import { mount, type VueWrapper } from "@vue/test-utils";
import NebulaCombobox from "../../packages/ui/src/components/NebulaCombobox.vue";
import { setLocale } from "../../packages/ui/src/utils/i18n";

interface ComboWorld {
  combo?: VueWrapper;
  network?: { fetched: number; stored: number; restore: () => void };
}

const csv = (text: string) => text.split(",").filter(Boolean);
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const settle = async (world: ComboWorld) => {
  for (let index = 0; index < 4; index += 1) await world.combo!.vm.$nextTick();
  await wait(0);
};
const options = (labels: string) => csv(labels).map((label) => ({ value: label.toLowerCase(), label }));
const pop = () => document.body.querySelector(".cb-pop") as HTMLElement | null;
const rows = () => [...document.body.querySelectorAll("[role=option]")].map((row) => (row.textContent ?? "").trim());
const emitted = (world: ComboWorld, name: string) => world.combo!.emitted(name)?.map((args) => args[0]);

After({ tags: "@combobox" }, function (this: ComboWorld) {
  this.combo?.unmount();
  this.network?.restore();
  document.body.innerHTML = "";
  setLocale("es");
});

function build(world: ComboWorld, labels: string, extra: Record<string, unknown> = {}) {
  world.combo?.unmount();
  world.combo = mount(NebulaCombobox, {
    props: {
      label: "Ciudad",
      modelValue: null,
      options: options(labels),
      debounceMs: 10,
      "onUpdate:modelValue": (value: unknown) => void world.combo!.setProps({ modelValue: value as string | null }),
      ...extra,
    },
    attachTo: document.body,
  });
}

Given("un combobox con las opciones {string}", function (this: ComboWorld, labels: string) {
  build(this, labels);
});

Given("un combobox con las opciones {string} sin {string}", function (this: ComboWorld, labels: string, flag: string) {
  build(this, labels, { [flag]: false });
});

Given("se vigilan la red y el almacenamiento", function (this: ComboWorld) {
  const counters = { fetched: 0, stored: 0 };
  const originalFetch = globalThis.fetch;
  const originalSet = Storage.prototype.setItem;
  globalThis.fetch = (() => {
    counters.fetched += 1;
    return Promise.reject(new Error("sin red"));
  }) as typeof fetch;
  Storage.prototype.setItem = function () {
    counters.stored += 1;
  };
  this.network = {
    get fetched() {
      return counters.fetched;
    },
    get stored() {
      return counters.stored;
    },
    restore: () => {
      globalThis.fetch = originalFetch;
      Storage.prototype.setItem = originalSet;
    },
  };
});

When("se abre el combobox", async function (this: ComboWorld) {
  await this.combo!.find("input").trigger("click");
  await settle(this);
});

When("se escribe {string} en el combobox", async function (this: ComboWorld, text: string) {
  await this.combo!.find("input").setValue(text);
  await settle(this);
});

When("se espera la pausa de búsqueda", async function (this: ComboWorld) {
  await wait(60);
  await settle(this);
});

When("la aplicación entrega las opciones {string}", async function (this: ComboWorld, labels: string) {
  await this.combo!.setProps({ options: options(labels) });
  await settle(this);
});

When("la aplicación informa el error {string}", async function (this: ComboWorld, message: string) {
  await this.combo!.setProps({ error: message });
  await settle(this);
});

When("la aplicación marca el combobox como cargando", async function (this: ComboWorld) {
  await this.combo!.setProps({ loading: true });
  await settle(this);
});

When("se baja hasta la fila crear del combobox", async function (this: ComboWorld) {
  const input = this.combo!.find("input");
  await input.trigger("keydown", { key: "ArrowDown" });
  await input.trigger("keydown", { key: "End" });
  await settle(this);
});

When("se baja hasta la opción {int} del combobox", async function (this: ComboWorld, position: number) {
  const input = this.combo!.find("input");
  for (let step = 0; step < position; step += 1) await input.trigger("keydown", { key: "ArrowDown" });
  await settle(this);
});

When("se pulsa Enter en el combobox", async function (this: ComboWorld) {
  await this.combo!.find("input").trigger("keydown", { key: "Enter" });
  await settle(this);
});

Then("el combobox no ofrece crear", function () {
  assert.equal(document.body.querySelector(".cb-create"), null);
});

Then("el combobox ofrece crear {string}", function (text: string) {
  assert.ok(document.body.querySelector(".cb-create")?.textContent?.includes(`Crear «${text}»`));
});

Then("la lista del combobox muestra {string}", function (label: string) {
  assert.ok(rows().includes(label), `filas: ${rows().join("|")}`);
});

Then("la lista del combobox no muestra {string}", function (label: string) {
  assert.ok(!rows().includes(label), `filas: ${rows().join("|")}`);
});

Then("el campo del combobox conserva {string}", function (this: ComboWorld, text: string) {
  assert.equal((this.combo!.find("input").element as HTMLInputElement).value, text);
});

Then("el combobox muestra la alerta {string} con icono", function (text: string) {
  const alert = pop()!.querySelector("[role=alert]")!;
  assert.ok(alert.textContent!.includes(text));
  assert.ok(alert.querySelector(".n-icon"));
});

Then("el combobox muestra {string}", function (text: string) {
  assert.ok(pop()!.textContent!.includes(text));
});

Then("el combobox no muestra {string}", function (text: string) {
  assert.ok(!pop()!.textContent!.includes(text));
});

Then("el combobox emitió create {string} {int} vez", function (this: ComboWorld, text: string, times: number) {
  assert.deepEqual(emitted(this, "create"), Array.from({ length: times }, () => text));
});

Then("el combobox no cambió su valor", function (this: ComboWorld) {
  assert.equal(emitted(this, "update:modelValue"), undefined);
});

Then("el combobox emitió search {string}", function (this: ComboWorld, text: string) {
  assert.deepEqual(emitted(this, "search"), [text]);
});

Then("el combobox no emitió search", function (this: ComboWorld) {
  assert.equal(emitted(this, "search"), undefined);
});

Then("el combobox emitió el valor {string}", function (this: ComboWorld, value: string) {
  assert.deepEqual(emitted(this, "update:modelValue"), [value]);
});

Then("no hubo llamadas a la red ni al almacenamiento", function (this: ComboWorld) {
  assert.equal(this.network!.fetched, 0);
  assert.equal(this.network!.stored, 0);
});
