import assert from "node:assert/strict";
import { After, Given, Then, When } from "@cucumber/cucumber";
import { mount, type VueWrapper } from "@vue/test-utils";
import NebulaOtpInput from "../../packages/ui/src/components/NebulaOtpInput.vue";
import NebulaRating from "../../packages/ui/src/components/NebulaRating.vue";

interface RatingWorld {
  rating?: VueWrapper;
  otp?: VueWrapper;
}

const settle = async (wrapper: VueWrapper) => {
  for (let index = 0; index < 3; index += 1) await wrapper.vm.$nextTick();
};

After({ tags: "@valoracion" }, function (this: RatingWorld) {
  this.rating?.unmount();
  this.otp?.unmount();
  document.body.innerHTML = "";
});

function buildRating(world: RatingWorld, props: Record<string, unknown>) {
  world.rating?.unmount();
  world.rating = mount(NebulaRating, {
    props: { label: "Calificación", "onUpdate:modelValue": (value: unknown) => void world.rating!.setProps({ modelValue: value as number }), ...props },
    attachTo: document.body,
  });
}

function buildOtp(world: RatingWorld, modelValue: string) {
  world.otp?.unmount();
  world.otp = mount(NebulaOtpInput, {
    props: { label: "Código", modelValue, "onUpdate:modelValue": (value: unknown) => void world.otp!.setProps({ modelValue: value as string }) },
    attachTo: document.body,
  });
}

const stars = (world: RatingWorld) => world.rating!.findAll("[role=radio]");
const cells = (world: RatingWorld) => world.otp!.findAll("input");

Given("una valoración de {int} estrellas con el valor {int}", function (this: RatingWorld, max: number, modelValue: number) {
  buildRating(this, { max, modelValue });
});

Given("una valoración por niveles {string} con el valor {int}", function (this: RatingWorld, labels: string, modelValue: number) {
  const levelLabels = labels.split(",");
  buildRating(this, { mode: "levels", max: levelLabels.length, levelLabels, modelValue });
});

When("se pulsa la estrella {int}", async function (this: RatingWorld, position: number) {
  await stars(this)[position - 1].trigger("click");
});

When("se pulsa la tecla {string} sobre la estrella {int}", async function (this: RatingWorld, key: string, position: number) {
  await stars(this)[position - 1].trigger("keydown", { key });
  await settle(this.rating!);
});

Then("la valoración marca {int}", function (this: RatingWorld, value: number) {
  assert.equal(stars(this)[value - 1].attributes("aria-checked"), "true");
  assert.equal(stars(this).filter((star) => star.attributes("aria-checked") === "true").length, 1);
});

Then("la valoración emitió {int}", function (this: RatingWorld, value: number) {
  assert.deepEqual(this.rating!.emitted("update:modelValue")!.map((args) => args[0]), [value]);
});

Then("la valoración emitió {int} y luego {int}", function (this: RatingWorld, first: number, second: number) {
  assert.deepEqual(this.rating!.emitted("update:modelValue")!.map((args) => args[0]), [first, second]);
});

Then("la valoración muestra {string}", function (this: RatingWorld, text: string) {
  assert.equal(this.rating!.find(".rt-value").text(), text);
});

Given("un código de verificación de {int} casillas", function (this: RatingWorld, length: number) {
  buildOtp(this, "");
  assert.equal(cells(this).length, length);
});

Given("un código de verificación de {int} casillas con {string}", function (this: RatingWorld, length: number, value: string) {
  buildOtp(this, value);
  assert.equal(cells(this).length, length);
});

When("se pega {string} en la casilla {int}", async function (this: RatingWorld, text: string, position: number) {
  const event = new Event("paste", { bubbles: true, cancelable: true });
  Object.defineProperty(event, "clipboardData", { value: { getData: () => text } });
  cells(this)[position - 1].element.dispatchEvent(event);
  await settle(this.otp!);
});

When("se pulsa Backspace en la casilla {int}", async function (this: RatingWorld, position: number) {
  await cells(this)[position - 1].trigger("keydown", { key: "Backspace" });
  await settle(this.otp!);
});

When("se escribe {string} en la casilla {int}", async function (this: RatingWorld, text: string, position: number) {
  await cells(this)[position - 1].setValue(text);
  await settle(this.otp!);
});

Then("el código emitió {string}", function (this: RatingWorld, value: string) {
  assert.deepEqual(this.otp!.emitted("update:modelValue")!.map((args) => args[0]), [value]);
});

Then("el código no emitió complete", function (this: RatingWorld) {
  assert.equal(this.otp!.emitted("complete"), undefined);
});

Then("el código no cambió", function (this: RatingWorld) {
  assert.equal(this.otp!.emitted("update:modelValue"), undefined);
});

Then("el código emitió complete {int} vez con {string}", function (this: RatingWorld, times: number, value: string) {
  assert.deepEqual(this.otp!.emitted("complete")!.map((args) => args[0]), Array.from({ length: times }, () => value));
});
