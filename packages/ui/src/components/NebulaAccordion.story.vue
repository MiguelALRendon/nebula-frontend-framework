<script setup lang="ts">
import { reactive, ref } from 'vue'
import NebulaProvider from './NebulaProvider.vue'
import NebulaAccordion from './NebulaAccordion.vue'

const items = [
  { id: 'envio', title: 'Datos de envío' },
  { id: 'factura', title: 'Facturación' },
  { id: 'notas', title: 'Notas' },
]
const open = reactive<Record<string, string[]>>({ abierto: ['envio'], multiple: ['envio', 'factura'] })

const estados = ['cerrado', 'abierto', 'multiple', 'deshabilitado', 'hover', 'foco']
const events = ref('')
</script>

<template>
  <Story id="nebulaaccordion" title="NebulaAccordion">
    <Variant v-for="estado in estados" :id="`nebulaaccordion-${estado}`" :key="estado" :title="estado">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" />
        <p class="story-title">NebulaAccordion</p>
        <NebulaAccordion
          :items="estado === 'deshabilitado' ? items.map((item) => ({ ...item, disabled: item.id === 'factura' })) : items"
          :model-value="open[estado] ?? []"
          :multiple="estado === 'multiple'"
          @update:model-value="(ids) => (open[estado] = ids)"
        >
          <template #panel-envio>Calle Norte 12, Monterrey.</template>
          <template #panel-factura>Razón social y régimen fiscal.</template>
          <template #panel-notas>Sin notas.</template>
        </NebulaAccordion>
        <output data-testid="events">{{ events }}</output>
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  width: min(100vw, 40rem);
  min-height: 24rem;
  padding: var(--sp-6);
  background: var(--bg);
  color: var(--text);
}
output {
  display: block;
  min-height: var(--tap);
}
</style>
