<script setup lang="ts">
import { reactive } from 'vue'
import NebulaProvider from './NebulaProvider.vue'
import type { TreeNode } from './NebulaTree.vue'
import NebulaTreeSelect from './NebulaTreeSelect.vue'

const cuentas: TreeNode[] = [
  {
    id: '1',
    label: 'Activo',
    children: [
      { id: '1101', label: 'Caja' },
      { id: '1102', label: 'Bancos nacionales en moneda extranjera y cuentas de inversión a la vista' },
      { id: '12', label: 'Activo fijo', disabled: true },
    ],
  },
  { id: '2', label: 'Pasivo', children: [{ id: '21', label: 'Proveedores' }] },
  { id: '3', label: 'Capital' },
]

const estados = [
  { id: 'cerrado' },
  { id: 'abierto' },
  { id: 'con-valor', chosen: '3' },
  { id: 'hover' },
  { id: 'foco' },
  { id: 'error', error: 'Elige una cuenta' },
  { id: 'deshabilitado', chosen: '3', disabled: true },
  { id: 'contenedor', narrow: true },
]

const chosen = reactive<Record<string, string | null | undefined>>(Object.fromEntries(estados.map((estado) => [estado.id, estado.chosen])))
</script>

<template>
  <Story id="nebulatreeselect" title="NebulaTreeSelect">
    <Variant v-for="estado in estados" :id="`nebulatreeselect-${estado.id}`" :key="estado.id" :title="estado.id">
      <div data-testid="story-root" class="story-root" :class="{ narrow: estado.narrow }">
        <NebulaProvider :ambient="false" />
        <p class="story-title">Plan de cuentas</p>
        <NebulaTreeSelect
          v-model="chosen[estado.id]"
          label="Cuenta"
          hint="Elige un nodo del plan de cuentas"
          :nodes="cuentas"
          :error="estado.error"
          :disabled="estado.disabled"
        />
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  width: min(100vw, 36rem);
  min-height: 24rem;
  padding: var(--sp-6);
  background: var(--bg);
  color: var(--text);
}
.story-root.narrow {
  width: min(100vw, 25rem);
}
</style>
