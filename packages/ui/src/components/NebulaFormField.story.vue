<script setup lang="ts">
import NebulaFormField from './NebulaFormField.vue'

interface Estado {
  id: string
  hint?: string
  error?: string
  required?: boolean
}

const estados: Estado[] = [
  { id: 'normal' },
  { id: 'ayuda', hint: 'Como aparece en la identificación oficial.' },
  { id: 'error', hint: 'Como aparece en la identificación oficial.', error: 'Escribe el nombre completo.' },
  { id: 'obligatorio', required: true },
]
</script>

<template>
  <Story id="nebulaformfield" title="NebulaFormField">
    <Variant v-for="estado in estados" :id="`nebulaformfield-${estado.id}`" :key="estado.id" :title="estado.id">
      <div data-testid="story-root" class="story-root">
        <NebulaFormField v-slot="{ id, describedBy, invalid }" label="Nombre completo" :hint="estado.hint" :error="estado.error" :required="estado.required">
          <input :id="id" class="control" :aria-describedby="describedBy" :aria-invalid="invalid || undefined" :required="estado.required" />
        </NebulaFormField>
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
.control {
  width: 100%;
  min-height: var(--h-control);
  padding: 0 var(--sp-4);
  border: 0;
  border-radius: var(--r-pill);
  background: var(--surface);
  box-shadow: var(--inset), var(--ring-primary);
}
.control[aria-invalid='true'] {
  box-shadow: var(--inset), var(--ring-error);
}
</style>
