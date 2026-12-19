<script setup lang="ts">
import { NEBULA_TONES, type NebulaTone } from '../utils/tones'
import NebulaButton from './NebulaButton.vue'
import { ref } from 'vue'
import NebulaProgressRing from './NebulaProgressRing.vue'
import NebulaProvider from './NebulaProvider.vue'

const adjusted = ref<number>()
const estados = [
  { id: 'cero', values: [0], tones: ['info'], sizes: ['md'] },
  { id: 'cincuenta', values: [50], tones: ['info'], sizes: ['md'] },
  { id: 'cien', values: [100], tones: ['success'], sizes: ['md'] },
  { id: 'tamanos', values: [100], tones: ['info'], sizes: ['sm', 'md', 'lg'] },
  { id: 'tonos', values: [75], tones: NEBULA_TONES, sizes: ['md'] },
].map((estado) => ({ ...estado, locale: 'es' as const }))
type Tone = NebulaTone
type Size = 'sm' | 'md' | 'lg'
</script>

<template>
  <Story id="nebulaprogressring" title="NebulaProgressRing">
    <Variant v-for="estado in estados" :id="`nebulaprogressring-${estado.id}`" :key="estado.id" :title="estado.id">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" :locale="estado.locale" />
        <template v-for="value in estado.values" :key="value">
          <template v-for="tone in estado.tones" :key="tone">
            <NebulaProgressRing v-for="size in estado.sizes" :key="size" :value="adjusted ?? value" :tone="tone as Tone" :size="size as Size" />
          </template>
        </template>
        <NebulaButton v-if="estado.id === 'cincuenta'" size="sm" variant="bordered" @click="adjusted = 150">Subir a 150</NebulaButton>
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
