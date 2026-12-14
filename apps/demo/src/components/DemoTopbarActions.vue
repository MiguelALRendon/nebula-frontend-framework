<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { NIcon, NButton, notify, vTooltip, theme, toggleTheme, BP, useMedia } from '@nebula/ui'
import UserAvatar from '@/components/UserAvatar.vue'
import { newProject } from '@/stores/projectTabs'
import { activeTab } from '@/stores/workspace'
import { activity, userById, activityMeta } from '@/data/mock'
import { relative } from '@/utils/format'

const mobile = useMedia(BP.mobile)

const nOpen = ref(false)
const unread = ref(new Set(['a1', 'a2', 'a10']))
const feed = activity.slice(0, 6)
const panelPos = ref({ right: 24, top: 80 })
let bell: HTMLElement | null = null
function onPanelKey(e: KeyboardEvent) {
  if (e.key !== 'Escape') return
  nOpen.value = false
  bell?.focus()
}
watch(nOpen, (open) => (open ? document.addEventListener : document.removeEventListener)('keydown', onPanelKey))
onBeforeUnmount(() => document.removeEventListener('keydown', onPanelKey))
function toggleN(e: MouseEvent) {
  bell = e.currentTarget as HTMLElement
  const r = bell.getBoundingClientRect()
  panelPos.value = { right: Math.max(12, window.innerWidth - r.right - 8), top: r.bottom + 12 }
  nOpen.value = !nOpen.value
}
function readAll() {
  unread.value.clear()
  notify('success', 'Todo al día', 'Marcaste las notificaciones como leídas.')
}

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
  <NButton v-if="action && !mobile" icon="plus" @click="action.fn">{{ action.label }}</NButton>
  <NButton v-else-if="action" icon="plus" :label="action.label" @click="action.fn" />
  <NButton
    :icon="theme.mode === 'dark' ? 'sun' : 'moon'"
    variant="bordered"
    :label="theme.mode === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'"
    v-tooltip="theme.mode === 'dark' ? 'Tema claro' : 'Tema oscuro'"
    @click="toggleTheme"
  />
  <span class="bell"
    ><NButton icon="bell" variant="bordered" label="Notificaciones" :aria-expanded="nOpen" @click="toggleN" /><i v-if="unread.size" class="pip">{{
      unread.size
    }}</i></span
  >
  <Teleport to="body">
    <Transition name="fade"><div v-if="nOpen" class="catch" @pointerdown="nOpen = false" /></Transition>
    <Transition name="pop">
      <section
        v-if="nOpen"
        class="glass npanel"
        role="dialog"
        aria-label="Notificaciones"
        :style="{ '--panel-right': panelPos.right + 'px', '--panel-top': panelPos.top + 'px' }"
      >
        <header><h3>Notificaciones</h3><NButton size="sm" variant="bordered" icon="check" @click="readAll">Marcar leídas</NButton></header>
        <ul>
          <li v-for="a in feed" :key="a.id" :class="{ un: unread.has(a.id) }">
            <UserAvatar :id="a.user" :size="36" />
            <div
              ><p
                ><b>{{ userById(a.user).name.split(' ')[0] }}</b> {{ a.text }} <em>{{ a.target }}</em></p
              ><small><NIcon :name="activityMeta[a.type].icon" :size="12" /> {{ activityMeta[a.type].label }} · {{ relative(a.date) }}</small></div
            >
            <i v-if="unread.has(a.id)" class="udot" aria-label="Sin leer" />
          </li>
        </ul>
      </section>
    </Transition>
  </Teleport>
</template>

<style scoped>
.bell {
  position: relative;
  display: inline-flex;
}
.pip {
  position: absolute;
  top: -4px;
  right: -4px;
  min-width: 20px;
  height: 20px;
  padding: 0 5px;
  border-radius: var(--r-pill);
  background: var(--filled-danger-bg);
  color: var(--text-on-danger);
  font-size: var(--fs-2xs);
  font-weight: var(--fw-heavy);
  font-style: normal;
  display: grid;
  place-items: center;
  pointer-events: none;
  animation: pop var(--dur-pop) var(--ease-spring);
}
.catch {
  position: fixed;
  inset: 0;
  z-index: calc(var(--z-panel) - 1);
}
.npanel {
  --panel-w: min(420px, calc(100vw - 2 * var(--sp-3)));
  position: fixed;
  z-index: var(--z-panel);
  right: min(var(--panel-right), calc(100vw - var(--panel-w) - var(--sp-3)));
  width: var(--panel-w);
  max-height: calc(100dvh - var(--panel-top) - var(--sp-3));
  overflow-y: auto;
  overscroll-behavior: contain;
  top: var(--panel-top);
  border-radius: var(--r-card);
  padding: var(--sp-5);
  transform-origin: top right;
  background: var(--glass-bg-strong);
}
.npanel header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--sp-3);
}
.npanel h3 {
  font-size: var(--fs-lg);
}
.npanel li {
  position: relative;
  display: flex;
  gap: 12px;
  padding: 12px;
  border-radius: var(--r-md);
  align-items: flex-start;
}
.npanel li.un {
  background: var(--primary-tint);
}
.npanel p {
  font-size: var(--fs-sm);
  line-height: 1.4;
}
em {
  font-style: normal;
  font-weight: var(--fw-strong);
}
.npanel small {
  display: flex;
  align-items: center;
  gap: 5px;
  margin-top: 3px;
}
.udot {
  position: absolute;
  right: 14px;
  top: 16px;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--primary-lo);
}
</style>
