<script setup lang="ts">
import { ref } from 'vue'
import { ui } from '@/stores/ui'
import {
  NebulaButton,
  NebulaCard,
  NebulaTabs,
  NebulaBreadcrumb,
  NebulaSteps,
  NebulaAccordion,
  NebulaDropdown,
  NebulaSplitButton,
  NebulaLink,
  NebulaPageHeader,
  NebulaAnchorNav,
  NebulaTabStrip,
  notify,
  type MenuItem,
  type StepItem,
  type ShellTab,
} from '@miguelalrendon/ui'

const trail = [
  { id: 'start', label: 'Inicio', href: '#inicio' },
  { id: 'clients', label: 'Clientes', href: '#clientes' },
  { id: 'detail', label: 'Grupo Aurora' },
]
const tab = ref('summary')
const stage = ref(1)
const wizard = ref<StepItem[]>([
  { id: 'data', label: 'Datos', description: 'Información básica' },
  { id: 'team', label: 'Equipo', description: 'Responsables' },
  { id: 'confirm', label: 'Confirmación' },
])
const openPanels = ref(['billing'])
const actions: MenuItem[] = [
  { label: 'Duplicar', icon: 'copy', action: () => notify('success', 'Duplicado') },
  { label: 'Archivar', icon: 'archive', action: () => notify('info', 'Archivado') },
  { divider: true },
  { label: 'Eliminar', icon: 'trash', danger: true, action: () => notify('warning', 'Eliminación simulada') },
]
const sections = [
  { id: 'kit-anchor-scope', label: 'Alcance' },
  { id: 'kit-anchor-team', label: 'Equipo' },
  { id: 'kit-anchor-risks', label: 'Riesgos' },
]
const tabs = ref<ShellTab[]>([
  { id: 'list', title: 'Facturas', icon: 'rows', closable: false },
  { id: 'f-1', title: 'F-1001', parent: 'list' },
  { id: 'f-2', title: 'F-1002', parent: 'list' },
  { id: 'notes', title: 'Notas', icon: 'file' },
])
const activeTab = ref('f-1')
const collapsedGroups = ref<Record<string, boolean>>({})

function save() {
  notify('success', 'Guardado')
}
function previous() {
  stage.value = Math.max(0, stage.value - 1)
}
function next() {
  stage.value = Math.min(wizard.value.length - 1, stage.value + 1)
}
</script>

<template>
  <div class="kit-family">
    <NebulaCard title="Paleta de comandos">
      <div class="span-all inline">
        <NebulaButton icon="zap" @click="ui.palette = true">Abrir la paleta</NebulaButton>
        <span class="palette-note">También con Ctrl K. Busca módulos y acciones, nunca registros.</span>
      </div>
    </NebulaCard>
    <NebulaCard title="Cabecera de página">
      <div class="span-all">
        <NebulaPageHeader title="Implantación Aurora" :status="{ id: 'en-proceso' }" :breadcrumb="trail">
          <template #actions>
            <NebulaDropdown label="Más" :items="actions" align="right" />
            <NebulaSplitButton label="Guardar" icon="save" :items="actions" @click="save" />
          </template>
        </NebulaPageHeader>
      </div>
    </NebulaCard>
    <NebulaCard title="Migas, enlaces y menús" :columns="2">
      <NebulaBreadcrumb :items="trail" label="Ruta de ejemplo" />
      <div class="inline">
        <NebulaLink href="#kit-anchor-scope">Enlace interno</NebulaLink>
        <NebulaLink href="https://example.com" target="_blank">Enlace externo</NebulaLink>
        <NebulaDropdown label="Acciones" icon="more" :items="actions" />
        <NebulaSplitButton label="Exportar" variant="bordered" :items="actions" @click="save" />
      </div>
    </NebulaCard>
    <NebulaCard title="Pestañas, pasos y acordeón" :columns="2">
      <NebulaTabs
        v-model="tab"
        :items="[
          { id: 'summary', label: 'Resumen' },
          { id: 'history', label: 'Historial' },
          { id: 'locked', label: 'Bloqueada', disabled: true },
        ]"
      >
        <template #panel-summary><p>Avance general del proyecto.</p></template>
        <template #panel-history><p>Últimos movimientos registrados.</p></template>
      </NebulaTabs>
      <NebulaAccordion
        v-model="openPanels"
        multiple
        :items="[
          { id: 'billing', title: 'Facturación' },
          { id: 'support', title: 'Soporte' },
          { id: 'legal', title: 'Legal', disabled: true },
        ]"
      >
        <template #panel-billing><p>Cobro mensual por adelantado.</p></template>
        <template #panel-support><p>Atención en horario laboral.</p></template>
      </NebulaAccordion>
      <div class="span-all stack">
        <NebulaSteps :steps="wizard" :current="stage" />
        <div class="inline">
          <NebulaButton variant="bordered" :disabled="stage === 0" @click="previous">Anterior</NebulaButton>
          <NebulaButton :disabled="stage === wizard.length - 1" @click="next">Siguiente</NebulaButton>
        </div>
      </div>
    </NebulaCard>
    <NebulaCard title="Pestañas de trabajo">
      <div class="span-all stack">
        <p class="muted">La barra lateral, la barra superior y el contenedor de la aplicación son la propia carcasa que rodea esta página.</p>
        <NebulaTabStrip v-model:tabs="tabs" v-model:active="activeTab" v-model:collapsed-groups="collapsedGroups" />
      </div>
    </NebulaCard>
    <NebulaCard title="Navegación por anclas">
      <div class="span-all anchors">
        <NebulaAnchorNav :items="sections" />
        <div class="stack">
          <section v-for="section in sections" :id="section.id" :key="section.id" class="anchored" :aria-label="section.label">
            <h4>{{ section.label }}</h4>
            <p class="muted">Contenido de ejemplo para probar el desplazamiento y el marcado de la sección activa.</p>
          </section>
        </div>
      </div>
    </NebulaCard>
  </div>
</template>

<style scoped src="./kit.css"></style>
<style scoped>
.anchors {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 3fr);
  gap: var(--sp-4);
}
.anchored {
  min-height: 14rem;
}
@media (max-width: 720px) {
  .anchors {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
