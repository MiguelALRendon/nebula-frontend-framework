<script setup lang="ts">
import { onBeforeUnmount, reactive, ref, useTemplateRef } from 'vue'
import {
  NebulaButton,
  NebulaCard,
  NebulaSelect,
  NebulaSwitch,
  NebulaForm,
  NebulaFormSection,
  NebulaFormField,
  NebulaReadonlyField,
  NebulaFormActions,
  NebulaAutosaveIndicator,
  notify,
  type AutosaveStatus,
  type FormError,
  type FormSchema,
} from '@miguelalrendon/ui'
import { NOW, TODAY_ISO } from '@/data/clock'

const schema: FormSchema = {
  sections: [
    {
      id: 'general',
      title: 'Datos generales',
      columns: 2,
      fields: [
        { name: 'name', label: 'Nombre del contacto', control: 'text', required: true, rules: { minLength: 3 } },
        { name: 'email', label: 'Correo', control: 'email', required: true },
        {
          name: 'channel',
          label: 'Canal preferido',
          control: 'select',
          options: [
            { value: 'mail', label: 'Correo' },
            { value: 'phone', label: 'Teléfono' },
          ],
        },
        { name: 'phone', label: 'Teléfono', control: 'text', required: true, visibleWhen: (model) => model.channel === 'phone' },
        { name: 'since', label: 'Cliente desde', control: 'date' },
        { name: 'seats', label: 'Licencias', control: 'number', rules: { min: 1, max: 500 } },
      ],
    },
    {
      id: 'extra',
      title: 'Preferencias',
      fields: [
        { name: 'notes', label: 'Notas', control: 'textarea', rules: { maxLength: 200 } },
        { name: 'news', label: 'Recibir novedades', control: 'switch' },
        { name: 'terms', label: 'Acepto las condiciones', control: 'checkbox', required: true },
      ],
    },
  ],
}

const model = ref<Record<string, unknown>>({ name: 'Mariana Torres', email: 'mariana@ejemplo.com', channel: 'mail', since: TODAY_ISO, seats: 12 })
const form = useTemplateRef('form')
const readonly = ref(false)
const saving = ref(false)
const loose = ref(false)
const piece = reactive({ role: 'edit', dirty: true, status: 'saved' as AutosaveStatus })
const roles = [
  { value: 'edit', label: 'Edición' },
  { value: 'read', label: 'Lectura' },
]
let timer: ReturnType<typeof setTimeout> | undefined
let autosave: ReturnType<typeof setTimeout> | undefined

onBeforeUnmount(() => {
  clearTimeout(timer)
  clearTimeout(autosave)
})

function saved() {
  saving.value = false
  form.value?.markPristine()
  notify('success', 'Formulario guardado')
}
function submit() {
  saving.value = true
  timer = setTimeout(saved, 600)
}
function invalid(errors: FormError[]) {
  notify('error', 'Revisa el formulario', `${errors.length} campos con error.`)
}
function cancel() {
  notify('info', 'Cambios descartados')
}
function finishAutosave() {
  piece.status = 'saved'
  piece.dirty = false
}
function simulateAutosave() {
  piece.status = 'saving'
  clearTimeout(autosave)
  autosave = setTimeout(finishAutosave, 700)
}
function failAutosave() {
  piece.status = 'error'
}
function chooseRole(value: string) {
  piece.role = value
  piece.dirty = true
}
</script>

<template>
  <div class="kit-family">
    <NebulaCard title="Formulario declarativo">
      <div class="span-all stack">
        <div class="inline">
          <span class="inline"><NebulaSwitch v-model="readonly" label="Solo lectura" /><span aria-hidden="true">Solo lectura</span></span>
          <span class="inline"><NebulaSwitch v-model="loose" label="Barra de acciones suelta" /><span aria-hidden="true">Barra de acciones suelta</span></span>
        </div>
        <NebulaForm
          ref="form"
          v-model="model"
          label="Contacto de ejemplo"
          :schema="schema"
          :readonly="readonly"
          :saving="saving"
          :show-actions="!loose"
          @submit="submit"
          @invalid="invalid"
          @cancel="cancel"
        />
      </div>
    </NebulaCard>
    <NebulaCard title="Piezas sueltas">
      <div class="span-all stack">
        <NebulaFormSection title="Sección con campos" :columns="2">
          <NebulaFormField v-slot="{ id, describedBy, invalid: wrong }" label="Permiso" hint="Envuelve cualquier control.">
            <NebulaSelect :id="id" :described-by="describedBy" :invalid="wrong" :options="roles" :model-value="piece.role" @update:model-value="chooseRole" />
          </NebulaFormField>
          <NebulaReadonlyField label="Última revisión" :value="NOW" />
        </NebulaFormSection>
        <div class="inline">
          <NebulaButton variant="bordered" icon="save" @click="simulateAutosave">Simular autoguardado</NebulaButton>
          <NebulaButton variant="bordered" icon="warning" @click="failAutosave">Simular fallo</NebulaButton>
          <NebulaAutosaveIndicator :status="piece.status" :saved-at="NOW" @retry="simulateAutosave" />
        </div>
        <NebulaFormActions v-if="loose" :dirty="piece.dirty" :saving="piece.status === 'saving'" @save="simulateAutosave" @cancel="cancel" />
      </div>
    </NebulaCard>
  </div>
</template>

<style scoped src="./kit.css"></style>
