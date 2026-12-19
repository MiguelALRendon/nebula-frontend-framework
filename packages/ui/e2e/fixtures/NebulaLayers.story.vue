<script setup lang="ts">
import { ref } from 'vue'
import NebulaButton from '../../src/components/NebulaButton.vue'
import NebulaDatePicker from '../../src/components/NebulaDatePicker.vue'
import NebulaDialog from '../../src/components/NebulaDialog.vue'
import NebulaProvider from '../../src/components/NebulaProvider.vue'
import NebulaSelect from '../../src/components/NebulaSelect.vue'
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
        <NebulaButton @click="open = true">Abrir ventana</NebulaButton>
        <output data-testid="answer">{{ answer }}</output>
        <NebulaDialog v-model="open" title="Capas">
          <NebulaSelect v-model="choice" label="Opción" :options="options" />
          <NebulaDatePicker v-model="date" label="Fecha" today="2026-03-20" />
          <div v-ctx="actions" class="area" data-testid="area">Clic derecho aquí</div>
          <div class="actions">
            <NebulaButton variant="bordered" @click="notify('info', 'Aviso', 'Sobre la ventana')">Avisar</NebulaButton>
            <NebulaButton variant="bordered" @click="ask">Confirmar</NebulaButton>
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
