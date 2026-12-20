<script setup lang="ts">
import { defineAsyncComponent, ref, type Component } from 'vue'
import { NebulaLoader, NebulaTabs, type TabsItem } from '@miguelalrendon/ui'

const lazy = (loader: () => Promise<{ default: Component }>) => defineAsyncComponent({ loader, loadingComponent: NebulaLoader })

const families: (TabsItem & { view: Component })[] = [
  { id: 'base', label: 'Fundamentos', icon: 'palette', view: lazy(() => import('./kit/KitFundamentals.vue')) },
  { id: 'selection', label: 'Selección', icon: 'check', view: lazy(() => import('./kit/KitSelection.vue')) },
  { id: 'forms', label: 'Formularios', icon: 'edit', view: lazy(() => import('./kit/KitForms.vue')) },
  { id: 'tables', label: 'Tablas', icon: 'rows', view: lazy(() => import('./kit/KitTables.vue')) },
  { id: 'lists', label: 'Listas y árboles', icon: 'layers', view: lazy(() => import('./kit/KitLists.vue')) },
  { id: 'navigation', label: 'Navegación', icon: 'menu', view: lazy(() => import('./kit/KitNavigation.vue')) },
  { id: 'feedback', label: 'Retroalimentación', icon: 'info', view: lazy(() => import('./kit/KitFeedback.vue')) },
  { id: 'charts', label: 'Gráficas', icon: 'stats', view: lazy(() => import('./kit/KitCharts.vue')) },
  { id: 'indicators', label: 'Indicadores y proceso', icon: 'activity', view: lazy(() => import('./kit/KitIndicators.vue')) },
  { id: 'documents', label: 'Disposición y documento', icon: 'file', view: lazy(() => import('./kit/KitDocuments.vue')) },
  { id: 'planning', label: 'Planeación y editores', icon: 'calendar', view: lazy(() => import('./kit/KitPlanning.vue')) },
]
const family = ref('base')
</script>

<template>
  <div class="page">
    <div class="page-head enter"
      ><div><h2>Catálogo visual</h2><p>Todos los componentes del sistema de diseño, en vivo y con datos ficticios, agrupados por familia.</p></div></div
    >
    <NebulaTabs v-model="family" class="kit-tabs" :items="families">
      <template v-for="item in families" :key="item.id" #[`panel-${item.id}`]>
        <component :is="item.view" />
      </template>
    </NebulaTabs>
  </div>
</template>

<style scoped>
.kit-tabs {
  min-width: 0;
}
@media (max-width: 720px) {
  .kit-tabs :deep(> .pt-panel) {
    padding-inline: 0;
  }
}
</style>
