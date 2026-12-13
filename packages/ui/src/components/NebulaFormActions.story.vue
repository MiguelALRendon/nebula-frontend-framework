<script setup lang="ts">
import { reactive } from 'vue'
import NebulaFormActions from './NebulaFormActions.vue'

const estados = [{ id: 'limpio' }, { id: 'dirty', dirty: true }, { id: 'guardando', dirty: true, saving: true }]
const campos = ['Nombre', 'Correo', 'Ciudad', 'Dirección', 'Referencia']

const registros = reactive<Record<string, string[]>>({})
const anota = (id: string, evento: string): void => {
  registros[id] = [...(registros[id] ?? []), evento]
}
</script>

<template>
  <Story id="nebulaformactions" title="NebulaFormActions">
    <Variant v-for="estado in estados" :id="`nebulaformactions-${estado.id}`" :key="estado.id" :title="estado.id">
      <div data-testid="story-root" class="story-root">
        <label v-for="campo in campos" :key="campo" class="row">{{ campo }}<input class="control" /></label>
        <ul data-testid="event-log" class="event-log">
          <li v-for="(entrada, indice) in registros[estado.id] ?? []" :key="indice">{{ entrada }}</li>
        </ul>
        <NebulaFormActions :dirty="estado.dirty" :saving="estado.saving" @save="anota(estado.id, 'save')" @cancel="anota(estado.id, 'cancel')" />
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
.row {
  display: grid;
  gap: var(--sp-2);
  margin-bottom: var(--sp-4);
}
.control {
  min-height: var(--h-control);
  padding: 0 var(--sp-4);
  border: 0;
  border-radius: var(--r-pill);
  background: var(--surface);
  box-shadow: var(--inset), var(--ring-primary);
}
.event-log {
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: var(--fs-xs);
  color: var(--text-2);
}
</style>
