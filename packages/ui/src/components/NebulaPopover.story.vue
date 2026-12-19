<script setup lang="ts">
import { reactive } from 'vue'
import NebulaButton from './NebulaButton.vue'
import NebulaPopover from './NebulaPopover.vue'
import NebulaProvider from './NebulaProvider.vue'

const estados = [
  { id: 'cerrado', inicial: false, dismissible: true, alPie: false },
  { id: 'abierto', inicial: true, dismissible: true, alPie: false },
  { id: 'volteado', inicial: false, dismissible: true, alPie: true },
  { id: 'persistente', inicial: true, dismissible: false, alPie: false },
]
const abiertos = reactive<Record<string, boolean>>(Object.fromEntries(estados.map((estado) => [estado.id, estado.inicial])))
</script>

<template>
  <Story id="nebulapopover" title="NebulaPopover">
    <Variant v-for="estado in estados" :id="`nebulapopover-${estado.id}`" :key="estado.id" :title="estado.id">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" />
        <div class="slot" :class="{ bottom: estado.alPie }">
          <NebulaPopover v-model="abiertos[estado.id]" :dismissible="estado.dismissible">
            <template #trigger="{ toggle }"><NebulaButton @click="toggle">Ver detalle</NebulaButton></template>
            <p>Contenido de ejemplo con texto suficiente para medir su contraste.</p>
          </NebulaPopover>
        </div>
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  width: min(100vw, 24rem);
  min-height: 20rem;
  padding: var(--sp-6);
  background: var(--bg);
  color: var(--text);
}
.slot {
  display: flex;
  align-items: flex-start;
  min-height: 16rem;
}
.slot.bottom {
  align-items: flex-end;
  min-height: calc(100vh - var(--sp-9));
}
</style>
