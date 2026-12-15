<script setup lang="ts">
import { ref } from 'vue'
import NButton from '../../src/components/NButton.vue'
import NebulaContextMenu from '../../src/components/NebulaContextMenu.vue'
import NebulaDrawer from '../../src/components/NebulaDrawer.vue'
import NebulaProvider from '../../src/components/NebulaProvider.vue'

const open = ref(false)
const items = [{ label: 'Editar' }, { label: 'Duplicar' }]
</script>

<template>
  <Story id="menu-en-panel" title="Menu en panel">
    <Variant id="menu-en-panel-reposo" title="reposo">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" />
        <NButton @click="open = true">Abrir panel</NButton>
        <NebulaDrawer v-model="open" title="Detalle">
          <NebulaContextMenu :items="items"><p class="area">Clic derecho aquí</p></NebulaContextMenu>
        </NebulaDrawer>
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
.area {
  padding: var(--sp-5);
}
</style>
