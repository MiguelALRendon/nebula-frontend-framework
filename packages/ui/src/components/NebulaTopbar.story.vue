<script setup lang="ts">
import { reactive, ref } from 'vue'
import NebulaProvider from './NebulaProvider.vue'
import NebulaTopbar from './NebulaTopbar.vue'
import NebulaButton from './NebulaButton.vue'
import NebulaAvatar from './NebulaAvatar.vue'

const crumbs = [{ label: 'Gestión' }, { label: 'Proyectos', href: '#proyectos' }]

const estados = [
  { id: 'default' },
  { id: 'resultados', search: 'pro', results: true },
  { id: 'acciones', actions: true },
  { id: 'movil', mobile: true, actions: true },
  { id: 'hover' },
  { id: 'foco' },
]

const search = reactive<Record<string, string>>(Object.fromEntries(estados.map((estado) => [estado.id, estado.search ?? ''])))
const events = ref('')
</script>

<template>
  <Story id="nebulatopbar" title="NebulaTopbar">
    <Variant v-for="estado in estados" :id="`nebulatopbar-${estado.id}`" :key="estado.id" :title="estado.id">
      <div data-testid="story-root" class="story-root" :class="{ narrow: estado.mobile }">
        <NebulaProvider :ambient="false" />
        <p class="story-title">Barra superior</p>
        <NebulaTopbar
          v-model:search="search[estado.id]"
          :crumbs="crumbs"
          title="Proyecto Atlas"
          :mobile="estado.mobile"
          :search-id="`busqueda-${estado.id}`"
          :shortcut-hint="estado.mobile ? undefined : 'Ctrl K'"
          @menu-click="events = 'menu'"
          @search-submit="(query) => (events = `buscar:${query}`)"
          @crumb-click="(crumb) => (events = `miga:${crumb.label}`)"
        >
          <template v-if="estado.results" #search-results="{ query }">
            <NebulaButton variant="bordered" size="sm" @click="events = 'resultado'">Proyecto Atlas ({{ query }})</NebulaButton>
          </template>
          <template v-if="estado.actions" #actions>
            <NebulaButton icon="plus" label="Nuevo proyecto" />
          </template>
          <template v-if="estado.actions" #user>
            <NebulaAvatar name="Ana Ruiz" :hue="158" />
          </template>
        </NebulaTopbar>
        <output data-testid="events">{{ events }}</output>
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  width: min(100vw, 60rem);
  min-height: 18rem;
  padding: var(--sp-6);
  background: var(--bg);
  color: var(--text);
}
.story-root.narrow {
  width: min(100vw, 24rem);
}
output {
  display: block;
  min-height: var(--tap);
}
</style>
