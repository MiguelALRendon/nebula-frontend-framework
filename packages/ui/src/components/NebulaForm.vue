<script lang="ts">
import type { FormError, FormFieldDef, FormModel, FormSchema } from './NebulaForm.types'

export interface NebulaFormProps {
  label: string
  schema?: FormSchema
  modelValue?: Record<string, unknown>
  sanitize?: boolean
  readonly?: boolean
  showActions?: boolean
  saving?: boolean
}
</script>

<script setup lang="ts">
import { computed, nextTick, ref, useId, useTemplateRef, watch } from 'vue'
import NebulaCheckbox from './NebulaCheckbox.vue'
import NebulaDatePicker from './NebulaDatePicker.vue'
import NebulaField from './NebulaField.vue'
import NebulaIcon from './NebulaIcon.vue'
import NebulaSelect from './NebulaSelect.vue'
import NebulaSwitch from './NebulaSwitch.vue'
import NebulaFormActions from './NebulaFormActions.vue'
import NebulaFormField from './NebulaFormField.vue'
import NebulaFormSection from './NebulaFormSection.vue'
import NebulaReadonlyField from './NebulaReadonlyField.vue'
import { VALIDATES_ON_CHANGE } from './NebulaForm.types'
import { useI18n } from '../utils/i18n'
import { formatNumber } from '../utils/region'
import {
  cloneValue,
  isEqual,
  isRequired,
  isVisible,
  normalizeModel,
  normalizeValue,
  ownValue,
  toDate,
  toNumber,
  validateField,
  type FormMessage,
} from '../utils/form'

const props = withDefaults(defineProps<NebulaFormProps>(), { sanitize: true })
const emit = defineEmits<{
  'update:modelValue': [model: FormModel]
  submit: [model: FormModel]
  cancel: []
  invalid: [errors: FormError[]]
}>()

const i18n = useI18n()
const formId = useId()
const form = useTemplateRef<HTMLFormElement>('form')
const draft = ref<FormModel>({})
watch(
  () => props.modelValue,
  (model) => {
    draft.value = cloneValue(model ?? {})
  },
  { immediate: true, deep: true },
)
const pristine = ref<FormModel>(cloneValue(draft.value))
const errors = ref(new Map<string, FormMessage>())
const attempted = ref(false)

const sections = computed(() => props.schema?.sections ?? [])
const fields = computed(() => sections.value.flatMap((section) => section.fields))
const visibleSections = computed(() =>
  sections.value.map((section) => ({ ...section, fields: section.fields.filter((field) => isVisible(field, draft.value)) })),
)
const comparable = (model: FormModel) => normalizeModel(model, fields.value, props.sanitize)
const dirty = computed(() => !isEqual(comparable(draft.value), comparable(pristine.value)))

function messageOf(message: FormMessage): string {
  if ('text' in message) return message.text
  const params = 'params' in message ? Object.entries(message.params).map(([name, value]) => [name, formatNumber(value)]) : []
  const key = message.key === 'number' ? 'nebula.numeric.invalid' : `nebula.form.${message.key}`
  return i18n.t(key, Object.fromEntries(params))
}
function errorText(name: string) {
  const message = errors.value.get(name)
  return message && messageOf(message)
}
const errorList = computed<FormError[]>(() =>
  visibleSections.value
    .flatMap((section) => section.fields)
    .flatMap((field) => {
      const message = errorText(field.name)
      return message ? [{ name: field.name, label: field.label, message }] : []
    }),
)
const summaryTitle = computed(() =>
  i18n.t(errorList.value.length === 1 ? 'nebula.form.errorsOne' : 'nebula.form.errorsMany', { count: errorList.value.length }),
)

const controlId = (name: string) => `${formId}-${encodeURIComponent(name)}`
const controlOf = (name: string) => form.value?.querySelector<HTMLInputElement>(`[id="${controlId(name)}"]`)
const focusControl = (name: string) => controlOf(name)?.focus()
const publish = () => emit('update:modelValue', cloneValue(draft.value))
const textOf = (name: string) => ownValue(draft.value, name) as string | undefined
const isChecked = (name: string) => !!ownValue(draft.value, name)
const hasBadInput = (field: FormFieldDef) => field.control === 'number' && !!controlOf(field.name)?.validity.badInput

function problemOf(field: FormFieldDef): FormMessage | undefined {
  return hasBadInput(field) ? { key: 'number' } : validateField(field, ownValue(draft.value, field.name), draft.value)
}
function check(field: FormFieldDef) {
  const message = problemOf(field)
  if (message) errors.value.set(field.name, message)
  else errors.value.delete(field.name)
}
function setValue(field: FormFieldDef, value: unknown) {
  draft.value[field.name] = value
  publish()
  if (VALIDATES_ON_CHANGE.includes(field.control)) check(field)
}
function leave(field: FormFieldDef) {
  draft.value[field.name] = normalizeValue(field, ownValue(draft.value, field.name), props.sanitize)
  publish()
  check(field)
}

function submit() {
  if (props.readonly || props.saving) return
  draft.value = normalizeModel(draft.value, fields.value, props.sanitize)
  publish()
  errors.value = new Map(
    fields.value
      .filter((field) => isVisible(field, draft.value))
      .flatMap((field): [string, FormMessage][] => {
        const message = problemOf(field)
        return message ? [[field.name, message]] : []
      }),
  )
  const invalid = errorList.value
  attempted.value = invalid.length > 0
  if (!attempted.value) return emit('submit', cloneValue(draft.value))
  emit('invalid', invalid)
  void nextTick(() => focusControl(invalid[0].name))
}

const save = () => form.value!.requestSubmit()
function clearErrors() {
  errors.value = new Map()
  attempted.value = false
}
function markPristine() {
  pristine.value = cloneValue(draft.value)
  clearErrors()
}
function cancel() {
  for (const field of fields.value.filter(hasBadInput)) controlOf(field.name)!.value = ''
  draft.value = cloneValue(pristine.value)
  clearErrors()
  publish()
  emit('cancel')
}

function readonlyValue(field: FormFieldDef): string | number | Date | undefined {
  const value = ownValue(draft.value, field.name)
  switch (field.control) {
    case 'checkbox':
    case 'switch':
      return i18n.t(value ? 'nebula.form.yes' : 'nebula.form.no')
    case 'number':
      return toNumber(value)
    case 'date':
      return toDate(value)
    case 'select':
      return field.options?.find((option) => option.value === value)?.label ?? textOf(field.name)
    default:
      return textOf(field.name)
  }
}

defineExpose({ markPristine })
</script>

<template>
  <form ref="form" class="n-form" :aria-label="label" novalidate @submit.prevent="submit">
    <div v-if="attempted && errorList.length && !readonly" class="nf-summary" role="alert">
      <p class="nf-summary-title"
        ><NebulaIcon name="warning" :size="16" /><span>{{ summaryTitle }}</span></p
      >
      <ul class="nf-summary-list">
        <li v-for="error in errorList" :key="error.name">
          <a class="nf-summary-link" :href="`#${controlId(error.name)}`" @click.prevent="focusControl(error.name)">{{ error.label }}: {{ error.message }}</a>
        </li>
      </ul>
    </div>
    <NebulaFormSection
      v-for="section in visibleSections"
      :key="section.id"
      :title="section.title"
      :description="section.description"
      :show-description="section.showDescription"
      :columns="section.columns"
    >
      <template v-for="field in section.fields" :key="field.name">
        <NebulaReadonlyField v-if="readonly" :label="field.label" :value="readonlyValue(field)" />
        <NebulaFormField
          v-else
          :id="controlId(field.name)"
          v-slot="{ id, describedBy, invalid }"
          :label="field.label"
          :hint="field.hint"
          :required="isRequired(field)"
          :error="errorText(field.name)"
        >
          <NebulaSelect
            v-if="field.control === 'select'"
            :id="id"
            :described-by="describedBy"
            :invalid="invalid"
            :options="field.options ?? []"
            :model-value="textOf(field.name)"
            @update:model-value="setValue(field, $event)"
          />
          <NebulaDatePicker
            v-else-if="field.control === 'date'"
            :id="id"
            :described-by="describedBy"
            :invalid="invalid"
            :model-value="textOf(field.name)"
            @update:model-value="setValue(field, $event)"
            @blur="leave(field)"
          />
          <NebulaCheckbox
            v-else-if="field.control === 'checkbox'"
            :id="id"
            :label="field.label"
            :aria-describedby="describedBy"
            :aria-invalid="invalid || undefined"
            :aria-required="isRequired(field) || undefined"
            :model-value="isChecked(field.name)"
            @update:model-value="setValue(field, $event)"
          />
          <NebulaSwitch
            v-else-if="field.control === 'switch'"
            :id="id"
            :label="field.label"
            :aria-describedby="describedBy"
            :aria-invalid="invalid || undefined"
            :aria-required="isRequired(field) || undefined"
            :model-value="isChecked(field.name)"
            @update:model-value="setValue(field, $event)"
          />
          <NebulaField
            v-else
            :id="id"
            :class="{ 'nf-number': field.control === 'number' }"
            :type="field.control"
            :described-by="describedBy"
            :invalid="invalid"
            :required="isRequired(field)"
            :model-value="textOf(field.name)"
            @update:model-value="setValue(field, $event)"
            @blur="leave(field)"
          />
        </NebulaFormField>
      </template>
    </NebulaFormSection>
    <slot />
    <button type="submit" hidden />
    <NebulaFormActions v-if="showActions && !readonly" :dirty="dirty" :saving="saving" @save="save" @cancel="cancel" />
  </form>
</template>

<style scoped>
.n-form {
  display: flex;
  flex-direction: column;
  gap: var(--sp-6);
  min-width: 0;
}
.nf-summary {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2);
  padding: var(--sp-3) var(--sp-4);
  border-radius: var(--r-md);
  background: var(--error-bg);
  color: var(--error-fg);
}
.nf-summary-title {
  display: flex;
  align-items: center;
  gap: var(--sp-2);
  margin: 0;
  font-weight: var(--fw-strong);
}
.nf-summary-title .n-icon {
  flex: none;
  color: var(--error-ic);
}
.nf-summary-list {
  margin: 0;
  padding: 0;
  list-style: none;
}
.nf-summary-link {
  display: inline-flex;
  align-items: center;
  min-height: var(--tap);
  color: inherit;
  text-decoration: underline;
  overflow-wrap: anywhere;
}
.n-form :deep(.nf-number input) {
  text-align: right;
  font-variant-numeric: tabular-nums;
}
</style>
