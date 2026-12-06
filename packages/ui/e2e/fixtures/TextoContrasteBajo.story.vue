<template>
  <Story id="fixture-contraste-bajo" title="Fixture contraste bajo">
    <Variant id="fixture-contraste-bajo-reposo" title="texto con contraste insuficiente">
      <div data-testid="story-root" class="story-root">
        <p class="texto">Texto atenuado</p>
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  padding: var(--sp-6);
  background: var(--bg);
}
.texto {
  margin: 0;
  color: color-mix(in srgb, var(--text-3) 70%, var(--bg));
}
</style>
