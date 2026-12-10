import assert from "node:assert/strict";
import { After, Before, Then, When } from "@cucumber/cucumber";
import * as lucide from "@lucide/vue";
import { mount, type VueWrapper } from "@vue/test-utils";
import { defineComponent, h, type Component } from "vue";
import NIcon from "../../packages/ui/src/components/NIcon.vue";
import { icons, registerIcons } from "../../packages/ui/src/icons";
import { BUILT_IN_ICONS } from "../../packages/ui/tests/support/icon-registry";

interface IconWorld {
  original: [string, Component][];
  prototype: object | null;
  wrappers: VueWrapper[];
  painted?: VueWrapper;
  all: [string, VueWrapper][];
}

const glyphs = lucide as unknown as Record<string, Component>;

const probe = (name: string) => defineComponent({
  name,
  props: { size: Number, strokeWidth: Number },
  setup: (props) => () => h("i", { "data-probe": name, "data-size": props.size, "data-stroke": props.strokeWidth }),
});

function draw(world: IconWorld, name: string) {
  const wrapper = mount(NIcon, { props: { name } });
  world.wrappers.push(wrapper);
  return wrapper;
}

Before({ tags: "@iconos" }, function (this: IconWorld) {
  this.original = Object.entries(icons);
  this.prototype = Object.getPrototypeOf(icons);
  this.wrappers = [];
});

After({ tags: "@iconos" }, function (this: IconWorld) {
  this.wrappers.forEach((wrapper) => wrapper.unmount());
  Object.setPrototypeOf(icons, this.prototype);
  Object.keys(icons).forEach((name) => delete icons[name]);
  registerIcons(Object.fromEntries(this.original));
});

When("se pinta el icono {string}", function (this: IconWorld, name: string) {
  this.painted = draw(this, name);
});

When("la aplicación registra el icono animado {string} como {string}", function (component: string, name: string) {
  registerIcons(Object.fromEntries([[name, probe(component)]]));
});

When("se pintan todos los iconos del registro de la librería", function (this: IconWorld) {
  this.all = BUILT_IN_ICONS.map(([name]) => [name, draw(this, name)]);
});

Then("no se pinta ningún icono", function (this: IconWorld) {
  assert.equal(this.painted!.html(), "");
});

Then("el prototipo del registro no cambia", function (this: IconWorld) {
  assert.equal(Object.getPrototypeOf(icons), this.prototype);
  assert.ok(Object.hasOwn(icons, "__proto__"));
});

Then("se pinta el icono animado {string}", function (this: IconWorld, component: string) {
  assert.equal(this.painted!.find("[data-probe]").attributes("data-probe"), component);
  assert.equal(this.painted!.find("svg").exists(), false);
});

Then("el icono animado recibe el tamaño {string} y el trazo {string}", function (this: IconWorld, size: string, stroke: string) {
  const attributes = this.painted!.find("[data-probe]").attributes();
  assert.deepEqual([attributes["data-size"], attributes["data-stroke"]], [size, stroke]);
});

Then("cada uno es un svg de Lucide con su dibujo", function (this: IconWorld) {
  assert.equal(this.all.length, 105);
  assert.deepEqual(Object.keys(icons).sort(), BUILT_IN_ICONS.map(([name]) => name).sort());
  this.all.forEach(([name, wrapper], index) => {
    const reference = mount(glyphs[BUILT_IN_ICONS[index][1]]);
    const painted = wrapper.element;
    assert.equal(painted.nodeName.toLowerCase(), "svg", name);
    assert.ok(painted.classList.contains("lucide"), name);
    assert.ok(painted.childElementCount > 0, name);
    assert.equal(painted.innerHTML, reference.element.innerHTML, name);
    reference.unmount();
  });
});

Then("el icono {string} sigue siendo el {string} de Lucide", function (this: IconWorld, name: string, glyph: string) {
  assert.equal(icons[name], glyphs[glyph]);
  const reference = mount(glyphs[glyph]);
  assert.equal(draw(this, name).element.innerHTML, reference.element.innerHTML);
  reference.unmount();
});
