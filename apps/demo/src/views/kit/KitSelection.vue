<script setup lang="ts">
import { computed, onBeforeUnmount, reactive, ref } from 'vue'
import {
  NebulaCard,
  NebulaCombobox,
  NebulaMultiSelect,
  NebulaTagInput,
  NebulaCascader,
  NebulaRating,
  NebulaOtpInput,
  NebulaFileUpload,
  notify,
  type ComboboxOption,
  type UploadFile,
  type UploadRejection,
} from '@miguelalrendon/ui'
import { clientOptions, peopleOptions, places } from '@/data/kit'

const value = reactive({
  client: null as string | null,
  people: [] as string[],
  tags: ['urgente', 'facturación'],
  place: [] as string[],
  stars: 3,
  level: 2,
  code: '',
})
const created = ref<ComboboxOption[]>([])
const query = ref('')
const loading = ref(false)
const clientMatches = computed(() => [...clientOptions, ...created.value].filter((option) => option.label.toLowerCase().includes(query.value.toLowerCase())))
let pending: ReturnType<typeof setTimeout> | undefined

function settle() {
  loading.value = false
}
function search(text: string) {
  query.value = text
  loading.value = true
  clearTimeout(pending)
  pending = setTimeout(settle, 300)
}
function create(text: string) {
  created.value.push({ value: text, label: text, hint: 'Nuevo' })
  value.client = text
}

const files = ref<UploadFile[]>([
  { id: 'a', name: 'contrato-marco.pdf', size: 482_000, status: 'completado' },
  { id: 'b', name: 'anexo-tecnico.docx', size: 96_000, status: 'fallido', error: 'Se perdió la conexión.' },
])
let uploaded = 0

function advance() {
  for (const file of files.value.filter((entry) => entry.status === 'subiendo')) {
    file.progress = Math.min(100, (file.progress ?? 0) + 10)
    if (file.progress === 100) file.status = 'completado'
  }
}
const ticker = setInterval(advance, 300)
onBeforeUnmount(() => {
  clearInterval(ticker)
  clearTimeout(pending)
})

function addFiles(selected: File[]) {
  files.value.push(...selected.map((file) => ({ id: `n${++uploaded}`, name: file.name, size: file.size, status: 'subiendo' as const, progress: 0 })))
}
function removeFile(id: string) {
  files.value = files.value.filter((file) => file.id !== id)
}
function retryFile(id: string) {
  files.value = files.value.map((file) => (file.id === id ? { ...file, status: 'subiendo', progress: 0, error: undefined } : file))
}
function rejected(rejection: UploadRejection) {
  notify('warning', 'Archivo rechazado', rejection.file.name)
}
function verified(code: string) {
  notify('success', 'Código completo', code)
}
</script>

<template>
  <div class="kit-family">
    <NebulaCard title="Selectores" :columns="2">
      <NebulaCombobox
        v-model="value.client"
        label="Cliente"
        placeholder="Escribe para buscar"
        :options="clientMatches"
        :loading="loading"
        creatable
        @search="search"
        @create="create"
      />
      <NebulaMultiSelect v-model="value.people" label="Responsables" :options="peopleOptions" searchable :max="3" hint="Hasta tres personas." />
      <NebulaTagInput v-model="value.tags" label="Etiquetas" :max="6" hint="Confirma con Enter o coma." />
      <NebulaCascader v-model="value.place" label="Ubicación" :options="places" />
    </NebulaCard>
    <NebulaCard title="Valoración y verificación" :columns="2">
      <div class="stack">
        <NebulaRating v-model="value.stars" label="Satisfacción" clearable />
        <NebulaRating v-model="value.level" label="Prioridad" mode="levels" :max="3" :level-labels="['Baja', 'Media', 'Alta']" />
      </div>
      <NebulaOtpInput v-model="value.code" label="Código de verificación" @complete="verified" />
    </NebulaCard>
    <NebulaCard title="Carga de archivos">
      <div class="span-all">
        <NebulaFileUpload
          label="Adjuntos"
          :files="files"
          :accept="['.pdf', '.docx', '.png']"
          :max-size="2_000_000"
          :max-files="5"
          multiple
          drag-drop
          show-progress
          @select="addFiles"
          @remove="removeFile"
          @cancel="removeFile"
          @retry="retryFile"
          @reject="rejected"
        />
      </div>
    </NebulaCard>
  </div>
</template>

<style scoped src="./kit.css"></style>
