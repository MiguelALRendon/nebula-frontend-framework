<script setup lang="ts">
import { reactive, ref } from 'vue'
import NebulaProvider from './NebulaProvider.vue'
import NebulaSteps from './NebulaSteps.vue'

const steps = [
  { id: 'cliente', label: 'Cliente', description: 'Datos fiscales' },
  { id: 'partidas', label: 'Partidas' },
  { id: 'pago', label: 'Pago' },
  { id: 'resumen', label: 'Resumen' },
]
const current: Record<string, number> = { inicio: 0, medio: 2, error: 2, completado: 4 }

const estados = ['inicio', 'medio', 'error', 'completado']
const events = ref('')
</script>

<template>
  <Story id="nebulasteps" title="NebulaSteps">
    <Variant v-for="estado in estados" :id="`nebulasteps-${estado}`" :key="estado" :title="estado">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" />
        <p class="story-title">NebulaSteps</p>
        <NebulaSteps :steps="estado === 'error' ? steps.map((step) => ({ ...step, error: step.id === 'partidas' })) : steps" :current="current[estado]" />
        <output data-testid="events">{{ events }}</output>
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  width: min(100vw, 48rem);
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
