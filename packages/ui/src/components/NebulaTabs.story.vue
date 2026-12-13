<script setup lang="ts">
import { reactive, ref } from 'vue'
import NebulaProvider from './NebulaProvider.vue'
import NebulaTabs from './NebulaTabs.vue'

const base = [
  { id: 'datos', label: 'Datos generales' },
  { id: 'partidas', label: 'Partidas' },
  { id: 'notas', label: 'Notas' },
]
const items: Record<string, object[]> = {
  iconos: base.map((item, index) => ({ ...item, icon: (['home', 'eye', 'archive'] as const)[index] })),
  deshabilitado: base.map((item) => ({ ...item, disabled: item.id === 'partidas' })),
  desbordado: [
    ...base,
    { id: 'historial', label: 'Historial de cambios' },
    { id: 'adjuntos', label: 'Documentos adjuntos' },
    { id: 'permisos', label: 'Permisos' },
  ],
}
const active = reactive<Record<string, string>>({})

const estados = ['default', 'iconos', 'deshabilitado', 'desbordado', 'hover', 'foco']
const events = ref('')
</script>

<template>
  <Story id="nebulatabs" title="NebulaTabs">
    <Variant v-for="estado in estados" :id="`nebulatabs-${estado}`" :key="estado" :title="estado">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" />
        <p class="story-title">NebulaTabs</p>
        <NebulaTabs :model-value="active[estado] ?? 'datos'" :items="(items[estado] ?? base) as never" @update:model-value="(id) => (active[estado] = id)">
          <template #panel-datos>Datos generales de la orden.</template>
          <template #panel-partidas>Partidas de la orden.</template>
          <template #panel-notas>Notas internas.</template>
        </NebulaTabs>
        <output data-testid="events">{{ events }}</output>
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  width: min(100vw, 40rem);
  min-height: 14rem;
  padding: var(--sp-6);
  background: var(--bg);
  color: var(--text);
}
output {
  display: block;
  min-height: var(--tap);
}
</style>
