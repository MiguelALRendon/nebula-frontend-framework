<script setup lang="ts">
import { reactive } from 'vue'
import NebulaForm from './NebulaForm.vue'
import type { FormError, FormModel, FormSchema } from './NebulaForm.types'

const paises = [
  { value: 'mx', label: 'México' },
  { value: 'us', label: 'Estados Unidos' },
  { value: 'ca', label: 'Canadá' },
]

const simple: FormSchema = {
  sections: [
    {
      id: 'datos',
      title: 'Datos generales',
      fields: [
        { name: 'nombre', label: 'Nombre', control: 'text', required: true, hint: 'Como aparece en la identificación oficial.' },
        { name: 'correo', label: 'Correo', control: 'email' },
        { name: 'importe', label: 'Importe', control: 'number' },
        { name: 'notas', label: 'Notas', control: 'textarea', rules: { maxLength: 200 } },
      ],
    },
  ],
}

const secciones: FormSchema = {
  sections: [
    { id: 'datos', title: 'Datos generales', fields: [{ name: 'nombre', label: 'Nombre', control: 'text', required: true }] },
    {
      id: 'contrato',
      title: 'Contrato',
      columns: 3,
      fields: [
        { name: 'pais', label: 'País', control: 'select', options: paises },
        { name: 'inicio', label: 'Inicio', control: 'date' },
        { name: 'importe', label: 'Importe', control: 'number' },
        { name: 'acepta', label: 'Acepta los términos', control: 'checkbox', required: true },
        { name: 'activo', label: 'Activo', control: 'switch' },
      ],
    },
  ],
}

const lleno: FormModel = { nombre: 'Ana Ruiz', pais: 'mx', inicio: '2026-03-15', importe: 1234.5, acepta: true, activo: false }

const estados = [
  { id: 'simple', schema: simple },
  { id: 'secciones', schema: secciones },
  { id: 'errores', schema: secciones, enviar: true },
  { id: 'solo-lectura', schema: secciones, model: lleno, readonly: true },
  { id: 'sin-saneo', schema: simple, sanitize: false },
  { id: 'acciones', schema: simple, actions: true },
]

const registros = reactive<Record<string, string[]>>({})
const anota = (id: string, evento: string): void => {
  registros[id] = [...(registros[id] ?? []), evento]
}
const envio = (id: string, model: FormModel): void => anota(id, `submit ${JSON.stringify(model)}`)
const invalido = (id: string, errors: FormError[]): void => anota(id, `invalid ${errors.map((error) => error.name).join(',')}`)

const vSubmit = {
  mounted: (form: HTMLFormElement, { value }: { value?: boolean }): void => {
    if (value) form.requestSubmit()
  },
}
</script>

<template>
  <Story id="nebulaform" title="NebulaForm">
    <Variant v-for="estado in estados" :id="`nebulaform-${estado.id}`" :key="estado.id" :title="estado.id">
      <div data-testid="story-root" class="story-root">
        <NebulaForm
          v-submit="estado.enviar"
          label="Alta de cliente"
          :schema="estado.schema"
          :model-value="estado.model"
          :sanitize="estado.sanitize ?? true"
          :readonly="estado.readonly"
          :show-actions="estado.actions"
          @submit="envio(estado.id, $event)"
          @invalid="invalido(estado.id, $event)"
          @cancel="anota(estado.id, 'cancel')"
        />
        <ul data-testid="event-log" class="event-log">
          <li v-for="(entrada, indice) in registros[estado.id] ?? []" :key="indice">{{ entrada }}</li>
        </ul>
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
.event-log {
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: var(--fs-xs);
  color: var(--text-2);
  overflow-wrap: anywhere;
}
</style>
