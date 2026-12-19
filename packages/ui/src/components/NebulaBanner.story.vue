<script setup lang="ts">
import NebulaButton from './NebulaButton.vue'
import NebulaBanner from './NebulaBanner.vue'
import NebulaProvider from './NebulaProvider.vue'

const estados = [
  { id: 'success', tone: 'success', text: 'La conciliación terminó sin diferencias.' },
  { id: 'info', tone: 'info', text: 'Habrá mantenimiento el sábado a las 22:00.' },
  { id: 'warning', tone: 'warning', text: 'Tu certificado vence en 5 días.' },
  { id: 'error', tone: 'error', text: 'El servicio de timbrado no responde.' },
  { id: 'fijo', tone: 'info', text: 'Este aviso permanece arriba al desplazar.' },
] as const
</script>

<template>
  <Story id="nebulabanner" title="NebulaBanner">
    <Variant v-for="estado in estados" :id="`nebulabanner-${estado.id}`" :key="estado.id" :title="estado.id">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" />
        <div class="page" tabindex="0" role="region" aria-label="Página de ejemplo">
          <NebulaBanner :tone="estado.tone">
            {{ estado.text }}
            <template #action>
              <NebulaButton size="sm" variant="bordered">Ver detalle</NebulaButton>
            </template>
          </NebulaBanner>
          <template v-if="estado.id === 'fijo'">
            <p v-for="line in 12" :key="line">Renglón {{ line }} del contenido de la página.</p>
          </template>
        </div>
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  width: min(100vw, 32rem);
  padding: var(--sp-6);
  background: var(--bg);
  color: var(--text);
}
.page {
  max-height: 14rem;
  overflow: auto;
}
</style>
