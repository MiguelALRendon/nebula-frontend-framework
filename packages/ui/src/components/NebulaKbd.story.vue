<script setup lang="ts">
import NebulaKbd from './NebulaKbd.vue'
import NebulaProvider from './NebulaProvider.vue'

const casos = [
  { id: 'una', locale: 'es', keys: ['Esc'] },
  { id: 'varias', locale: 'es', keys: ['Ctrl', 'K'] },
  { id: 'especiales', locale: 'es', keys: ['Ctrl', 'Shift', 'Alt', 'Enter', 'ArrowUp'] },
  { id: 'ingles', locale: 'en', keys: ['Ctrl', 'Shift', 'P'] },
  { id: 'largo', locale: 'es', keys: ['Teclamuylargasinespacios'.repeat(8), 'K'] },
] as const
</script>

<template>
  <Story id="nebulakbd" title="NebulaKbd">
    <Variant v-for="caso in casos" :id="`nebulakbd-${caso.id}`" :key="caso.id" :title="caso.id">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" :locale="caso.locale" />
        <p class="line">Atajo: <NebulaKbd :keys="[...caso.keys]" /></p>
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  width: min(100vw, 32rem);
  padding: var(--sp-6);
  background: var(--bg);
  color: var(--text);
}
.line {
  margin: 0;
}
</style>
