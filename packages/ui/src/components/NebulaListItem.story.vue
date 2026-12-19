<script setup lang="ts">
import { ref } from 'vue'
import NebulaAvatar from './NebulaAvatar.vue'
import NebulaButton from './NebulaButton.vue'
import NebulaListItem from './NebulaListItem.vue'

const estados = [
  { id: 'reposo' },
  { id: 'completa', avatar: true, actions: true },
  { id: 'clicable', clickable: true },
  { id: 'hover', clickable: true },
  { id: 'presionado', clickable: true },
  { id: 'foco', clickable: true },
  { id: 'seleccionada', selected: true },
  { id: 'deshabilitada', clickable: true, disabled: true },
]
const events = ref('')
</script>

<template>
  <Story id="nebulalistitem" title="NebulaListItem">
    <Variant v-for="estado in estados" :id="`nebulalistitem-${estado.id}`" :key="estado.id" :title="estado.id">
      <div data-testid="story-root" class="story-root">
        <p class="story-title">Pedido</p>
        <NebulaListItem
          title="Pedido 1042"
          subtitle="Comercializadora del Norte"
          meta="$12,500.00"
          meta-numeric
          :clickable="estado.clickable"
          :selected="estado.selected"
          :disabled="estado.disabled"
          @click="events = 'click'"
        >
          <template v-if="estado.avatar" #avatar><NebulaAvatar name="Comercializadora del Norte" /></template>
          <template v-if="estado.actions" #actions>
            <NebulaButton size="sm" variant="bordered" icon="edit" label="Editar pedido" @click="events = 'editar'" />
          </template>
        </NebulaListItem>
        <output data-testid="events">{{ events }}</output>
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  width: min(100vw, 36rem);
  padding: var(--sp-6);
  background: var(--bg);
  color: var(--text);
}
output {
  display: block;
  margin-top: var(--sp-3);
  color: var(--text-2);
  font-size: var(--fs-sm);
}
</style>
