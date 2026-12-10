import assert from "node:assert/strict";
import { After, Given, Then, When } from "@cucumber/cucumber";
import { mount, type VueWrapper } from "@vue/test-utils";
import NebulaFileUpload from "../../packages/ui/src/components/NebulaFileUpload.vue";

interface UploadWorld {
  upload?: VueWrapper;
  watch?: { calls: number; restore: () => void };
}

After({ tags: "@carga" }, function (this: UploadWorld) {
  this.upload?.unmount();
  this.watch?.restore();
  document.body.innerHTML = "";
});

function build(world: UploadWorld, props: Record<string, unknown>) {
  world.upload?.unmount();
  world.upload = mount(NebulaFileUpload, { props: { files: [], ...props }, attachTo: document.body });
}

const sized = (name: string, size: number) => {
  const file = new File([], name);
  Object.defineProperty(file, "size", { value: size });
  return file;
};

async function drop(world: UploadWorld, files: File[]) {
  const data = new DataTransfer();
  files.forEach((file) => data.items.add(file));
  await world.upload!.find(".fu-zone").trigger("drop", { dataTransfer: data });
}

Given("una zona de carga con tipos {string} y tamaño máximo {int}", function (this: UploadWorld, types: string, maxSize: number) {
  build(this, { accept: types.split(","), maxSize });
});

Given("una zona de carga sin límites", function (this: UploadWorld) {
  build(this, {});
});

Given("una zona de carga sin arrastre", function (this: UploadWorld) {
  build(this, { dragDrop: false });
});

Given("una zona de carga de un solo archivo", function (this: UploadWorld) {
  build(this, { multiple: false });
});

Given("se vigila la red de la zona de carga", function (this: UploadWorld) {
  const originalFetch = globalThis.fetch;
  const originalSet = Storage.prototype.setItem;
  const watch = { calls: 0, restore: () => undefined as void };
  globalThis.fetch = (() => {
    watch.calls += 1;
    return Promise.reject(new Error("sin red"));
  }) as typeof fetch;
  Storage.prototype.setItem = function () {
    watch.calls += 1;
  };
  watch.restore = () => {
    globalThis.fetch = originalFetch;
    Storage.prototype.setItem = originalSet;
  };
  this.watch = watch;
});

When("se sueltan los archivos {string}", async function (this: UploadWorld, list: string) {
  await drop(this, list.split(",").map((item) => {
    const [name, size] = item.split(":");
    return sized(name, Number(size));
  }));
});

When("se suelta la carpeta {string}", async function (this: UploadWorld, name: string) {
  await drop(this, [sized(name, 0)]);
});

Then("la zona de carga eligió {string}", function (this: UploadWorld, names: string) {
  const emitted = this.upload!.emitted("select")!.map((args) => (args[0] as File[]).map((file) => file.name).join(","));
  assert.deepEqual(emitted, [names]);
});

Then("la zona de carga rechazó {string} por {string}", function (this: UploadWorld, name: string, reason: string) {
  const emitted = this.upload!.emitted("reject")!.map((args) => {
    const rejection = args[0] as { file: File; reason: string };
    return [rejection.file.name, rejection.reason];
  });
  assert.deepEqual(emitted, [[name, reason]]);
});

Then("la zona de carga no ofrece zona de arrastre", function (this: UploadWorld) {
  assert.equal(this.upload!.find(".fu-zone").exists(), false);
});

Then("la zona de carga ofrece el botón {string}", function (this: UploadWorld, text: string) {
  assert.ok(this.upload!.find(".fu-choose").text().includes(text));
});

Then("la zona de carga no llamó a la red ni al almacenamiento", function (this: UploadWorld) {
  assert.equal(this.watch!.calls, 0);
  assert.ok(this.upload!.emitted("select"));
  assert.ok(this.upload!.emitted("reject"));
});
