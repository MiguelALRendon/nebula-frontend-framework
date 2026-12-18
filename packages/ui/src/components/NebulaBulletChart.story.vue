<script setup lang="ts">
import { storyColor } from '../utils/chartStoryColors'
import NebulaBulletChart from './NebulaBulletChart.vue'
import NebulaProvider from './NebulaProvider.vue'

const ranges = [
  { upTo: 50, label: 'Insuficiente', status: 'vencido' },
  { upTo: 80, label: 'Aceptable', status: 'por-vencer' },
  { upTo: 100, label: 'Sobresaliente', status: 'aprobado' },
]
const eightRanges = Array.from({ length: 8 }, (_, index) => ({ upTo: (index + 1) * 12, label: `Rango ${index + 1}`, color: storyColor(index) }))
const variants = [
  { id: 'sin-rangos', props: { value: 60, target: 75, label: 'Ingresos' } },
  { id: 'rangos', props: { value: 70, target: 90, ranges, label: 'Ingresos del trimestre' } },
  { id: 'fuera-de-rango', props: { value: 240, target: 90, ranges, label: 'Ingresos del trimestre' } },
  { id: 'ocho-colores', props: { value: 40, target: 70, ranges: eightRanges, label: 'Ocho rangos' } },
  { id: 'largo', props: { value: 30, target: 60, ranges, label: 'EtiquetaMuyLargaSinEspaciosParaProbarDesborde' } },
]
</script>

<template>
  <Story id="nebulabulletchart" title="NebulaBulletChart">
    <Variant v-for="variant in variants" :id="`nebulabulletchart-${variant.id}`" :key="variant.id" :title="variant.id">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" locale="es" />
        <NebulaBulletChart v-bind="variant.props" />
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: var(--sp-4);
  width: min(100vw, 40rem);
  padding: var(--sp-6);
  background: var(--bg);
  color: var(--text);
  overflow-wrap: anywhere;
}
</style>
