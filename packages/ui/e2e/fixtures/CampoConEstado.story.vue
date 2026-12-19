<script setup lang="ts">
import NebulaField from '../../src/components/NebulaField.vue'
</script>

<template>
  <Story id="campoconestado" title="CampoConEstado">
    <Variant id="campoconestado-todos" title="todos">
      <div data-testid="story-root" class="story-root">
        <NebulaField model-value="Valor" label="Exito" success="Correcto" />
        <NebulaField model-value="Valor" label="Error" error="Revisa el valor" />
        <NebulaField model-value="Valor" label="Notas" type="textarea" error="Revisa el valor" />
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  display: grid;
  gap: var(--sp-4);
  width: 20rem;
  padding: var(--sp-6);
  background: var(--bg);
  color: var(--text);
}
</style>
