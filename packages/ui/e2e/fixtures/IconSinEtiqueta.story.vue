<script setup lang="ts">
import NButton from '../../src/components/NButton.vue'
</script>

<template>
  <Story id="fixture-sin-etiqueta" title="Fixture sin etiqueta">
    <Variant id="fixture-sin-etiqueta-reposo" title="solo icono sin etiqueta">
      <div data-testid="story-root" class="story-root">
        <NButton icon="plus" />
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  padding: var(--sp-6);
  background: var(--bg);
  color: var(--text);
}
</style>
