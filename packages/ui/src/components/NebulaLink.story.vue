<script setup lang="ts">
import { reactive, ref } from 'vue'
import NebulaProvider from './NebulaProvider.vue'
import NebulaLink from './NebulaLink.vue'

const links: Record<string, { href: string; target?: string; text: string }> = {
  externo: { href: 'https://example.com/ayuda', text: 'Centro de ayuda' },
  'pestana-nueva': { href: 'https://example.com/ayuda', target: '_blank', text: 'Centro de ayuda' },
}
const plain = { href: '#detalle', target: undefined, text: 'Ver detalle' }

const estados = ['default', 'externo', 'pestana-nueva', 'texto', 'hover', 'foco']
const events = ref('')
</script>

<template>
  <Story id="nebulalink" title="NebulaLink">
    <Variant v-for="estado in estados" :id="`nebulalink-${estado}`" :key="estado" :title="estado">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" />
        <p class="story-title">NebulaLink</p>
        <p v-if="estado === 'texto'">Consulta la <NebulaLink href="#politica">política de devoluciones</NebulaLink> antes de confirmar.</p>
        <NebulaLink v-else :href="(links[estado] ?? plain).href" :target="(links[estado] ?? plain).target">{{ (links[estado] ?? plain).text }}</NebulaLink>
        <output data-testid="events">{{ events }}</output>
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  width: min(100vw, 30rem);
  min-height: 10rem;
  padding: var(--sp-6);
  background: var(--bg);
  color: var(--text);
}
output {
  display: block;
  min-height: var(--tap);
}
</style>
