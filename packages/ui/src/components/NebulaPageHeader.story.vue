<script setup lang="ts">
import { ref } from 'vue'
import NebulaProvider from './NebulaProvider.vue'
import NebulaPageHeader from './NebulaPageHeader.vue'
import NebulaButton from './NebulaButton.vue'

const crumbs = [
  { label: 'Inicio', href: '#inicio' },
  { label: 'Ventas', href: '#ventas' },
  { label: 'Pedidos', href: '#pedidos' },
]

const estados = ['default', 'sin-estado', 'solo-titulo', 'larga', 'hover', 'foco']
const events = ref('')
</script>

<template>
  <Story id="nebulapageheader" title="NebulaPageHeader">
    <Variant v-for="estado in estados" :id="`nebulapageheader-${estado}`" :key="estado" :title="estado">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" />
        <p class="story-title">Encabezado de página</p>
        <NebulaPageHeader v-if="estado === 'solo-titulo'" title="Pedido 1042" />
        <NebulaPageHeader
          v-else
          :title="estado === 'larga' ? 'Pedido 1042 de Distribuidora de Materiales del Noreste' : 'Pedido 1042'"
          :status="estado === 'sin-estado' ? undefined : { id: 'pagado' }"
          :breadcrumb="crumbs"
        >
          <template #actions>
            <NebulaButton variant="bordered" @click="events = 'duplicar'">Duplicar</NebulaButton>
            <NebulaButton @click="events = 'guardar'">Guardar</NebulaButton>
          </template>
        </NebulaPageHeader>
        <output data-testid="events">{{ events }}</output>
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  width: min(100vw, 48rem);
  min-height: 14rem;
  padding: var(--sp-6);
  background: var(--bg);
  color: var(--text);
}
output {
  display: block;
  min-height: var(--tap);
}
</style>
