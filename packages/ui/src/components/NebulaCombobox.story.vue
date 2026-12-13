<script setup lang="ts">
import { reactive, ref } from 'vue'
import NebulaCombobox, { type ComboboxOption } from './NebulaCombobox.vue'

const CIUDADES: ComboboxOption[] = [
  { value: 'mad', label: 'Madrid', hint: 'ES' },
  { value: 'mal', label: 'Málaga', hint: 'ES' },
  { value: 'man', label: 'Manila', hint: 'PH' },
  { value: 'mar', label: 'Marsella', hint: 'FR' },
  { value: 'ber', label: 'Berlín', hint: 'DE' },
  { value: 'lim', label: 'Lima', hint: 'PE' },
]

interface Estado {
  id: string
  value: string | null
  options: ComboboxOption[]
  loading?: boolean
  error?: string
  disabled?: boolean
}

const estados: Estado[] = [
  { id: 'reposo', value: null, options: CIUDADES },
  { id: 'con-valor', value: 'mad', options: CIUDADES },
  { id: 'hover', value: null, options: CIUDADES },
  { id: 'presionado', value: null, options: CIUDADES },
  { id: 'foco', value: null, options: CIUDADES },
  { id: 'abierto', value: 'mal', options: CIUDADES },
  { id: 'cargando', value: null, options: [], loading: true },
  { id: 'vacio', value: null, options: [] },
  { id: 'error', value: null, options: [], error: 'Sin conexión' },
  { id: 'con-crear', value: null, options: CIUDADES },
  { id: 'deshabilitado', value: 'mad', options: CIUDADES, disabled: true },
]

const valores = ref<Record<string, string | null>>(Object.fromEntries(estados.map((estado) => [estado.id, estado.value])))
const registros = reactive<Record<string, string[]>>({})
const anota = (id: string, texto: string): void => {
  registros[id] = [...(registros[id] ?? []), texto]
}

const paginado = reactive({ value: null as string | null, options: CIUDADES.slice(0, 2), loading: false })
function alPedirMas(): void {
  anota('paginado', 'load-more')
  paginado.loading = true
  setTimeout(() => {
    paginado.options = CIUDADES.slice(0, paginado.options.length + 2)
    paginado.loading = false
  }, 100)
}

const flujo = reactive({ value: null as string | null, options: [] as ComboboxOption[], loading: false })
function alBuscar(consulta: string): void {
  anota('flujo', `search:${consulta}`)
  flujo.loading = true
  setTimeout(() => {
    flujo.options = CIUDADES.filter((ciudad) => ciudad.label.toLowerCase().includes(consulta.toLowerCase()))
    flujo.loading = false
  }, 600)
}
</script>

<template>
  <Story id="nebulacombobox" title="NebulaCombobox">
    <Variant v-for="estado in estados" :id="`nebulacombobox-${estado.id}`" :key="estado.id" :title="estado.id">
      <div data-testid="story-root" class="story-root">
        <NebulaCombobox
          v-model="valores[estado.id]"
          label="Ciudad"
          placeholder="Busca una ciudad"
          :options="estado.options"
          :loading="estado.loading"
          :error="estado.error"
          :disabled="estado.disabled"
          @search="anota(estado.id, `search:${$event}`)"
          @create="anota(estado.id, `create:${$event}`)"
          @update:model-value="anota(estado.id, `update:${$event}`)"
        />
        <ul data-testid="event-log" class="event-log">
          <li v-for="(entrada, indice) in registros[estado.id] ?? []" :key="indice">{{ entrada }}</li>
        </ul>
      </div>
    </Variant>
    <Variant id="nebulacombobox-paginado" title="paginado">
      <div data-testid="story-root" class="story-root">
        <NebulaCombobox
          v-model="paginado.value"
          label="Ciudad"
          :options="paginado.options"
          :loading="paginado.loading"
          :has-more="paginado.options.length < CIUDADES.length"
          :creatable="false"
          @load-more="alPedirMas"
        />
        <ul data-testid="event-log" class="event-log">
          <li v-for="(entrada, indice) in registros.paginado ?? []" :key="indice">{{ entrada }}</li>
        </ul>
      </div>
    </Variant>
    <Variant id="nebulacombobox-flujo" title="flujo">
      <div data-testid="story-root" class="story-root">
        <NebulaCombobox
          v-model="flujo.value"
          label="Ciudad"
          placeholder="Busca una ciudad"
          :options="flujo.options"
          :loading="flujo.loading"
          @search="alBuscar"
          @create="anota('flujo', `create:${$event}`)"
          @update:model-value="anota('flujo', `update:${$event}`)"
        />
        <ul data-testid="event-log" class="event-log">
          <li v-for="(entrada, indice) in registros.flujo ?? []" :key="indice">{{ entrada }}</li>
        </ul>
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  width: min(100vw, 24rem);
  min-height: 22rem;
  padding: var(--sp-6);
  background: var(--bg);
  color: var(--text);
}
.event-log {
  margin: var(--sp-4) 0 0;
  padding: 0;
  list-style: none;
  font-size: var(--fs-xs);
  color: var(--text-2);
}
</style>
