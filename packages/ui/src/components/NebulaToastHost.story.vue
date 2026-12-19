<script setup lang="ts">
import { nextTick } from 'vue'
import NebulaProvider from './NebulaProvider.vue'
import { notify } from '../stores/toasts'
function abrir(el: unknown) {
  if (!el) return
  void nextTick(() => {
    notify('success', 'Guardado', 'Los cambios se guardaron', 600000)
    notify('error', 'Falló', 'No se pudo enviar', 600000, { history: false, substate: 'fallido' })
    notify('warning', 'Atención', undefined, 600000, { history: false })
    notify('info', 'Aviso', 'Una novedad', 600000, { history: false })
  })
}
const estados = ['tonos']
</script>

<template>
  <Story id="nebulatoasthost" title="NebulaToastHost">
    <Variant v-for="estado in estados" :id="`nebulatoasthost-${estado}`" :key="estado" :title="estado">
      <NebulaProvider :ambient="false" />
      <div :ref="abrir" data-testid="story-root" class="story-root">
        <p>Avisos arriba a la derecha</p>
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
.story-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--sp-4);
}
</style>
