<script setup lang="ts">
import { ref } from 'vue'
import NebulaGlassMenu from '../../src/components/NebulaGlassMenu.vue'
import NebulaDatePicker from '../../src/components/NebulaDatePicker.vue'
import NebulaDialog from '../../src/components/NebulaDialog.vue'
import NebulaFloatingWindow from '../../src/components/NebulaFloatingWindow.vue'
import NebulaDateRangePicker from '../../src/components/NebulaDateRangePicker.vue'
import NebulaDateTimePicker from '../../src/components/NebulaDateTimePicker.vue'
import NebulaSelect from '../../src/components/NebulaSelect.vue'
import { openMenu } from '../../src/stores/menu'

const abierto = ref(false)
const arriba = ref(false)
const montado = ref(true)
const flotante = ref(false)
const fondo = ref(0)
const opcion = ref('')
const fecha = ref('2026-03-20')
const opciones = [
  { value: 'a', label: 'Alfa' },
  { value: 'b', label: 'Beta' },
]
function menu(event: MouseEvent): void {
  const caja = (event.currentTarget as HTMLElement).getBoundingClientRect()
  openMenu([{ label: 'Editar' }, { label: 'Duplicar' }], caja.left, caja.bottom, { title: 'Acciones' })
}
</script>

<template>
  <Story id="superposicion" title="Superposicion">
    <Variant id="superposicion-modal" title="modal">
      <div data-testid="story-root" class="story-root">
        <button type="button" @click="fondo++">Fondo {{ fondo }}</button>
        <button type="button" @click="abierto = true">Abrir ventana</button>
        <NebulaDialog v-model="abierto" title="Ventana">
          <NebulaSelect v-model="opcion" label="Opción" :options="opciones" />
          <NebulaDatePicker v-model="fecha" label="Fecha" today="2026-03-20" min="2026-03-15" />
          <button type="button" @click="menu">Menú</button>
          <button type="button" @click="arriba = true">Apilar</button>
        </NebulaDialog>
        <NebulaDialog v-model="arriba" title="Encima"><button type="button">Dentro</button></NebulaDialog>
        <NebulaGlassMenu />
      </div>
    </Variant>
    <Variant id="superposicion-angosto" title="angosto">
      <div data-testid="story-root" class="story-root">
        <div class="ancho"><NebulaSelect v-model="opcion" label="Opción" :options="opciones" /></div>
        <NebulaDateTimePicker label="Entrega" today="2026-03-20" region="mx" />
        <NebulaDateRangePicker label="Periodo" today="2026-03-20" region="mx" />
      </div>
    </Variant>
    <Variant id="superposicion-montado" title="montado">
      <div data-testid="story-root" class="story-root">
        <NebulaDialog v-model="montado" title="Montada"><input aria-label="Nombre" /></NebulaDialog>
      </div>
    </Variant>
    <Variant id="superposicion-flotante" title="flotante">
      <div data-testid="story-root" class="story-root">
        <button type="button" @click="flotante = true">Abrir flotante</button>
        <NebulaFloatingWindow v-model="flotante" title="Flotante" size="sm"><p>Contenido</p></NebulaFloatingWindow>
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  width: 20rem;
  min-height: 16rem;
  padding: var(--sp-6);
  background: var(--bg);
  color: var(--text);
}
.ancho {
  width: 22rem;
}
</style>
