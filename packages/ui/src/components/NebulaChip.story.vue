<script setup lang="ts">
import { ref } from 'vue'
import NebulaChip from './NebulaChip.vue'
import NebulaProvider from './NebulaProvider.vue'

const selected = ref<Record<string, boolean>>({ seleccionado: true })
const event = ref('')
const estados = [
  { id: 'reposo', text: 'Pendientes', removable: false, disabled: false },
  { id: 'seleccionado', text: 'Pendientes', removable: false, disabled: false },
  { id: 'removible', text: 'Monterrey', removable: true, disabled: false },
  { id: 'deshabilitado', text: 'Archivados', removable: true, disabled: true },
  { id: 'foco', text: 'Pendientes', removable: true, disabled: false },
  { id: 'largo', text: 'Desincronizacionmasivadecomprobantesfiscales'.repeat(2), removable: true, disabled: false },
].map((estado) => ({ ...estado, locale: 'es' as const }))
</script>

<template>
  <Story id="nebulachip" title="NebulaChip">
    <Variant v-for="estado in estados" :id="`nebulachip-${estado.id}`" :key="estado.id" :title="estado.id">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" :locale="estado.locale" />
        <NebulaChip v-model:selected="selected[estado.id]" selectable :removable="estado.removable" :disabled="estado.disabled" @remove="event = 'remove'">{{
          estado.text
        }}</NebulaChip>
        <output data-testid="evento">{{ event }}</output>
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--sp-4);
  width: min(100vw, 32rem);
  padding: var(--sp-6);
  background: var(--bg);
  color: var(--text);
  overflow-wrap: anywhere;
}
</style>
