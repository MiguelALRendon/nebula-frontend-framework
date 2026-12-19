<script setup lang="ts">
import { ref } from 'vue'
import NebulaButton from './NebulaButton.vue'
import NebulaProvider from './NebulaProvider.vue'
import { confirm, type ConfirmOptions } from '../stores/dialogs'

const estados: { id: string; locale: 'es' | 'en'; options: ConfirmOptions }[] = [
  { id: 'basico', locale: 'es', options: { title: '¿Publicar el catálogo?', message: 'Quedará visible para todo el equipo.' } },
  { id: 'peligro', locale: 'es', options: { title: '¿Borrar el pedido?', message: 'Esta acción no se puede deshacer.', tone: 'error' } },
  { id: 'ingles', locale: 'en', options: { title: 'Publish the catalog?', message: 'The whole team will see it.' } },
]
const answer = ref('')

const ask = async (options: ConfirmOptions) => (answer.value = String(await confirm(options)))
</script>

<template>
  <Story id="nebulaconfirm" title="NebulaConfirm">
    <Variant v-for="estado in estados" :id="`nebulaconfirm-${estado.id}`" :key="estado.id" :title="estado.id">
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
