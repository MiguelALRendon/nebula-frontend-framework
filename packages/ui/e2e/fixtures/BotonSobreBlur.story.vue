<script setup lang="ts">
import NebulaButton from '../../src/components/NebulaButton.vue'

const variantes = [
  { id: 'legible', superficie: 'strong' },
  { id: 'excesiva', superficie: 'clear' },
] as const
</script>

<template>
  <Story id="boton-sobre-blur" title="Boton sobre blur">
    <Variant v-for="variante in variantes" :id="`boton-sobre-blur-${variante.id}`" :key="variante.id" :title="variante.id">
      <div data-testid="story-root" class="story-root">
        <div class="backdrop" />
        <div class="glass" :class="`glass-${variante.superficie}`">
          <p class="glass-text">Resumen del pedido</p>
          <NebulaButton>Guardar</NebulaButton>
          <NebulaButton icon="plus" label="Agregar" />
        </div>
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  position: relative;
  padding: var(--sp-6);
  background: var(--bg);
  color: var(--text);
}
.backdrop {
  position: absolute;
  inset: 0;
  background: var(--s-800);
}
.glass {
  position: relative;
  display: flex;
  align-items: center;
  gap: var(--sp-4);
  padding: var(--sp-5);
  border-radius: var(--r-lg);
  backdrop-filter: blur(var(--glass-blur));
}
.glass-strong {
  background: var(--glass-bg-strong);
}
.glass-clear {
  background: transparent;
}
.glass-text {
  margin: 0;
  color: var(--text);
}
</style>
