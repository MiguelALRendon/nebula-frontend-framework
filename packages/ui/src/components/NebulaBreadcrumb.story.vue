<script setup lang="ts">
import { reactive, ref } from 'vue'
import NebulaProvider from './NebulaProvider.vue'
import NebulaBreadcrumb from './NebulaBreadcrumb.vue'

const short = [
  { label: 'Inicio', href: '#inicio' },
  { label: 'Ventas', href: '#ventas' },
]
const long = [...short, { label: 'Pedidos' }, { label: 'Clientes mayoristas', href: '#clientes' }]

const estados = ['default', 'larga', 'sin-actual', 'hover', 'foco']
const events = ref('')
</script>

<template>
  <Story id="nebulabreadcrumb" title="NebulaBreadcrumb">
    <Variant v-for="estado in estados" :id="`nebulabreadcrumb-${estado}`" :key="estado" :title="estado">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" />
        <p class="story-title">NebulaBreadcrumb</p>
        <NebulaBreadcrumb
          :items="estado === 'larga' ? long : short"
          :current="estado === 'sin-actual' ? undefined : 'Pedido 1042'"
          :navigate="(item) => (events = `miga:${item.label}`)"
        />
        <output data-testid="events">{{ events }}</output>
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  width: min(100vw, 40rem);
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
