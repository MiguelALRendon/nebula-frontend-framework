<script lang="ts">
export interface NebulaFormFieldProps {
  label: string
  id?: string
  hint?: string
  error?: string
  required?: boolean
}
</script>

<script setup lang="ts">
import { computed, useId } from 'vue'
import FieldShell from './internal/FieldShell.vue'
import NebulaIcon from './NebulaIcon.vue'
import { useI18n } from '../utils/i18n'

const props = defineProps<NebulaFormFieldProps>()
const i18n = useI18n()
const generatedId = useId()
const controlId = computed(() => props.id ?? generatedId)
const hintId = computed(() => `${controlId.value}-hint`)
const errorId = computed(() => `${controlId.value}-error`)
const invalid = computed(() => !!props.error)
const describedBy = computed(() => [props.hint && hintId.value, props.error && errorId.value].filter(Boolean).join(' ') || undefined)
</script>

<template>
  <FieldShell
    prefix="ff"
    :box="false"
    :label="label"
    :label-for="controlId"
    :required="required"
    :required-note="i18n.t('nebula.formField.required')"
    :invalid="invalid"
  >
    <slot :id="controlId" :described-by="describedBy" :invalid="invalid" />
    <template #footer>
      <p v-if="hint" :id="hintId" class="n-field-note ff-hint">{{ hint }}</p>
      <p v-if="error" :id="errorId" class="n-field-note is-error ff-error" role="alert"
        ><NebulaIcon name="warning" :size="16" /><span>{{ error }}</span></p
      >
    </template>
  </FieldShell>
</template>
