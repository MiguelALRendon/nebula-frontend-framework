<script setup lang="ts">
import { reactive } from 'vue'
import NebulaProvider from './NebulaProvider.vue'
import NebulaTransfer, { type TransferItem } from './NebulaTransfer.vue'

const roles: TransferItem[] = [
  { id: 'admin', label: 'Administración' },
  { id: 'ventas', label: 'Ventas' },
  { id: 'compras', label: 'Compras' },
  { id: 'audit', label: 'Auditoría interna y cumplimiento normativo' },
  { id: 'root', label: 'Superusuario', disabled: true },
]

const estados = [
  { id: 'basica', assigned: ['ventas', 'compras'] },
  { id: 'con-seleccion', assigned: ['ventas', 'compras'] },
  { id: 'hover', assigned: ['ventas', 'compras'] },
  { id: 'foco', assigned: ['ventas', 'compras'] },
  { id: 'deshabilitado', assigned: ['root', 'ventas'] },
  { id: 'vacio', assigned: [] },
]

const assigned = reactive<Record<string, string[]>>(Object.fromEntries(estados.map((estado) => [estado.id, estado.assigned])))
</script>

<template>
  <Story id="nebulatransfer" title="NebulaTransfer">
    <Variant v-for="estado in estados" :id="`nebulatransfer-${estado.id}`" :key="estado.id" :title="estado.id">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" />
        <p class="story-title">Roles del usuario</p>
        <NebulaTransfer v-model="assigned[estado.id]" :items="roles" />
        <output data-testid="events">{{ assigned[estado.id].join(',') }}</output>
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  width: min(100vw, 48rem);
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
