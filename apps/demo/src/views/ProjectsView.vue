<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import {
  NButton,
  NBadge,
  NCard,
  NField,
  NSelect,
  NCheckbox,
  NProgress,
  NIcon,
  NebulaDialog,
  NSegmented,
  NSkeleton,
  FloatingBar,
  openMenu,
  type MenuItem,
  notify,
  vTooltip,
} from '@nebula/ui'
import UserAvatarStack from '@/components/UserAvatarStack.vue'
import { projects, clients, statusMeta, clientById, type Project, type ProjectStatus } from '@/data/mock'
import { openProject, newProject, editProject } from '@/stores/projectTabs'
import { projectFilter } from '@/stores/filters'
import { fmtShort, fmtMoney, daysUntil, fmtPercent } from '@/utils/format'

const loading = ref(true)
onMounted(() => window.setTimeout(() => (loading.value = false), 650))

const perPage = ref('8')
const page = ref(1)
const q = ref('')
const statusSel = ref<ProjectStatus[]>([])
watch(
  projectFilter,
  (f) => {
    statusSel.value = f ? [f as ProjectStatus] : []
    page.value = 1
  },
  { immediate: true },
)
const showQB = ref(false)
type Cond = { id: number; field: string; op: string; value: string }
const conds = ref<Cond[]>([])
const logic = ref<'and' | 'or'>('and')
let cid = 0
const fields = [
  { value: 'status', label: 'Estado', icon: 'flag' as const },
  { value: 'priority', label: 'Prioridad', icon: 'pinned' as const },
  { value: 'client', label: 'Cliente', icon: 'clients' as const },
  { value: 'progress', label: 'Progreso (%)', icon: 'trendup' as const },
  { value: 'budget', label: 'Presupuesto', icon: 'wallet' as const },
]
const enumFields: Record<string, { value: string; label: string }[]> = {
  status: Object.entries(statusMeta).map(([value, m]) => ({ value, label: m.label })),
  priority: ['Alta', 'Media', 'Baja'].map((v) => ({ value: v, label: v })),
  client: clients.map((c) => ({ value: c.id, label: c.name })),
}
const opsFor = (f: string) =>
  f in enumFields
    ? [
        { value: 'eq', label: 'es' },
        { value: 'neq', label: 'no es' },
      ]
    : [
        { value: 'gte', label: 'mayor o igual a' },
        { value: 'lte', label: 'menor o igual a' },
      ]
function addCond() {
  conds.value.push({ id: ++cid, field: 'status', op: 'eq', value: 'riesgo' })
}
function toggleQueryBuilder() {
  showQB.value = !showQB.value
  if (showQB.value && !conds.value.length) addCond()
}
function changeField(c: Cond, f: string) {
  c.field = f
  c.op = opsFor(f)[0].value
  c.value = f in enumFields ? enumFields[f][0].value : '50'
}
const test = (p: Project, c: Cond) => {
  const v = p[c.field as keyof Project]
  const t = c.value
  if (c.op === 'eq') return String(v) === t
  if (c.op === 'neq') return String(v) !== t
  if (t === '') return true
  return c.op === 'gte' ? Number(v) >= Number(t) : Number(v) <= Number(t)
}

const sortKey = ref<string>('due')
const sortDir = ref<1 | -1>(1)
const sortOptions = [
  { value: 'name', label: 'Nombre' },
  { value: 'client', label: 'Cliente' },
  { value: 'status', label: 'Estado' },
  { value: 'progress', label: 'Progreso' },
  { value: 'due', label: 'Fecha límite' },
  { value: 'budget', label: 'Presupuesto' },
]
function sortBy(k: string) {
  if (sortKey.value === k) sortDir.value = sortDir.value === 1 ? -1 : 1
  else {
    sortKey.value = k
    sortDir.value = 1
  }
}
const val = (p: Project, k: string) =>
  k === 'client' ? clientById(p.client).name : k === 'status' ? Object.keys(statusMeta).indexOf(p.status) : p[k as keyof Project]

const archived = reactive(new Set<string>())
const filtered = computed(() => {
  const s = q.value.trim().toLowerCase()
  return projects
    .filter((p) => !archived.has(p.id))
    .filter((p) => !s || (p.name + p.id + clientById(p.client).name).toLowerCase().includes(s))
    .filter((p) => !statusSel.value.length || statusSel.value.includes(p.status))
    .filter((p) => !conds.value.length || (logic.value === 'and' ? conds.value.every((c) => test(p, c)) : conds.value.some((c) => test(p, c))))
    .sort((a, b) => {
      const x = val(a, sortKey.value),
        y = val(b, sortKey.value)
      return (x > y ? 1 : x < y ? -1 : 0) * sortDir.value
    })
})
const pages = computed(() => Math.max(1, Math.ceil(filtered.value.length / Number(perPage.value))))
const rows = computed(() => filtered.value.slice((page.value - 1) * Number(perPage.value), page.value * Number(perPage.value)))
watch([q, statusSel, perPage, conds, logic], () => (page.value = 1), { deep: true })

const sel = reactive(new Set<string>())
const allOn = computed(() => rows.value.length > 0 && rows.value.every((r) => sel.has(r.id)))
const someOn = computed(() => rows.value.some((r) => sel.has(r.id)))
const toggleAll = () => {
  const on = allOn.value
  rows.value.forEach((r) => (on ? sel.delete(r.id) : sel.add(r.id)))
}
const toggle = (id: string) => (sel.has(id) ? sel.delete(id) : sel.add(id))

const confirmDel = ref(false)
const pendingDel = ref<string[]>([])
function askDelete(ids: string[]) {
  pendingDel.value = ids
  confirmDel.value = true
}
function doDelete() {
  for (const id of pendingDel.value) {
    const i = projects.findIndex((p) => p.id === id)
    if (i >= 0) projects.splice(i, 1)
    sel.delete(id)
  }
  notify('error', `${pendingDel.value.length} proyecto(s) eliminados`, 'La acción se registró en la actividad.')
  confirmDel.value = false
}
function archive(ids: string[]) {
  ids.forEach((i) => {
    archived.add(i)
    sel.delete(i)
  })
  notify('info', 'Proyectos archivados', `${ids.length} registro(s) salieron de la lista activa.`)
}
function dup(p: Project) {
  projects.unshift({ ...p, id: `PRY-${1000 + projects.length + 70}`, name: p.name + ' (copia)', status: 'planificacion', progress: 0 })
  notify('success', 'Proyecto duplicado', 'Se creó «' + p.name + ' (copia)».')
}
function setStatus(p: Project, s: ProjectStatus) {
  p.status = s
  notify('success', 'Estado actualizado', `${p.id} ahora está «${statusMeta[s].label}».`)
}
function rowMenu(e: MouseEvent, p: Project) {
  e.preventDefault()
  const st: MenuItem[] = (Object.keys(statusMeta) as ProjectStatus[]).map((s) => ({
    label: statusMeta[s].label,
    icon: statusMeta[s].icon,
    checked: p.status === s,
    action: () => setStatus(p, s),
  }))
  openMenu(
    [
      { label: 'Abrir detalle', icon: 'external', hint: '↵', action: () => openProject(p.id) },
      { label: 'Editar', icon: 'edit', action: () => editProject(p.id) },
      { label: 'Duplicar', icon: 'copy', action: () => dup(p) },
      { divider: true },
      ...st,
      { divider: true },
      {
        label: 'Copiar identificador',
        icon: 'clip',
        action: () => {
          navigator.clipboard?.writeText(p.id)
          notify('info', 'Identificador copiado', p.id)
        },
      },
      { label: 'Archivar', icon: 'archive', action: () => archive([p.id]) },
      { label: 'Eliminar', icon: 'trash', danger: true, action: () => askDelete([p.id]) },
    ],
    e.clientX || 200,
    e.clientY || 200,
    { title: `${p.id} · ${p.name}` },
  )
}
function colFilter(e: MouseEvent) {
  const r = (e.currentTarget as HTMLElement).getBoundingClientRect()
  openMenu(
    [
      { label: 'Todos los estados', checked: !statusSel.value.length, action: () => (statusSel.value = []) },
      { divider: true },
      ...(Object.keys(statusMeta) as ProjectStatus[]).map((s) => ({
        label: statusMeta[s].label,
        icon: statusMeta[s].icon,
        checked: statusSel.value.includes(s),
        action: () => {
          statusSel.value = statusSel.value.includes(s) ? statusSel.value.filter((x) => x !== s) : [...statusSel.value, s]
        },
      })),
    ],
    r.left,
    r.bottom + 8,
    { title: 'Filtrar por estado' },
  )
}
const activeFilters = computed(() => statusSel.value.length + conds.value.length + (q.value ? 1 : 0))
function clearAll() {
  q.value = ''
  statusSel.value = []
  conds.value = []
  projectFilter.value = ''
}
function exportSel() {
  notify('success', 'Exportación lista', `${sel.size} proyecto(s) exportados a CSV (simulado).`)
}
</script>

<template>
  <div class="page">
    <div class="page-head enter">
      <div
        ><h2>Proyectos</h2
        ><p
          >{{ filtered.length }} de {{ projects.length }} proyectos · ordenados por {{ sortOptions.find((o) => o.value === sortKey)?.label.toLowerCase() }}</p
        ></div
      >
      <div class="tools"
        ><NButton variant="bordered" icon="download" @click="notify('success', 'Exportación lista', 'Se generó proyectos.csv (simulado).')">Exportar</NButton
        ><NButton icon="plus" @click="newProject">Nuevo proyecto</NButton></div
      >
    </div>

    <div class="toolbar enter" style="--i: 1">
      <div class="search"
        ><NIcon name="search" :size="18" /><input v-model="q" type="search" placeholder="Buscar por nombre, código o cliente…" aria-label="Buscar proyectos"
      /></div>
      <div class="chips" role="group" aria-label="Filtro rápido por estado">
        <button
          v-for="(m, s) in statusMeta"
          :key="s"
          class="chip"
          :class="{ on: statusSel.includes(s as ProjectStatus) }"
          :aria-pressed="statusSel.includes(s as ProjectStatus)"
          @click="statusSel = statusSel.includes(s as ProjectStatus) ? statusSel.filter((x) => x !== s) : [...statusSel, s as ProjectStatus]"
          ><NIcon :name="m.icon" :size="14" :filled="statusSel.includes(s as ProjectStatus)" />{{ m.label }}</button
        >
      </div>
      <div class="sortbox"
        ><NSelect v-model="sortKey" :options="sortOptions" icon="sort" aria-label="Ordenar por" /><NButton
          :icon="sortDir === 1 ? 'up' : 'arrowdown'"
          variant="bordered"
          :label="sortDir === 1 ? 'Orden ascendente' : 'Orden descendente'"
          v-tooltip="sortDir === 1 ? 'Ascendente' : 'Descendente'"
          @click="sortDir = sortDir === 1 ? -1 : 1"
      /></div>
      <NButton variant="bordered" icon="sliders" :aria-expanded="showQB" @click="toggleQueryBuilder"
        >Consulta<span v-if="conds.length" class="cnt">{{ conds.length }}</span></NButton
      >
    </div>

    <Transition name="qb">
      <NCard v-if="showQB" title="Constructor de consultas">
        <template #head
          ><NSegmented
            v-model="logic"
            label="Lógica de la consulta"
            :options="[
              { value: 'and', label: 'Todas (Y)', textLabel: 'Y' },
              { value: 'or', label: 'Cualquiera (O)', textLabel: 'O' },
            ]"
        /></template>
        <div class="span-all stack">
          <div v-for="c in conds" :key="c.id" class="cond">
            <NSelect :model-value="c.field" :options="fields" @update:model-value="changeField(c, $event)" />
            <NSelect v-model="c.op" :options="opsFor(c.field)" />
            <NSelect v-if="c.field in enumFields" v-model="c.value" :options="enumFields[c.field]" />
            <NField v-else v-model="c.value" type="number" :min="0" />
            <NButton icon="trash" variant="bordered" label="Quitar condición" @click="conds.splice(conds.indexOf(c), 1)" />
          </div>
          <div class="inline"
            ><NButton size="sm" variant="bordered" icon="plus" @click="addCond">Agregar condición</NButton
            ><NButton v-if="conds.length" size="sm" variant="bordered" icon="close" @click="conds = []">Limpiar</NButton
            ><span class="faint small">Las condiciones se combinan con {{ logic === 'and' ? 'Y (todas)' : 'O (cualquiera)' }}.</span></div
          >
        </div>
      </NCard>
    </Transition>

    <NCard flush class="enter" style="--i: 2">
      <div class="tablewrap">
        <table class="tbl" aria-label="Lista de proyectos">
          <thead>
            <tr>
              <th class="c-sel"
                ><NCheckbox :model-value="allOn" :indeterminate="someOn && !allOn" label="Seleccionar todos los de esta página" @update:model-value="toggleAll"
              /></th>
              <th
                v-for="h in [
                  ['name', 'Proyecto'],
                  ['client', 'Cliente'],
                  ['status', 'Estado'],
                  ['', 'Responsables'],
                  ['progress', 'Progreso'],
                  ['due', 'Vence'],
                ]"
                :key="h[1]"
                :class="{ 'n-num': h[0] === 'progress' }"
                :aria-sort="sortKey === h[0] ? (sortDir === 1 ? 'ascending' : 'descending') : undefined"
              >
                <span class="th"
                  ><button v-if="h[0]" class="hb" @click="sortBy(h[0])"
                    >{{ h[1] }}<NIcon v-if="sortKey === h[0]" :name="sortDir === 1 ? 'up' : 'arrowdown'" :size="13" :stroke="3" /></button
                  ><template v-else>{{ h[1] }}</template>
                  <button
                    v-if="h[0] === 'status'"
                    class="hf"
                    :class="{ on: statusSel.length }"
                    aria-label="Filtrar columna Estado"
                    v-tooltip="'Filtrar estado'"
                    @click="colFilter"
                    ><NIcon name="filter" :size="14" :filled="!!statusSel.length" /></button
                ></span>
              </th>
              <th class="c-act"><span class="sr-only">Acciones</span></th>
            </tr>
          </thead>
          <tbody v-if="loading"
            ><tr v-for="n in 6" :key="n" class="skrow"
              ><td colspan="8"><NSkeleton h="22px" :w="`${70 + ((n * 7) % 25)}%`" /></td></tr
          ></tbody>
          <TransitionGroup v-else tag="tbody" name="rows">
            <tr
              v-for="p in rows"
              :key="p.id"
              :class="{ selected: sel.has(p.id) }"
              tabindex="0"
              :aria-selected="sel.has(p.id)"
              @click="openProject(p.id)"
              @keydown.enter.self="openProject(p.id)"
              @keydown.space.self.prevent="toggle(p.id)"
              @contextmenu="rowMenu($event, p)"
            >
              <td class="c-sel" @click.stop><NCheckbox :model-value="sel.has(p.id)" :label="`Seleccionar ${p.name}`" @update:model-value="toggle(p.id)" /></td>
              <td data-label="Proyecto" class="c-name"
                ><div class="nm"
                  ><b>{{ p.name }}</b
                  ><span class="mono faint">{{ p.id }}</span></div
                ></td
              >
              <td data-label="Cliente">{{ clientById(p.client).name }}</td>
              <td data-label="Estado"
                ><NBadge :tone="statusMeta[p.status].tone" :icon="statusMeta[p.status].icon">{{ statusMeta[p.status].label }}</NBadge></td
              >
              <td data-label="Responsables"><UserAvatarStack :ids="p.owners" :size="30" /></td>
              <td data-label="Progreso" class="c-prog n-num"
                ><div class="pgc"
                  ><NProgress
                    :value="p.progress"
                    :tone="p.status === 'riesgo' ? 'warning' : p.status === 'bloqueado' ? 'error' : p.status === 'completado' ? 'success' : 'primary'"
                  /><span class="mono">{{ fmtPercent(p.progress) }}</span></div
                ></td
              >
              <td data-label="Vence" :class="{ late: p.status !== 'completado' && daysUntil(p.due) < 14 }"
                >{{ fmtShort(p.due) }}<small v-if="p.status !== 'completado' && daysUntil(p.due) < 14" class="faint"> · {{ daysUntil(p.due) }} d</small></td
              >
              <td class="c-act" @click.stop
                ><NButton icon="more" variant="bordered" size="sm" :label="`Acciones de ${p.name}`" @click="rowMenu($event, p)"
              /></td>
            </tr>
          </TransitionGroup>
        </table>
        <div v-if="!loading && !rows.length" class="empty-state"
          ><NIcon name="search" :size="34" /><b>Ningún proyecto coincide</b><span>Ajusta la búsqueda o limpia los filtros activos.</span
          ><NButton variant="bordered" icon="close" @click="clearAll">Limpiar filtros ({{ activeFilters }})</NButton></div
        >
      </div>
      <footer class="pager">
        <span class="muted small"
          >{{ filtered.length ? (page - 1) * Number(perPage) + 1 : 0 }}–{{ Math.min(page * Number(perPage), filtered.length) }} de {{ filtered.length }}</span
        >
        <div class="inline">
          <div class="pp"
            ><NSelect
              v-model="perPage"
              :options="[
                { value: '5', label: '5 por página' },
                { value: '8', label: '8 por página' },
                { value: '12', label: '12 por página' },
              ]"
          /></div>
          <NButton icon="left" variant="bordered" size="sm" label="Página anterior" :disabled="page <= 1" @click="page--" /><span class="mono"
            >{{ page }} / {{ pages }}</span
          ><NButton icon="right" variant="bordered" size="sm" label="Página siguiente" :disabled="page >= pages" @click="page++" />
        </div>
      </footer>
    </NCard>

    <FloatingBar :show="sel.size > 0">
      <b>{{ sel.size }} seleccionado{{ sel.size > 1 ? 's' : '' }}</b>
      <NButton size="sm" variant="bordered" icon="download" @click="exportSel">Exportar</NButton>
      <NButton size="sm" variant="bordered" icon="archive" @click="archive([...sel])">Archivar</NButton>
      <NButton size="sm" icon="trash" danger @click="askDelete([...sel])">Eliminar</NButton>
      <NButton size="sm" variant="bordered" icon="close" label="Limpiar selección" @click="sel.clear()" />
    </FloatingBar>

    <NebulaDialog v-model="confirmDel" title="¿Eliminar proyectos?" size="sm">
      <p class="muted"
        >Se eliminarán <b>{{ pendingDel.length }}</b> proyecto(s) y sus tareas asociadas. Esta acción no se puede deshacer.</p
      >
      <template #footer
        ><NButton variant="bordered" @click="confirmDel = false">Cancelar</NButton
        ><NButton danger icon="trash" data-autofocus @click="doDelete">Eliminar</NButton></template
      >
    </NebulaDialog>
  </div>
</template>

<style scoped>
.toolbar {
  display: flex;
  gap: var(--sp-3);
  align-items: center;
  flex-wrap: wrap;
}
.search {
  display: flex;
  align-items: center;
  gap: 10px;
  height: var(--h-control);
  flex: 1 1 280px;
  min-width: 220px;
  padding: 0 var(--sp-4);
  border-radius: var(--r-pill);
  background: var(--surface);
  box-shadow: var(--inset);
  color: var(--text-3);
}
.search:focus-within {
  box-shadow: var(--inset), var(--halo-focus);
  color: var(--link);
}
.search input {
  flex: 1;
  min-width: 0;
  border: 0;
  outline: 0;
  background: none;
  color: var(--text);
}
.search input::placeholder {
  color: var(--text-3);
}
.chips {
  display: flex;
  gap: var(--sp-2);
  flex-wrap: wrap;
}
.chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: var(--h-control-sm);
  min-height: var(--tap);
  padding: 0 14px;
  border-radius: var(--r-pill);
  font-size: var(--fs-sm);
  font-weight: var(--fw-medium);
  color: var(--text-2);
  background: var(--surface);
  box-shadow: var(--elev-1);
  transition:
    box-shadow var(--dur),
    transform var(--dur-spring) var(--ease-spring),
    color var(--dur);
}
.chip:hover {
  box-shadow: var(--elev-2);
  transform: translateY(-1px);
}
.chip:active {
  box-shadow: var(--inset);
  transform: none;
}
.chip.on {
  box-shadow: var(--inset);
  color: var(--s-700);
  background: var(--primary-tint);
}
[data-theme='dark'] .chip.on {
  color: var(--p-300);
}
.sortbox {
  display: flex;
  gap: var(--sp-2);
  align-items: center;
  width: 220px;
}
.sortbox > :first-child {
  flex: 1;
}
.cnt {
  margin-left: 8px;
  min-width: 22px;
  height: 22px;
  border-radius: var(--r-pill);
  display: inline-grid;
  place-items: center;
  font-size: 12px;
  background: var(--primary-tint);
}
.cond {
  display: grid;
  grid-template-columns: 1.1fr 1fr 1.2fr auto;
  gap: var(--sp-3);
  align-items: start;
}
.small {
  font-size: var(--fs-sm);
}
.qb-enter-active {
  transition: all 520ms var(--ease-spring);
}
.qb-leave-active {
  transition: all 200ms var(--ease-soft);
}
.qb-enter-from,
.qb-leave-to {
  opacity: 0;
  transform: translateY(-12px) scale(0.98);
}

.tablewrap {
  overflow-x: auto;
  padding: 0 var(--sp-4);
}
.tbl {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  min-width: 920px;
}
th {
  text-align: left;
  font-size: var(--fs-xs);
  font-weight: var(--fw-bold);
  text-transform: uppercase;
  letter-spacing: 0.07em;
  color: var(--text-3);
  padding: var(--sp-3) var(--sp-3);
  white-space: nowrap;
}
.th {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
.hb {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  text-transform: inherit;
  letter-spacing: inherit;
  font-weight: inherit;
  color: inherit;
  padding: 6px 8px;
  margin: -6px -8px;
  border-radius: var(--r-pill);
}
.hb:hover {
  color: var(--text);
  background: var(--glass-hover);
}
.hf {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  display: inline-grid;
  place-items: center;
  color: var(--text-3);
}
.hf:hover {
  box-shadow: var(--elev-1);
  color: var(--text);
}
.hf.on {
  color: var(--link);
  box-shadow: var(--inset);
}
th.n-num,
td.n-num {
  text-align: right;
}
td {
  height: var(--h-row);
  padding: var(--sp-1) var(--sp-3);
  vertical-align: middle;
  border-top: 1px solid var(--divider);
  font-size: var(--fs-md);
  transition: background var(--dur);
}
tbody tr {
  cursor: pointer;
}
tbody tr:first-child td {
  border-top-color: transparent;
}
tbody tr > td:first-child {
  border-radius: var(--r-md) 0 0 var(--r-md);
}
tbody tr > td:last-child {
  border-radius: 0 var(--r-md) var(--r-md) 0;
}
tbody tr:hover td {
  background: var(--glass-hover);
  border-top-color: transparent;
}
tbody tr:hover + tr td {
  border-top-color: transparent;
}
tbody tr:focus-visible {
  outline: none;
}
tbody tr:focus-visible td {
  background: var(--glass-hover);
}
tbody tr:focus-visible td:first-child {
  box-shadow: var(--row-focus-mark);
}
tbody tr.selected td {
  background: var(--selected-bg);
  border-top-color: transparent;
}
tbody tr.selected td:first-child {
  box-shadow: var(--selected-glow);
}
tbody tr.selected + tr td {
  border-top-color: transparent;
}
.c-sel {
  width: 52px;
}
.c-act {
  width: 64px;
  text-align: right;
}
.c-name {
  min-width: 210px;
}
.nm {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.nm .mono {
  font-size: var(--fs-xs);
}
.c-prog {
  min-width: 150px;
}
.pgc {
  display: flex;
  align-items: center;
  gap: 10px;
}
.pgc :deep(.prog) {
  flex: 1;
}
.pgc .mono {
  font-size: var(--fs-xs);
  width: 38px;
  text-align: right;
  color: var(--text-2);
}
.late {
  color: var(--warning-fg);
  font-weight: var(--fw-medium);
}
td {
  white-space: nowrap;
}
td.c-name,
td[data-label='Cliente'] {
  white-space: normal;
}
.pager {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: var(--sp-3);
  padding: var(--sp-4) var(--sp-6) var(--sp-5);
  flex-wrap: wrap;
}
.pp {
  width: 176px;
}
.rows-enter-active {
  transition: all var(--dur-lift) var(--ease-out);
}
.rows-leave-active {
  transition: all 160ms var(--ease-soft);
}
.rows-enter-from,
.rows-leave-to {
  opacity: 0;
  transform: translateY(8px);
}

@media (max-width: 720px) {
  .cond {
    grid-template-columns: 1fr;
  }
  .tablewrap {
    overflow: visible;
    padding: 0 var(--sp-3) 0;
  }
  .tbl {
    min-width: 0;
  }
  .tbl thead {
    display: none;
  }
  .tbl,
  .tbl tbody {
    display: block;
  }
  tbody tr {
    display: grid;
    grid-template-columns: 34px 1fr auto;
    gap: 6px 10px;
    padding: var(--sp-4) var(--sp-2);
    border-top: 1px solid var(--divider);
    border-radius: var(--r-md);
    align-items: center;
  }
  tbody tr:first-child {
    border-top-color: transparent;
  }
  tbody tr.selected {
    background: var(--selected-bg);
  }
  tbody tr:hover td,
  tbody tr.selected td {
    background: none;
    box-shadow: none !important;
  }
  td {
    display: contents;
    height: auto;
    border: 0 !important;
    padding: 0;
  }
  td[data-label] > *,
  td[data-label] {
    grid-column: 2 / 4;
  }
  .c-sel {
    grid-column: 1;
    grid-row: 1;
    width: auto;
    display: block;
    padding: 0;
  }
  td.c-sel > * {
    grid-column: auto;
  }
  td.c-act {
    display: block;
    grid-column: 3;
    grid-row: 1;
  }
  td.c-act > * {
    grid-column: auto;
  }
  td.c-name {
    display: block;
    grid-column: 2;
    grid-row: 1;
    min-width: 0;
    padding: 0;
    white-space: normal;
  }
  td[data-label='Cliente'] {
    display: block;
    color: var(--text-2);
    font-size: var(--fs-sm);
  }
  td[data-label='Vence'] {
    display: block;
    color: var(--text-2);
    font-size: var(--fs-sm);
  }
  td[data-label='Vence']::before {
    content: 'Vence · ';
    color: var(--text-3);
  }
  td[data-label='Responsables'] {
    display: block;
  }
  td.c-prog {
    display: block;
    min-width: 0;
  }
  .sortbox {
    width: 100%;
  }
  .pager {
    padding-inline: var(--sp-4);
  }
  .pp {
    width: 150px;
  }
}
</style>
