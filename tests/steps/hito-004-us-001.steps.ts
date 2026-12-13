import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { After, Given, Then, When } from "@cucumber/cucumber";
import { mount, type VueWrapper } from "@vue/test-utils";
import NebulaCheckboxGroup from "../../packages/ui/src/components/NebulaCheckboxGroup.vue";
import NebulaProvider from "../../packages/ui/src/components/NebulaProvider.vue";
import NebulaRadioGroup from "../../packages/ui/src/components/NebulaRadioGroup.vue";
import { setLocale } from "../../packages/ui/src/utils/i18n";
import { checkVueStyles } from "../../packages/ui/src/utils/quality/vueStyles";
import { h } from "vue";
import { registroProblems } from "../support/registro";

interface SelectionWorld {
  wrapper?: VueWrapper;
  styleFindings?: number;
  styleFindingsByFile?: number[];
  registers?: string[];
  registro?: string;
  names?: string[];
}

const componentsDir = resolve(__dirname, "../../packages/ui/src/components");
const csv = (text: string) => text.split(",").filter(Boolean);

After({ tags: "@seleccion" }, function (this: SelectionWorld) {
  this.wrapper?.unmount();
  setLocale("es");
});

function radioGroup(world: SelectionWorld, values: string[], disabled: string) {
  world.wrapper?.unmount();
  world.wrapper = mount(NebulaRadioGroup, {
    props: {
      legend: "Plan",
      modelValue: undefined,
      options: values.map((value) => ({ value, label: value, disabled: value === disabled })),
      "onUpdate:modelValue": (value: unknown) => {
        void world.wrapper!.setProps({ modelValue: value as string });
      },
    },
    attachTo: document.body,
  });
}

const radioByValue = (world: SelectionWorld, value: string) => {
  const labels = world.wrapper!.findAll(".nr-label").map((label) => label.text());
  return world.wrapper!.findAll("[role=radio]")[labels.indexOf(value)];
};

Given("un grupo de radios con las opciones {string} donde {string} está deshabilitada", function (this: SelectionWorld, values: string, disabled: string) {
  radioGroup(this, csv(values), disabled);
});

Given("la opción {string} elegida en el grupo de radios", async function (this: SelectionWorld, value: string) {
  await this.wrapper!.setProps({ modelValue: value });
});

When("se pulsa la opción {string} del grupo de radios", async function (this: SelectionWorld, value: string) {
  await radioByValue(this, value).trigger("click");
});

When("se pulsa la flecha abajo sobre la opción {string} del grupo de radios", async function (this: SelectionWorld, value: string) {
  await radioByValue(this, value).trigger("keydown", { key: "ArrowDown" });
});

Then("el grupo de radios no emite ninguna elección", function (this: SelectionWorld) {
  assert.equal(this.wrapper!.emitted("update:modelValue"), undefined);
});

Then("la opción elegida del grupo de radios es {string}", function (this: SelectionWorld, value: string) {
  const checked = this.wrapper!.findAll("[role=radio][aria-checked=true]");
  assert.equal(checked.length, 1);
  assert.equal(checked[0].element.closest("label")!.querySelector(".nr-label")!.textContent, value);
});

Then("hay {int} opciones hundidas en el grupo de radios", function (this: SelectionWorld, count: number) {
  assert.equal(this.wrapper!.findAll(".nr.is-selected").length, count);
});

function checkboxGroup(world: SelectionWorld, values: string[], disabled: string[]) {
  world.wrapper?.unmount();
  const props = {
    legend: "Permisos",
    options: values.map((value) => ({ value, label: value, disabled: disabled.includes(value) })),
    modelValue: [] as string[],
    "onUpdate:modelValue": (value: unknown) => {
      void world.wrapper!.setProps({ modelValue: value as string[] });
    },
  };
  world.wrapper = mount(NebulaCheckboxGroup, { props });
}

Given("un grupo de casillas con las opciones {string} ambas deshabilitadas", function (this: SelectionWorld, values: string) {
  const list = csv(values);
  checkboxGroup(this, list, list);
});

Given("un grupo de casillas con las opciones {string} donde {string} está deshabilitada", function (this: SelectionWorld, values: string, disabled: string) {
  checkboxGroup(this, csv(values), [disabled]);
});

Given("un grupo de casillas en inglés con las opciones {string} y la marcada {string}", function (this: SelectionWorld, values: string, selected: string) {
  this.wrapper?.unmount();
  const props = { legend: "L", options: csv(values).map((value) => ({ value, label: value })), modelValue: csv(selected) };
  this.wrapper = mount(NebulaProvider, { props: { locale: "en" }, slots: { default: () => h(NebulaCheckboxGroup, props) } }) as unknown as VueWrapper;
});

Given("las opciones marcadas {string}", async function (this: SelectionWorld, selected: string) {
  await this.wrapper!.setProps({ modelValue: csv(selected) });
});

When("se pulsa la casilla general", async function (this: SelectionWorld) {
  await this.wrapper!.find("[role=checkbox]").trigger("click");
});

When("se marca la opción {string} del grupo de casillas", async function (this: SelectionWorld, value: string) {
  const labels = this.wrapper!.findAll(".cg-row:not(.cg-all) .cg-text").map((label) => label.text());
  const index = labels.indexOf(value);
  assert.ok(index >= 0, `no existe la opción ${value} en ${labels.join(",")}`);
  await this.wrapper!.findAll("[role=checkbox]")[index + 1].trigger("click");
});

Then("el grupo de casillas no emite ningún cambio", function (this: SelectionWorld) {
  assert.equal(this.wrapper!.emitted("update:modelValue"), undefined);
});

Then("el grupo de casillas emite {string}", function (this: SelectionWorld, expected: string) {
  const emitted = this.wrapper!.emitted("update:modelValue");
  assert.ok(emitted, "no se emitió ningún cambio");
  assert.deepEqual(emitted[emitted.length - 1][0], csv(expected));
});

Then("la casilla general del grupo está indeterminada", function (this: SelectionWorld) {
  assert.equal(this.wrapper!.find("[role=checkbox]").attributes("aria-checked"), "mixed");
});

Then("el grupo de casillas muestra {string} y {string}", function (this: SelectionWorld, first: string, second: string) {
  assert.ok(this.wrapper!.text().includes(first));
  assert.ok(this.wrapper!.text().includes(second));
});

Then("el contador del grupo de casillas dice {string}", function (this: SelectionWorld, text: string) {
  assert.equal(this.wrapper!.find(".cg-count").text(), text);
});

Given("el estilo del componente {string} con la declaración añadida {string}", function (this: SelectionWorld, name: string, declaration: string) {
  const source = `${readFileSync(resolve(componentsDir, `${name}.vue`), "utf8")}\n<style scoped>\n.sabotaje { ${declaration}; }\n</style>\n`;
  this.styleFindings = checkVueStyles(source).length;
});

Given("los componentes {string}", function (this: SelectionWorld, names: string) {
  this.styleFindingsByFile = csv(names).map((name) => checkVueStyles(readFileSync(resolve(componentsDir, `${name}.vue`), "utf8")).length);
});

Then("la revisión de estilos reporta {int} hallazgo", function (this: SelectionWorld, count: number) {
  assert.equal(this.styleFindings, count);
});

Then("la revisión de estilos no reporta hallazgos en ninguno", function (this: SelectionWorld) {
  assert.ok(this.styleFindingsByFile!.length > 0);
  assert.deepEqual(this.styleFindingsByFile, this.styleFindingsByFile!.map(() => 0));
});

Given("un registro de validación con el criterio {string} sin resultado", function (this: SelectionWorld, id: string) {
  const rows = Array.from({ length: 25 }, (_, index) => `CL-${String(index + 1).padStart(2, "0")}`)
    .map((row) => (row === id ? `| ${row} | | | |` : `| ${row} | cumple | | evidencia |`))
    .join("\n");
  this.registro = rows;
});

Then("el registro tiene el problema {string}", function (this: SelectionWorld, id: string) {
  const problems = registroProblems(this.registro!);
  assert.equal(problems.length, 1);
  assert.ok(problems[0].startsWith(id));
});

Given("los registros de validación de {string}", function (this: SelectionWorld, names: string) {
  this.names = csv(names);
  this.registers = this.names.map((name) => readFileSync(resolve(__dirname, `../../docs/catalog/registro-validacion/${name}.md`), "utf8"));
});

Then("ningún registro tiene criterios sin resolver", function (this: SelectionWorld) {
  assert.ok(this.registers!.length > 0);
  this.registers!.forEach((registro, index) => assert.deepEqual(registroProblems(registro), [], this.names![index]));
});
