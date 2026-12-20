<script setup lang="ts">
import { computed } from 'vue'
import { NebulaIcon, NebulaBadge } from '@miguelalrendon/ui'
import { searchTopbar } from '@/data/topbarSearch'
import { statusMeta } from '@/data/mock'
import { openProject } from '@/stores/projectTabs'
import { openView } from '@/stores/workspace'

const props = defineProps<{ query: string }>()
const emit = defineEmits<{ pick: [] }>()

const results = computed(() => searchTopbar(props.query))

function pickProject(id: string) {
  emit('pick')
  openProject(id)
}
function pickClient() {
  emit('pick')
  openView('clients')
}
</script>

<template>
  <button v-for="p in results.projects" :key="p.id" type="button" class="hit" @mousedown.prevent @click="pickProject(p.id)"
    ><NebulaIcon name="folder" :size="17" /><span
      >{{ p.name }}<small class="mono">{{ p.id }}</small></span
    ><NebulaBadge :tone="statusMeta[p.status].tone" size="sm">{{ statusMeta[p.status].label }}</NebulaBadge></button
  >
  <button v-for="c in results.clients" :key="c.id" type="button" class="hit" @mousedown.prevent @click="pickClient"
    ><NebulaIcon name="clients" :size="17" /><span
      >{{ c.name }}<small>{{ c.sector }}</small></span
    ></button
  >
  <p v-if="!results.projects.length && !results.clients.length" class="empty">Sin resultados para «{{ query }}».</p>
</template>

<style scoped>
.hit {
  display: flex;
  align-items: center;
  gap: var(--sp-3);
  width: 100%;
  padding: var(--sp-2) var(--sp-4);
  border-radius: var(--r-sm);
  text-align: left;
  color: var(--text);
}
.hit:hover,
.hit:focus-visible {
  background: var(--glass-hover);
}
.hit span {
  overflow-wrap: anywhere;
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
}
small {
  color: var(--text-3);
  font-size: var(--fs-xs);
}
.empty {
  overflow-wrap: anywhere;
  padding: var(--sp-4);
  color: var(--text-2);
  font-size: var(--fs-sm);
}
</style>
