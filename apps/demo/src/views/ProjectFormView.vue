<script setup lang="ts">
import { TODAY_ISO } from '@/data/clock'
import { computed, nextTick, reactive, ref } from 'vue'
import {
  NebulaButton,
  NebulaCard,
  NebulaField,
  NebulaDatePicker,
  NebulaSelect,
  NebulaSwitch,
  NebulaObjectPicker,
  NebulaBadge,
  NebulaForm,
  NebulaFormSection,
  NebulaFormField,
  notify,
} from '@miguelalrendon/ui'
import { projects, projectById, clients, users, statusMeta, PROJECT_NAME_MAX, type ProjectStatus, type Project } from '@/data/mock'
import { openProject } from '@/stores/projectTabs'
import { closeTab } from '@/stores/workspace'
import { currencyCode, fmtCount, t } from '@/utils/format'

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

function nameError() {
  const { length } = f.name.trim()
  if (!length) return 'El nombre del proyecto es obligatorio.'
  if (length < 5) return t('demo.val.minNameChars', { n: fmtCount(5) })
  return length > PROJECT_NAME_MAX ? t('demo.val.maxNameChars', { n: fmtCount(PROJECT_NAME_MAX) }) : ''
}

const rules: Record<string, () => string> = {
  name: nameError,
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
    void nextTick(() => document.querySelector<HTMLElement>(`[data-pane="${props.tabId}"] [aria-invalid="true"]`)?.focus())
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
  <NebulaForm
    class="page"
    :label="editing ? 'Editar proyecto' : 'Nuevo proyecto'"
    @submit="submit"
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
        ><NebulaBadge v-if="submitted && invalid.length" tone="error">{{ invalid.length }} pendientes</NebulaBadge
        ><NebulaBadge v-else-if="submitted" tone="success">Listo para guardar</NebulaBadge
        ><NebulaButton variant="bordered" icon="close" @click="closeTab(tabId!)">Cancelar</NebulaButton
        ><NebulaButton type="submit" icon="save" :loading="submitting">{{ editing ? 'Guardar cambios' : 'Crear proyecto' }}</NebulaButton></div
      >
    </div>

    <div class="grid">
      <div class="s8 stack">
        <NebulaCard class="enter" style="--i: 1">
          <NebulaFormSection title="Datos generales" :columns="2">
            <div class="span-all"
              ><NebulaFormField v-slot="{ id: controlId, describedBy, invalid: wrong }" label="Nombre del proyecto" required :error="err('name')"
                ><NebulaField
                  :id="controlId"
                  v-model="f.name"
                  :described-by="describedBy"
                  :invalid="wrong"
                  required
                  placeholder="Ej. Portal de seguimiento de envíos"
                  :success="ok('name')"
                  @blur="blur('name')" /></NebulaFormField
            ></div>
            <NebulaFormField v-slot="{ id: controlId, describedBy, invalid: wrong }" label="Cliente" required :error="err('client')">
              <NebulaSelect
                :id="controlId"
                v-model="f.client"
                :described-by="describedBy"
                :invalid="wrong"
                required
                :options="clientOpts"
                placeholder="Elegir cliente"
                icon="clients"
                @update:model-value="blur('client')"
              />
            </NebulaFormField>
            <NebulaFormField v-slot="{ id: controlId }" label="Código">
              <NebulaField :id="controlId" :model-value="editing ? editing.id : 'Se asigna al crear'" disabled mono />
            </NebulaFormField>
            <NebulaFormField v-slot="{ id: controlId }" label="Estado">
              <NebulaSelect :id="controlId" v-model="f.status" :options="statusOpts" />
            </NebulaFormField>
            <NebulaFormField v-slot="{ id: controlId }" label="Prioridad">
              <NebulaSelect :id="controlId" v-model="f.priority" :options="prioOpts" icon="pinned" />
            </NebulaFormField>
          </NebulaFormSection>
        </NebulaCard>

        <NebulaCard class="enter" style="--i: 2">
          <NebulaFormSection title="Planeación" :columns="3">
            <NebulaFormField v-slot="{ id: controlId, describedBy, invalid: wrong }" label="Inicio" required :error="err('start')">
              <NebulaDatePicker
                :id="controlId"
                v-model="f.start"
                :described-by="describedBy"
                :invalid="wrong"
                :today="TODAY_ISO"
                required
                @blur="blur('start')"
              />
            </NebulaFormField>
            <NebulaFormField v-slot="{ id: controlId, describedBy, invalid: wrong }" label="Fecha límite" required :error="err('due')">
              <NebulaDatePicker
                :id="controlId"
                v-model="f.due"
                :described-by="describedBy"
                :invalid="wrong"
                :today="TODAY_ISO"
                required
                :min="f.start || undefined"
                :success="ok('due')"
                @blur="blur('due')"
              />
            </NebulaFormField>
            <NebulaFormField
              v-slot="{ id: controlId, describedBy, invalid: wrong }"
              label="Progreso"
              :hint="t('demo.val.between', { min: fmtCount(0), max: fmtCount(100) })"
              :error="err('progress')"
            >
              <NebulaField
                :id="controlId"
                v-model="f.progress"
                :described-by="describedBy"
                :invalid="wrong"
                type="number"
                suffix="%"
                :min="0"
                :max="100"
                @blur="blur('progress')"
              />
            </NebulaFormField>
            <div class="span-all"
              ><NebulaFormField v-slot="{ id: controlId, describedBy, invalid: wrong }" label="Presupuesto estimado" required :error="err('budget')"
                ><NebulaField
                  :id="controlId"
                  v-model="f.budget"
                  :described-by="describedBy"
                  :invalid="wrong"
                  type="number"
                  required
                  :suffix="currencyCode()"
                  icon="wallet"
                  placeholder="0"
                  :success="ok('budget')"
                  @blur="blur('budget')" /></NebulaFormField
            ></div>
          </NebulaFormSection>
        </NebulaCard>

        <NebulaCard class="enter" style="--i: 3">
          <NebulaFormSection title="Descripción">
            <NebulaFormField v-slot="{ id: controlId, describedBy, invalid: wrong }" label="Alcance y objetivos" required :error="err('description')">
              <NebulaField
                :id="controlId"
                v-model="f.description"
                :described-by="describedBy"
                :invalid="wrong"
                type="textarea"
                required
                :rows="5"
                placeholder="¿Qué se va a entregar y cómo se medirá el éxito?"
                :success="ok('description')"
                @blur="blur('description')"
              />
            </NebulaFormField>
          </NebulaFormSection>
        </NebulaCard>
      </div>

      <div class="s4 stack">
        <NebulaCard class="enter" style="--i: 2">
          <NebulaFormSection title="Personas y relaciones">
            <NebulaObjectPicker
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
            <NebulaObjectPicker
              v-model="f.team"
              :items="userItems"
              title="Seleccionar equipo"
              label="Equipo"
              icon="userplus"
              multiple
              placeholder="Nadie asignado aún"
            />
            <NebulaObjectPicker
              v-model="f.related"
              :items="projectItems"
              title="Proyectos relacionados"
              label="Proyectos relacionados"
              icon="layers"
              multiple
              placeholder="Ninguno"
            />
          </NebulaFormSection>
        </NebulaCard>
        <NebulaCard class="enter" style="--i: 3">
          <NebulaFormSection title="Notificaciones">
            <label class="sw"
              ><span><b>Avisar al equipo</b><small class="faint">Envía un resumen cuando se guarde.</small></span
              ><NebulaSwitch v-model="f.notify" label="Avisar al equipo"
            /></label>
          </NebulaFormSection>
        </NebulaCard>
      </div>
    </div>
  </NebulaForm>
</template>

<style scoped>
.req {
  color: var(--error-ic);
  font-weight: var(--fw-heavy);
}
.span-all {
  grid-column: 1 / -1;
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
