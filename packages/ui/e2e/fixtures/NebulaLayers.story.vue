<script setup lang="ts">
import { ref } from 'vue'
import NButton from '../../src/components/NButton.vue'
import NDatePicker from '../../src/components/NDatePicker.vue'
import NebulaDialog from '../../src/components/NebulaDialog.vue'
import NebulaProvider from '../../src/components/NebulaProvider.vue'
import NSelect from '../../src/components/NSelect.vue'
import { confirm } from '../../src/stores/dialogs'
import { notify } from '../../src/stores/toasts'
import { vCtx } from '../../src/utils/ctx'

const open = ref(false)
const choice = ref('')
const date = ref('2026-03-20')
const answer = ref('')
const options = [
  { value: 'a', label: 'Alfa' },
  { value: 'b', label: 'Beta' },
]
const actions = () => [{ label: 'Editar' }, { label: 'Duplicar' }]

const ask = async () => (answer.value = String(await confirm({ title: '¿Continuar?', message: 'Confirma sobre la ventana.' })))
</script>

<template>
  <Story id="nebulalayers" title="NebulaLayers">
    <Variant id="nebulalayers-reposo" title="reposo">
      <div data-testid="story-root" class="story-root">
        <NebulaProvider :ambient="false" />
        <NButton @click="open = true">Abrir ventana</NButton>
        <output data-testid="answer">{{ answer }}</output>
        <NebulaDialog v-model="open" title="Capas">
          <NSelect v-model="choice" label="Opción" :options="options" />
          <NDatePicker v-model="date" label="Fecha" today="2026-03-20" />
          <div v-ctx="actions" class="area" data-testid="area">Clic derecho aquí</div>
          <div class="actions">
            <NButton variant="bordered" @click="notify('info', 'Aviso', 'Sobre la ventana')">Avisar</NButton>
            <NButton variant="bordered" @click="ask">Confirmar</NButton>
          </div>
        </NebulaDialog>
      </div>
    </Variant>
  </Story>
</template>

<style scoped>
.story-root {
  width: min(100vw, 30rem);
  min-height: 20rem;
  padding: var(--sp-6);
  background: var(--bg);
  color: var(--text);
}
.area {
  margin-block: var(--sp-3);
  padding: var(--sp-5);
  border-radius: var(--r-md);
  background: var(--card);
  box-shadow: var(--card-shadow);
  text-align: center;
}
.actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp-3);
}
</style>
