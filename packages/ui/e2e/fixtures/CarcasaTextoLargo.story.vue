<script setup lang="ts">
import NebulaProvider from '../../src/components/NebulaProvider.vue'
import NebulaSidebar from '../../src/components/NebulaSidebar.vue'
import NebulaTopbar from '../../src/components/NebulaTopbar.vue'
import { openMenu } from '../../src/stores/menu'

const largo = 'Supercalifragilisticoespialidoso'.repeat(3)
const grupos = [{ label: largo, items: [{ id: 'inicio', label: 'Inicio' }] }]
const migas = [{ label: largo }, { label: largo, href: '#destino' }]

function abrir(event: MouseEvent): void {
  const caja = (event.currentTarget as HTMLElement).getBoundingClientRect()
  openMenu([{ label: largo, icon: 'eye' }], caja.left, caja.bottom, { title: largo })
}
</script>

<template>
  <Story id="carcasatextolargo" title="CarcasaTextoLargo">
    <Variant id="carcasatextolargo-barra" title="barra">
      <div data-testid="story-root" class="frame">
        <NebulaSidebar :groups="grupos" />
      </div>
    </Variant>
    <Variant id="carcasatextolargo-superior" title="superior">
      <div data-testid="story-root">
        <NebulaTopbar :crumbs="migas" title="Proyecto" />
      </div>
    </Variant>
    <Variant id="carcasatextolargo-menu" title="menu">
      <div data-testid="story-root" class="frame">
        <NebulaProvider :ambient="false" />
        <button type="button" @click="abrir">Abrir menú</button>
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.frame {
  width: 20rem;
  height: 30rem;
}
</style>
