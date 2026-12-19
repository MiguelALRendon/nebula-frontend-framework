<script setup lang="ts">
import { ref } from 'vue'
import NebulaButton from './NebulaButton.vue'
import NebulaProvider from './NebulaProvider.vue'
import { prompt, type PromptOptions } from '../stores/dialogs'

const required = (value: string) => (value.trim() ? null : 'Escribe un nombre.')

const estados: { id: string; locale: 'es' | 'en'; options: PromptOptions }[] = [
  { id: 'basico', locale: 'es', options: { title: 'Renombrar vista', label: 'Nombre', defaultValue: 'Pendientes' } },
  { id: 'obligatorio', locale: 'es', options: { title: 'Nueva carpeta', label: 'Nombre', validate: required } },
  { id: 'ingles', locale: 'en', options: { title: 'Rename view', label: 'Name' } },
]
const answer = ref('')

const ask = async (options: PromptOptions) => (answer.value = String(await prompt(options)))
</script>

<template>
  <Story id="nebulaprompt" title="NebulaPrompt">
    <Variant v-for="estado in estados" :id="`nebulaprompt-${estado.id}`" :key="estado.id" :title="estado.id">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" :locale="estado.locale" />
        <NebulaButton @click="ask(estado.options)">Abrir</NebulaButton>
        <output data-testid="answer">{{ answer }}</output>
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  width: min(100vw, 24rem);
  min-height: 16rem;
  padding: var(--sp-6);
  background: var(--bg);
  color: var(--text);
}
</style>
