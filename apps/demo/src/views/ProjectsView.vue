<script setup lang="ts">
import { computed, onMounted, reactive, ref, shallowRef, watch } from 'vue'
import {
  NButton,
  NBadge,
  NCard,
  NSelect,
  NProgress,
  NIcon,
  NebulaDialog,
  NebulaTable,
  NebulaPagination,
  NebulaQueryBuilder,
  FloatingBar,
  openMenu,
  useMedia,
  BP,
  type MenuItem,
  type QueryGroup,
  type TableColumn,
  type TableSort,
  notify,
  vTooltip,
} from '@nebula/ui'
import UserAvatarStack from '@/components/UserAvatarStack.vue'
import { projects, statusMeta, clientById, PROJECT_NAME_MAX, type Project, type ProjectStatus } from '@/data/mock'
import { countConditions, emptyQuery, projectFields, queryTest } from '@/data/projectQuery'
import { ws } from '@/stores/workspace'
import { openProject, newProject, editProject } from '@/stores/projectTabs'
import { projectFilter } from '@/stores/filters'
import { fmtShort, fmtMoney, daysUntil, fmtPercent } from '@/utils/format'

const loading = ref(true)
onMounted(() => window.setTimeout(() => (loading.value = false), 650))

const perPage = ref(8)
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
const mobile = useMedia(BP.mobile)
const draft = shallowRef(emptyQuery())
const applied = shallowRef(emptyQuery())
const conditions = computed(() => countConditions(applied.value))
function editQuery(query: QueryGroup) {
  draft.value = query
  if (mobile.value) applied.value = query
}
function applyQuery() {
  applied.value = draft.value
}
function toggleQueryBuilder() {
  showQB.value = !showQB.value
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
const columns: TableColumn[] = [
  { key: 'name', label: 'Proyecto', sortable: true },
  { key: 'client', label: 'Cliente', sortable: true },
  { key: 'status', label: 'Estado', sortable: true },
  { key: 'owners', label: 'Responsables' },
  { key: 'progress', label: 'Progreso', sortable: true, numeric: true },
  { key: 'due', label: 'Vence', sortable: true },
]
const tableSort = computed<TableSort>(() => ({ key: sortKey.value, dir: sortDir.value === 1 ? 'asc' : 'desc' }))
function applySort(sort: TableSort | null) {
  if (!sort) return
  sortKey.value = sort.key
  sortDir.value = sort.dir === 'asc' ? 1 : -1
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
    .filter(queryTest(applied.value))
    .sort((a, b) => {
      const x = val(a, sortKey.value),
        y = val(b, sortKey.value)
      return (x > y ? 1 : x < y ? -1 : 0) * sortDir.value
    })
})
const rows = computed(() => filtered.value.slice((page.value - 1) * perPage.value, page.value * perPage.value))
const tableRows = computed(() => rows.value as unknown as Record<string, unknown>[])
const asProject = (row: Record<string, unknown>) => row as unknown as Project
const isLate = (p: Project) => p.status !== 'completado' && daysUntil(p.due) < 14
const progressTones: Partial<Record<ProjectStatus, 'warning' | 'error' | 'success'>> = { riesgo: 'warning', bloqueado: 'error', completado: 'success' }
watch([q, statusSel, perPage, applied], () => (page.value = 1), { deep: true })

const sel = reactive(new Set<string>())
const selected = computed({
  get: () => [...sel],
  set: (ids: (string | number)[]) => {
    sel.clear()
    ids.forEach((id) => sel.add(String(id)))
  },
})

const selectedShown = computed(() => filtered.value.filter((p) => sel.has(p.id)).map((p) => p.id))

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
  const suffix = ' (copia)'
  const name = p.name.slice(0, PROJECT_NAME_MAX - suffix.length) + suffix
  projects.unshift({ ...p, id: `PRY-${1000 + projects.length + 70}`, name, status: 'planificacion', progress: 0 })
  notify('success', 'Proyecto duplicado', `Se creó «${name}».`)
}
function setStatus(p: Project, s: ProjectStatus) {
  p.status = s
  notify('success', 'Estado actualizado', `${p.id} ahora está «${statusMeta[s].label}».`)
}
function rowMenu(p: Project, x: number, y: number, placement: { align?: 'left' | 'right'; anchorTop?: number } = {}) {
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
    x,
    y,
    { ...placement, title: `${p.id} · ${p.name}` },
  )
}
function rowContext(row: Record<string, unknown>, e: MouseEvent) {
  e.preventDefault()
  rowMenu(asProject(row), e.clientX || 200, e.clientY || 200)
}
function rowActions(row: Record<string, unknown>, e: MouseEvent) {
  const r = (e.currentTarget as HTMLElement).getBoundingClientRect()
  rowMenu(asProject(row), r.right, r.bottom + 6, { align: 'right', anchorTop: r.top })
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
    { anchorTop: r.top, title: 'Filtrar por estado' },
  )
}
const activeFilters = computed(() => statusSel.value.length + conditions.value + (q.value ? 1 : 0))
function clearAll() {
  q.value = ''
  statusSel.value = []
  draft.value = emptyQuery()
  applied.value = emptyQuery()
  projectFilter.value = ''
}
function exportSel() {
  notify('success', 'Exportación lista', `${selectedShown.value.length} proyecto(s) exportados a CSV (simulado).`)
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
        >Consulta<span v-if="conditions" class="cnt">{{ conditions }}</span></NButton
      >
    </div>

    <Transition name="qb">
      <NCard v-if="showQB" title="Constructor de consultas">
        <div class="span-all stack">
          <NebulaQueryBuilder :model-value="draft" :fields="projectFields" @update:model-value="editQuery" />
          <div v-if="!mobile" class="inline"><NButton size="sm" icon="check" @click="applyQuery">Aplicar</NButton></div>
        </div>
      </NCard>
    </Transition>

    <div class="stack enter" style="--i: 2">
      <NebulaTable
        v-model:selected="selected"
        :columns="columns"
        :rows="tableRows"
        row-key="id"
        ariaLabel="Lista de proyectos"
        :loading="loading"
        :sort="tableSort"
        manual-sort
        :compact-sort="false"
        selectable
        @update:sort="applySort"
        @row-click="openProject(asProject($event).id)"
        @row-contextmenu="rowContext"
      >
        <template #header-status
          ><button
            type="button"
            class="hf"
            :class="{ on: statusSel.length }"
            aria-label="Filtrar columna Estado"
            v-tooltip="'Filtrar estado'"
            @click="colFilter"
            ><NIcon name="filter" :size="14" :filled="!!statusSel.length" /></button
        ></template>
        <template #cell-name="{ row }"
          ><div class="nm"
            ><b>{{ asProject(row).name }}</b
            ><span class="mono faint">{{ asProject(row).id }}</span></div
          ></template
        >
        <template #cell-client="{ row }">{{ clientById(asProject(row).client).name }}</template>
        <template #cell-status="{ row }"
          ><NBadge :tone="statusMeta[asProject(row).status].tone" :icon="statusMeta[asProject(row).status].icon">{{
            statusMeta[asProject(row).status].label
          }}</NBadge></template
        >
        <template #cell-owners="{ row }"><UserAvatarStack :ids="asProject(row).owners" :size="30" /></template>
        <template #cell-progress="{ row }"
          ><div class="pgc"
            ><NProgress :value="asProject(row).progress" :tone="progressTones[asProject(row).status] ?? 'primary'" /><span class="mono">{{
              fmtPercent(asProject(row).progress)
            }}</span></div
          ></template
        >
        <template #cell-due="{ row }"
          ><span class="due" :class="{ late: isLate(asProject(row)) }"
            >{{ fmtShort(asProject(row).due) }}<small v-if="isLate(asProject(row))" class="faint"> · {{ daysUntil(asProject(row).due) }} d</small></span
          ></template
        >
        <template #row-actions="{ row }"
          ><NButton icon="more" variant="bordered" size="sm" :label="`Acciones de ${asProject(row).name}`" @click="rowActions(row, $event)"
        /></template>
        <template #empty
          ><NIcon name="search" :size="34" /><b>Ningún proyecto coincide</b><span>Ajusta la búsqueda o limpia los filtros activos.</span
          ><NButton variant="bordered" icon="close" @click="clearAll">Limpiar filtros ({{ activeFilters }})</NButton></template
        >
      </NebulaTable>
      <NebulaPagination v-model:page="page" v-model:page-size="perPage" :total="filtered.length" />
    </div>

    <FloatingBar :show="ws.active === 'projects' && selectedShown.length > 0">
      <b>{{ selectedShown.length }} seleccionado{{ selectedShown.length > 1 ? 's' : '' }}</b>
      <NButton size="sm" variant="bordered" icon="download" @click="exportSel">Exportar</NButton>
      <NButton size="sm" variant="bordered" icon="archive" @click="archive(selectedShown)">Archivar</NButton>
      <NButton size="sm" icon="trash" danger @click="askDelete(selectedShown)">Eliminar</NButton>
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
.nm {
  min-width: 12ch;
  max-width: 32ch;
  overflow-wrap: anywhere;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.nm .mono {
  font-size: var(--fs-xs);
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
.due {
  white-space: nowrap;
}

@media (max-width: 720px) {
  .sortbox {
    width: 100%;
  }
}
</style>
