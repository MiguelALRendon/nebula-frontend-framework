<script setup lang="ts">
import { TODAY_ISO } from '@/data/clock'
import { computed, reactive, ref } from 'vue'
import { NButton, NCard, NField, NDatePicker, NSelect, NSwitch, NObjectPicker, NBadge, notify } from '@nebula/ui'
import { projects, projectById, clients, users, statusMeta, type ProjectStatus, type Project } from '@/data/mock'
import { openProject } from '@/stores/projectTabs'
import { closeTab } from '@/stores/workspace'

const props = defineProps<{ id?: string; tabId?: string }>()
const editing = computed(() => (props.id ? projectById(props.id) : undefined))
const f = reactive({
  name: editing.value?.name ?? '',
  client: editing.value?.client ?? '',
  status: (editing.value?.status ?? 'planificacion') as string,
  priority: editing.value?.priority ?? 'Media',
  budget: String(editing.value?.budget ?? ''),
  start: editing.value?.start ?? '',
  due: editing.value?.due ?? '',
  progress: String(editing.value?.progress ?? 0),
  owner: editing.value ? [editing.value.owners[0]] : ([] as string[]),
  team: editing.value ? editing.value.owners.slice(1) : ([] as string[]),
  related: [] as string[],
  description: editing.value?.description ?? '',
  notify: true,
})
const touched = reactive<Record<string, boolean>>({})
const submitting = ref(false)
const submitted = ref(false)

const rules: Record<string, () => string> = {
  name: () =>
    !f.name.trim() ? 'El nombre del proyecto es obligatorio.' : f.name.trim().length < 5 ? 'Usa al menos 5 caracteres para que sea reconocible.' : '',
  client: () => (f.client ? '' : 'Selecciona el cliente al que pertenece.'),
  budget: () => (f.budget === '' ? 'Indica el presupuesto estimado.' : Number(f.budget) <= 0 ? 'El presupuesto debe ser mayor que cero.' : ''),
  start: () => (f.start ? '' : 'Elige la fecha de inicio.'),
  due: () => (!f.due ? 'Elige la fecha límite.' : f.start && f.due < f.start ? 'La fecha límite no puede ser anterior al inicio.' : ''),
  progress: () => (Number(f.progress) < 0 || Number(f.progress) > 100 ? 'El progreso debe estar entre 0 y 100.' : ''),
  owner: () => (f.owner.length ? '' : 'Asigna un responsable principal.'),
  description: () => (f.description.trim().length < 20 ? `Describe el alcance con al menos 20 caracteres (${f.description.trim().length}/20).` : ''),
}
const err = (k: string) => (touched[k] || submitted.value ? rules[k]() : '')
const ok = (k: string) => (touched[k] && !rules[k]() ? 'Se ve bien' : '')
const blur = (k: string) => (touched[k] = true)
const invalid = computed(() => Object.keys(rules).filter((k) => rules[k]()))

const clientOpts = clients.map((c) => ({ value: c.id, label: c.name, hint: `${c.sector} · ${c.city}` }))
const statusOpts = Object.entries(statusMeta).map(([value, m]) => ({ value, label: m.label, icon: m.icon }))
const prioOpts = ['Alta', 'Media', 'Baja'].map((v) => ({ value: v, label: v }))
const userItems = users.map((u) => ({ id: u.id, title: u.name, sub: u.role, avatar: { name: u.name, hue: u.hue } }))
const projectItems = computed(() =>
  projects.filter((p) => p.id !== props.id).map((p) => ({ id: p.id, title: p.name, sub: clients.find((c) => c.id === p.client)?.name, meta: p.id })),
)

function submit() {
  submitted.value = true
  if (invalid.value.length) {
    notify('error', 'Revisa el formulario', `${invalid.value.length} campo(s) necesitan atención.`)
    document.querySelector<HTMLElement>(`[data-pane="${props.tabId}"] [aria-invalid="true"]`)?.focus()
    return
  }
  submitting.value = true
  window.setTimeout(() => {
    submitting.value = false
    const owners = [...new Set([...f.owner, ...f.team])]
    if (editing.value) {
      Object.assign(editing.value, {
        name: f.name.trim(),
        client: f.client,
        status: f.status as ProjectStatus,
        priority: f.priority as Project['priority'],
        budget: Number(f.budget),
        start: f.start,
        due: f.due,
        progress: Number(f.progress),
        owners,
        description: f.description.trim(),
      })
      notify('success', 'Cambios guardados', `«${f.name}» se actualizó correctamente.`)
      const id = editing.value.id
      closeTab(props.tabId!)
      openProject(id)
    } else {
      const id = `PRY-${1065 + projects.length - 23}`
      projects.unshift({
        id,
        name: f.name.trim(),
        client: f.client,
        status: f.status as ProjectStatus,
        priority: f.priority as Project['priority'],
        owners,
        progress: Number(f.progress),
        start: f.start,
        due: f.due,
        budget: Number(f.budget),
        description: f.description.trim(),
        tasks: 0,
      })
      notify('success', 'Proyecto creado', `«${f.name}» ya aparece en la lista.${f.notify ? ' Se notificó al equipo.' : ''}`)
      closeTab(props.tabId!)
      openProject(id)
    }
  }, 1200)
}
</script>

<template>
  <form
    class="page"
    novalidate
    @submit.prevent="submit"
    :data-pane="tabId"
    v-ctx="
      () => ({
        title: editing ? 'Editar ' + editing.id : 'Nuevo proyecto',
        items: [
          { label: editing ? 'Guardar cambios' : 'Crear proyecto', icon: 'save', action: submit },
          { label: 'Cancelar y cerrar', icon: 'close', action: () => closeTab(tabId!) },
        ],
      })
    "
  >
    <div class="page-head enter">
      <div
        ><h2>{{ editing ? 'Editar proyecto' : 'Nuevo proyecto' }}</h2
        ><p>Los campos con <span class="req">*</span> son obligatorios.</p></div
      >
      <div class="tools"
        ><NBadge v-if="submitted && invalid.length" tone="error">{{ invalid.length }} pendientes</NBadge
        ><NBadge v-else-if="submitted" tone="success">Listo para guardar</NBadge
        ><NButton variant="bordered" icon="close" @click="closeTab(tabId!)">Cancelar</NButton
        ><NButton type="submit" icon="save" :loading="submitting">{{ editing ? 'Guardar cambios' : 'Crear proyecto' }}</NButton></div
      >
    </div>

    <div class="grid">
      <div class="s8 stack">
        <NCard title="Datos generales" :columns="2" class="enter" style="--i: 1">
          <div class="span-all"
            ><NField
              v-model="f.name"
              label="Nombre del proyecto"
              required
              placeholder="Ej. Portal de seguimiento de envíos"
              :error="err('name')"
              :success="ok('name')"
              @blur="blur('name')"
          /></div>
          <NSelect
            v-model="f.client"
            label="Cliente"
            required
            :options="clientOpts"
            placeholder="Elegir cliente"
            icon="clients"
            :error="err('client')"
            @update:model-value="blur('client')"
          />
          <NField :model-value="editing ? editing.id : 'Se asigna al crear'" label="Código" disabled mono />
          <NSelect v-model="f.status" label="Estado" :options="statusOpts" />
          <NSelect v-model="f.priority" label="Prioridad" :options="prioOpts" icon="pinned" />
        </NCard>

        <NCard title="Planeación" :columns="3" class="enter" style="--i: 2">
          <NDatePicker v-model="f.start" :today="TODAY_ISO" label="Inicio" required :error="err('start')" @blur="blur('start')" />
          <NDatePicker
            v-model="f.due"
            :today="TODAY_ISO"
            label="Fecha límite"
            required
            :min="f.start || undefined"
            :error="err('due')"
            :success="ok('due')"
            @blur="blur('due')"
          />
          <NField
            v-model="f.progress"
            type="number"
            label="Progreso"
            suffix="%"
            :min="0"
            :max="100"
            :error="err('progress')"
            hint="Entre 0 y 100"
            @blur="blur('progress')"
          />
          <div class="span-all"
            ><NField
              v-model="f.budget"
              type="number"
              label="Presupuesto estimado"
              required
              suffix="MXN"
              icon="wallet"
              placeholder="0"
              :error="err('budget')"
              :success="ok('budget')"
              @blur="blur('budget')"
          /></div>
        </NCard>

        <NCard title="Descripción" class="enter" style="--i: 3">
          <NField
            v-model="f.description"
            type="textarea"
            label="Alcance y objetivos"
            required
            :rows="5"
            placeholder="¿Qué se va a entregar y cómo se medirá el éxito?"
            :error="err('description')"
            :success="ok('description')"
            @blur="blur('description')"
          />
        </NCard>
      </div>

      <div class="s4 stack">
        <NCard title="Personas y relaciones" class="enter" style="--i: 2">
          <NObjectPicker
            v-model="f.owner"
            :items="userItems"
            title="Seleccionar responsable"
            label="Responsable principal"
            icon="user"
            required
            placeholder="Sin responsable"
            :error="err('owner')"
            @update:model-value="blur('owner')"
          />
          <NObjectPicker
            v-model="f.team"
            :items="userItems"
            title="Seleccionar equipo"
            label="Equipo"
            icon="userplus"
            multiple
            placeholder="Nadie asignado aún"
          />
          <NObjectPicker
            v-model="f.related"
            :items="projectItems"
            title="Proyectos relacionados"
            label="Proyectos relacionados"
            icon="layers"
            multiple
            placeholder="Ninguno"
          />
        </NCard>
        <NCard title="Notificaciones" class="enter" style="--i: 3">
          <label class="sw"
            ><span><b>Avisar al equipo</b><small class="faint">Envía un resumen cuando se guarde.</small></span
            ><NSwitch v-model="f.notify" label="Avisar al equipo"
          /></label>
        </NCard>
      </div>
    </div>
  </form>
</template>

<style scoped>
.req {
  color: var(--error-ic);
  font-weight: var(--fw-heavy);
}
.sw {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: var(--sp-4);
}
.sw span {
  display: flex;
  flex-direction: column;
}
</style>
