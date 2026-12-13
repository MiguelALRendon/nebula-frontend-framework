<script setup lang="ts">
import { reactive, ref } from 'vue'
import NebulaProvider from './NebulaProvider.vue'
import NebulaSplitButton from './NebulaSplitButton.vue'

const menu = () => [
  { label: 'Duplicar', icon: 'copy' as const, action: () => (events.value = 'duplicar') },
  { label: 'Archivar', icon: 'archive' as const, action: () => (events.value = 'archivar') },
  { divider: true },
  { label: 'Eliminar', icon: 'trash' as const, danger: true, disabled: true },
]

const estados = ['reposo', 'delineado', 'abierto', 'deshabilitado', 'hover', 'foco']
const events = ref('')
</script>

<template>
  <Story id="nebulasplitbutton" title="NebulaSplitButton">
    <Variant v-for="estado in estados" :id="`nebulasplitbutton-${estado}`" :key="estado" :title="estado">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" />
        <p class="story-title">NebulaSplitButton</p>
        <NebulaSplitButton
          :items="menu()"
          label="Guardar"
          icon="check"
          :variant="estado === 'delineado' ? 'bordered' : 'filled'"
          :disabled="estado === 'deshabilitado'"
          @click="events = 'guardar'"
        />
        <output data-testid="events">{{ events }}</output>
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  width: min(100vw, 30rem);
  min-height: 20rem;
  padding: var(--sp-6);
  background: var(--bg);
  color: var(--text);
}
output {
  display: block;
  min-height: var(--tap);
}
</style>
