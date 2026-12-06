<script setup lang="ts">
import NButton from './NButton.vue'

type Estado = { id: string; forceState?: 'hover' | 'pressed' | 'focus'; disabled?: boolean; loading?: boolean }

const estados: Estado[] = [
  { id: 'reposo' },
  { id: 'hover', forceState: 'hover' },
  { id: 'presionado', forceState: 'pressed' },
  { id: 'foco', forceState: 'focus' },
  { id: 'deshabilitado', disabled: true },
  { id: 'cargando', loading: true },
]
const tratamientos = ['filled', 'bordered'] as const
const tamanos = ['sm', 'md', 'lg'] as const
</script>

<template>
  <Story id="nbutton" title="NButton">
    <Variant v-for="estado in estados" :id="`nbutton-${estado.id}`" :key="estado.id" :title="estado.id">
      <div data-testid="story-root" class="story-root">
        <div v-for="variant in tratamientos" :key="variant" class="story-row">
          <NButton
            v-for="size in tamanos"
            :key="size"
            :variant="variant"
            :size="size"
            :force-state="estado.forceState"
            :disabled="estado.disabled"
            :loading="estado.loading"
          >
            Guardar
          </NButton>
          <NButton
            :variant="variant"
            :force-state="estado.forceState"
            :disabled="estado.disabled"
            :loading="estado.loading"
            danger
          >
            Eliminar
          </NButton>
          <NButton
            :variant="variant"
            icon="plus"
            label="Agregar"
            :force-state="estado.forceState"
            :disabled="estado.disabled"
            :loading="estado.loading"
          />
        </div>
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  display: flex;
  flex-direction: column;
  gap: var(--sp-5);
  padding: var(--sp-6);
  background: var(--bg);
  color: var(--text);
}
.story-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--sp-4);
}
.story-row > * {
  flex: none;
}
</style>
