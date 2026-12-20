<script setup lang="ts">
import { computed } from 'vue'
import { NebulaButton, NebulaNotificationCenter, notify, vTooltip, theme, toggleTheme, BP, useMedia } from '@miguelalrendon/ui'
import '@/stores/activityFeed'
import { newProject } from '@/stores/projectTabs'
import { ui } from '@/stores/ui'
import { activeTab } from '@/stores/workspace'

const mobile = useMedia(BP.mobile)

const confirmRead = () => notify('success', 'Todo al día', 'Marcaste las notificaciones como leídas.', undefined, { history: false })

const action = computed(() => {
  const v = activeTab.value.view
  if (v === 'projects') return { label: 'Nuevo proyecto', fn: newProject }
  if (v === 'tasks') return { label: 'Nueva tarea', fn: () => notify('info', 'Nueva tarea', 'En esta demo las tareas se crean desde un proyecto.') }
  if (v === 'clients')
    return { label: 'Nuevo cliente', fn: () => notify('info', 'Nuevo cliente', 'El formulario de cliente reutiliza el patrón del formulario de proyecto.') }
  return null
})
</script>

<template>
  <NebulaButton v-if="action && !mobile" icon="plus" @click="action.fn">{{ action.label }}</NebulaButton>
  <NebulaButton v-else-if="action" icon="plus" :label="action.label" @click="action.fn" />
  <NebulaButton icon="zap" variant="bordered" label="Abrir la paleta de comandos" v-tooltip="'Paleta de comandos (Ctrl K)'" @click="ui.palette = true" />
  <NebulaButton
    :icon="theme.mode === 'dark' ? 'sun' : 'moon'"
    variant="bordered"
    :label="theme.mode === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'"
    v-tooltip="theme.mode === 'dark' ? 'Tema claro' : 'Tema oscuro'"
    @click="toggleTheme"
  />
  <NebulaNotificationCenter @read-all="confirmRead" />
</template>
