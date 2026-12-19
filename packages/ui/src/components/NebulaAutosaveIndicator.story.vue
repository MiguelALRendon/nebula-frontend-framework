<script setup lang="ts">
import { reactive, ref } from 'vue'
import NebulaButton from './NebulaButton.vue'
import NebulaAutosaveIndicator, { type AutosaveStatus } from './NebulaAutosaveIndicator.vue'

const estados: AutosaveStatus[] = ['idle', 'saving', 'saved', 'error']
const acciones: AutosaveStatus[] = ['saving', 'saved', 'error']
const guardado = new Date(2026, 11, 13, 14, 5)

const actual = ref<AutosaveStatus>('idle')
const registros = reactive<string[]>([])
const reintenta = (): void => {
  registros.push('retry')
  actual.value = 'saving'
}
</script>

<template>
  <Story id="nebulaautosaveindicator" title="NebulaAutosaveIndicator">
    <Variant v-for="estado in estados" :id="`nebulaautosaveindicator-${estado}`" :key="estado" :title="estado">
      <div data-testid="story-root" class="story-root">
        <NebulaAutosaveIndicator :status="estado" :saved-at="guardado" />
      </div>
    </Variant>
    <Variant id="nebulaautosaveindicator-interactivo" title="interactivo">
      <div data-testid="story-root" class="story-root">
        <div class="controls">
          <NebulaButton v-for="accion in acciones" :key="accion" size="sm" variant="bordered" @click="actual = accion">{{ accion }}</NebulaButton>
        </div>
        <NebulaAutosaveIndicator :status="actual" :saved-at="guardado" @retry="reintenta" />
        <ul data-testid="event-log" class="event-log">
          <li v-for="(entrada, indice) in registros" :key="indice">{{ entrada }}</li>
        </ul>
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  width: min(100vw, 24rem);
  padding: var(--sp-6);
  background: var(--bg);
  color: var(--text);
}
.controls {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp-2);
  margin-bottom: var(--sp-4);
}
.event-log {
  margin: var(--sp-4) 0 0;
  padding: 0;
  list-style: none;
  font-size: var(--fs-xs);
  color: var(--text-2);
}
</style>
