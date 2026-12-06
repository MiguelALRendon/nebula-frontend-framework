<script setup lang="ts">
import { defineAsyncComponent, onBeforeUnmount, onMounted, watch } from 'vue'
import AppSidebar from '@/components/layout/AppSidebar.vue'
import AppTopbar from '@/components/layout/AppTopbar.vue'
import TabStrip from '@/components/layout/TabStrip.vue'
import { NButton, BP, useMedia, toggleTheme, NebulaProvider, type DensityMode, type NebulaLocale } from '@nebula/ui'
import { ws } from '@/stores/workspace'
import { ui } from '@/stores/ui'
import { installAppContextMenu } from '@/utils/appMenu'

const views: Record<string, any> = {
  home: defineAsyncComponent(() => import('@/views/HomeView.vue')),
  activity: defineAsyncComponent(() => import('@/views/ActivityView.vue')),
  calendar: defineAsyncComponent(() => import('@/views/CalendarView.vue')),
  projects: defineAsyncComponent(() => import('@/views/ProjectsView.vue')),
  projectDetail: defineAsyncComponent(() => import('@/views/ProjectDetailView.vue')),
  projectForm: defineAsyncComponent(() => import('@/views/ProjectFormView.vue')),
  tasks: defineAsyncComponent(() => import('@/views/TasksView.vue')),
  clients: defineAsyncComponent(() => import('@/views/ClientsView.vue')),
  teams: defineAsyncComponent(() => import('@/views/TeamsView.vue')),
  reports: defineAsyncComponent(() => import('@/views/AnalyticsView.vue')),
  stats: defineAsyncComponent(() => import('@/views/AnalyticsView.vue')),
  prefs: defineAsyncComponent(() => import('@/views/PrefsView.vue')),
  kit: defineAsyncComponent(() => import('@/views/KitView.vue')),
}
const requestedDensity = new URLSearchParams(location.search).get('density')
const densityParam: DensityMode | undefined = requestedDensity === 'comfortable' || requestedDensity === 'compact' ? requestedDensity : undefined
const requestedLocale = new URLSearchParams(location.search).get('locale')
const localeParam: NebulaLocale | undefined = requestedLocale === 'es' || requestedLocale === 'en' ? requestedLocale : undefined
const regionParam = new URLSearchParams(location.search).get('region') ?? undefined
const mobile = useMedia(BP.mobile)
const tablet = useMedia(BP.tablet)

function keys(e: KeyboardEvent) {
  const tag = (e.target as HTMLElement).tagName
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); document.getElementById('topsearch')?.focus() }
  else if (e.key.toLowerCase() === 't' && !e.ctrlKey && !e.metaKey && !['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) toggleTheme()
}
watch(tablet, (v) => (ui.sidebarCollapsed = v))
onMounted(() => { installAppContextMenu(); window.addEventListener('keydown', keys); if (tablet.value) ui.sidebarCollapsed = true })
onBeforeUnmount(() => window.removeEventListener('keydown', keys))
</script>

<template>
  <NebulaProvider :density="densityParam" :locale="localeParam" :region="regionParam">

  <div class="app" :class="{ mobile }">
    <AppSidebar v-if="!mobile" />
    <main class="main">
      <AppTopbar :mobile="mobile" />
      <TabStrip />
      <div class="views">
        <Transition v-for="t in ws.tabs" :key="t.id" name="view">
          <section v-show="ws.active === t.id" class="pane" :aria-label="t.title" :inert="ws.active !== t.id">
            <component :is="views[t.view]" :mode="t.view" v-bind="t.params ?? {}" :tab-id="t.id" />
          </section>
        </Transition>
      </div>
    </main>
  </div>

  <Teleport to="body">
    <Transition name="fade"><div v-if="mobile && ui.mobileNav" class="mscrim" @click="ui.mobileNav = false" /></Transition>
    <Transition name="pop">
      <div v-if="mobile && ui.mobileNav" class="glass msheet" style="transform-origin: 28px 28px">
        <AppSidebar floating />
        <NButton class="mclose" icon="close" variant="bordered" size="sm" label="Cerrar navegación" @click="ui.mobileNav = false" />
      </div>
    </Transition>
  </Teleport>
  </NebulaProvider>
</template>

<style scoped>
.app { position: relative; z-index: 1; display: flex; gap: var(--sp-5); height: 100vh; height: 100dvh; padding: var(--sp-5); }
.main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: var(--sp-4); }
.views { position: relative; flex: 1; min-height: 0; }
.pane { position: absolute; inset: 0; overflow-y: auto; overflow-x: hidden; padding: 6px 10px 120px; margin: 0 -10px; }
.app.mobile { padding: var(--sp-3) var(--sp-4); gap: 0; }
.mscrim { position: fixed; inset: 0; z-index: 1090; background: var(--scrim); backdrop-filter: blur(8px); }
.msheet { position: fixed; z-index: 1091; left: 12px; top: 12px; bottom: 12px; width: min(340px, calc(100vw - 24px)); border-radius: var(--r-card); padding: var(--sp-2); background: var(--glass-bg-strong); }
.mclose { position: absolute; right: 18px; top: 20px; }
</style>
