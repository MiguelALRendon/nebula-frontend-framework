<script setup lang="ts">
import { ref } from 'vue'
import NebulaButton from './NebulaButton.vue'
import NebulaAlert from './NebulaAlert.vue'
import NebulaProvider from './NebulaProvider.vue'

const estados = [
  { id: 'success', tone: 'success', locale: 'es', title: 'Pedido guardado', text: 'El folio 1042 quedó registrado.' },
  { id: 'info', tone: 'info', locale: 'es', title: 'Cierre mensual', text: 'El periodo se cierra el viernes.' },
  { id: 'warning', tone: 'warning', locale: 'es', title: 'Saldo bajo', text: 'Quedan menos de 10 folios.' },
  { id: 'error', tone: 'error', locale: 'es', title: 'No se guardó', text: 'Revisa los campos marcados.' },
  { id: 'largo', tone: 'info', locale: 'es', title: 'Desincronizacionmasivadecomprobantesfiscales', text: 'referenciaexterna'.repeat(6) },
  { id: 'ingles', tone: 'error', locale: 'en', title: 'Not saved', text: 'Check the highlighted fields.' },
] as const
const evento = ref('')
</script>

<template>
  <Story id="nebulaalert" title="NebulaAlert">
    <Variant v-for="estado in estados" :id="`nebulaalert-${estado.id}`" :key="estado.id" :title="estado.id">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" :locale="estado.locale" />
        <NebulaAlert :tone="estado.tone" :title="estado.title" dismissible @dismiss="evento = 'dismiss'">
          {{ estado.text }}
          <template #action>
            <NebulaButton size="sm" variant="bordered" @click="evento = 'action'">{{ estado.locale === 'en' ? 'Retry' : 'Reintentar' }}</NebulaButton>
          </template>
        </NebulaAlert>
        <output data-testid="evento">{{ evento }}</output>
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  width: min(100vw, 32rem);
  padding: var(--sp-6);
  background: var(--bg);
  color: var(--text);
}
</style>
