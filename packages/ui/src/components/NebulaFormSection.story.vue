<script setup lang="ts">
import NebulaFormField from './NebulaFormField.vue'
import NebulaFormSection from './NebulaFormSection.vue'

interface Estado {
  id: string
  columns?: 1 | 2 | 3
  showDescription?: boolean
}

const estados: Estado[] = [{ id: 'una' }, { id: 'dos', columns: 2 }, { id: 'tres', columns: 3 }, { id: 'descripcion', columns: 2, showDescription: true }]

const campos = ['Nombre', 'Correo', 'Ciudad']
</script>

<template>
  <Story id="nebulaformsection" title="NebulaFormSection">
    <Variant v-for="estado in estados" :id="`nebulaformsection-${estado.id}`" :key="estado.id" :title="estado.id">
      <div data-testid="story-root" class="story-root">
        <NebulaFormSection
          title="Datos de contacto"
          description="Se usan para enviar avisos de la cuenta."
          :columns="estado.columns"
          :show-description="estado.showDescription"
        >
          <NebulaFormField v-for="campo in campos" :key="campo" v-slot="{ id }" :label="campo">
            <input :id="id" class="control" />
          </NebulaFormField>
        </NebulaFormSection>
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
.control {
  width: 100%;
  min-height: var(--h-control);
  padding: 0 var(--sp-4);
  border: 0;
  border-radius: var(--r-pill);
  background: var(--surface);
  box-shadow: var(--inset), var(--ring-primary);
}
</style>
