<script setup lang="ts">
import { reactive, ref } from 'vue'
import NebulaPagination from './NebulaPagination.vue'

const estados: { id: string; total: number; pageSize: number; page: number; jump?: boolean }[] = [
  { id: 'cero', total: 0, pageSize: 5, page: 1 },
  { id: 'cuatro', total: 4, pageSize: 5, page: 1 },
  { id: 'cinco', total: 5, pageSize: 5, page: 1 },
  { id: 'seis', total: 6, pageSize: 5, page: 1 },
  { id: 'muchas', total: 120, pageSize: 8, page: 7, jump: true },
  { id: 'salto', total: 30, pageSize: 8, page: 1, jump: true },
  { id: 'una-pagina', total: 6, pageSize: 8, page: 1 },
  { id: 'hover', total: 30, pageSize: 8, page: 1 },
  { id: 'presionado', total: 30, pageSize: 8, page: 1 },
  { id: 'foco', total: 30, pageSize: 8, page: 1 },
]

const state = reactive(Object.fromEntries(estados.map(({ id, page, pageSize }) => [id, { page, pageSize }])))
const events = ref<string[]>([])
function choose(id: string, key: 'page' | 'pageSize', value: number) {
  state[id][key] = value
  events.value = [...events.value, `update:${key}:${value}`].slice(-2)
}
</script>

<template>
  <Story id="nebulapagination" title="NebulaPagination">
    <Variant v-for="estado in estados" :id="`nebulapagination-${estado.id}`" :key="estado.id" :title="estado.id">
      <div data-testid="story-root" class="story-root">
        <NebulaPagination
          :total="estado.total"
          :jump="estado.jump"
          :page="state[estado.id].page"
          :page-size="state[estado.id].pageSize"
          @update:page="choose(estado.id, 'page', $event)"
          @update:page-size="choose(estado.id, 'pageSize', $event)"
        />
        <output data-testid="events">{{ events.join(' ') }}</output>
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  width: min(100vw, 44rem);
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
