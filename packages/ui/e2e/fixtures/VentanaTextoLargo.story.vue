<script setup lang="ts">
import { ref } from 'vue'
import NebulaDialog from '../../src/components/NebulaDialog.vue'
import NebulaFloatingWindow from '../../src/components/NebulaFloatingWindow.vue'

const dialogo = ref(true)
const flotante = ref(true)
const largo = 'Supercalifragilisticoespialidoso'.repeat(3)
</script>

<template>
  <Story id="ventanatextolargo" title="VentanaTextoLargo">
    <Variant id="ventanatextolargo-dialogo" title="dialogo">
      <div data-testid="story-root" class="story-root">
        <NebulaDialog v-model="dialogo" :title="largo"
          ><p>{{ largo }}</p></NebulaDialog
        >
      </div>
    </Variant>
    <Variant id="ventanatextolargo-flotante" title="flotante">
      <div data-testid="story-root" class="story-root">
        <NebulaFloatingWindow v-model="flotante" title="Flotante"><p>Contenido</p></NebulaFloatingWindow>
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  min-height: 16rem;
  background: var(--bg);
  color: var(--text);
}
</style>
