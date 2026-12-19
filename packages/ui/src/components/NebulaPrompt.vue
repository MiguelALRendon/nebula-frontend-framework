<script setup lang="ts">
import { ref, useId, useTemplateRef, watch } from 'vue'
import NebulaButton from './NebulaButton.vue'
import NebulaDialog from './NebulaDialog.vue'
import NebulaField from './NebulaField.vue'
import { useI18n } from '../utils/i18n'
import { useDialogHost } from '../utils/useDialogHost'

const i18n = useI18n()
const formId = useId()
const { shown, open, answer } = useDialogHost('prompt')
const field = useTemplateRef<HTMLElement>('field')
const value = ref('')
const error = ref('')

watch(shown, (entry) => {
  value.value = entry?.options.defaultValue ?? ''
  error.value = ''
})

const focusInput = () => field.value?.querySelector('input')?.focus()

function rejection(): string | null {
  try {
    return shown.value?.options.validate?.(value.value) ?? null
  } catch {
    return i18n.t('nebula.prompt.invalid')
  }
}

function submit(): void {
  error.value = rejection() ?? ''
  if (!error.value) answer(value.value)
}
</script>

<template>
  <NebulaDialog v-if="shown" :key="shown.id" :model-value="open" :title="shown.options.title" size="sm" @update:model-value="answer(null)">
    <form :id="formId" novalidate @submit.prevent="submit">
      <div ref="field" data-autofocus tabindex="-1" @focus="focusInput">
        <NebulaField v-model="value" :label="shown.options.label ?? shown.options.title" :error="error" />
      </div>
    </form>
    <template #footer>
      <NebulaButton class="cancel" variant="bordered" @click="answer(null)">{{ i18n.t('nebula.prompt.cancel') }}</NebulaButton>
      <NebulaButton class="accept" type="submit" :form="formId">{{ i18n.t('nebula.prompt.accept') }}</NebulaButton>
    </template>
  </NebulaDialog>
</template>
