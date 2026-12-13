<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { NIcon, NButton, NLoader, openMenu, vTooltip, type MenuItem } from '@nebula/ui'
import NavNode from './NavNode.vue'
import { nav, type NavItem } from './navTree'
import { ui } from '@/stores/ui'
import { ws, openView } from '@/stores/workspace'
import { projectFilter } from '@/stores/filters'

const props = defineProps<{ floating?: boolean }>()
const collapsed = computed(() => !props.floating && ui.sidebarCollapsed)
const q = ref('')
const open = reactive<Record<string, boolean>>({ projects: true })

const activeId = computed(() => {
  const t = ws.tabs.find((x) => x.id === ws.active)
  const view = t?.parent ? ws.tabs.find((p) => p.id === t.parent)?.view : t?.view
  if (view === 'projects') return projectFilter.value ? `p-${projectFilter.value === 'completado' ? 'done' : projectFilter.value}` : 'projects'
  return view ?? 'home'
})

const match = (i: NavItem): boolean => i.label.toLowerCase().includes(q.value.toLowerCase()) || !!i.children?.some(match)
const groups = computed(() => nav.map((g) => ({ ...g, items: g.items.filter(match) })).filter((g) => g.items.length))

function go(item: NavItem, ev: MouseEvent) {
  if (collapsed.value && item.children?.length) {
    const r = (ev.currentTarget as HTMLElement).getBoundingClientRect()
    const flat = (c: NavItem[], pre = ''): MenuItem[] =>
      c.flatMap((x) =>
        x.children
          ? [{ label: pre + x.label, disabled: false, action: () => x.view && go(x, ev) }, ...flat(x.children, '— ')]
          : [{ label: pre + x.label, action: () => go(x, ev) }],
      )
    openMenu(
      [{ label: item.label, icon: item.icon, action: () => go({ ...item, children: undefined }, ev) }, { divider: true }, ...flat(item.children)],
      r.right + 10,
      r.top,
      { title: item.label },
    )
    return
  }
  if (item.children?.length && !item.view) {
    open[item.id] = !open[item.id]
    return
  }
  if (item.view) {
    projectFilter.value = item.view === 'projects' ? (item.filter ?? '') : projectFilter.value
    openView(item.view)
    if (item.children?.length) open[item.id] = true
    ui.mobileNav = false
  }
}
const toggle = (id: string) => (open[id] = !open[id])
</script>

<template>
  <nav class="side" :class="{ collapsed, floating }" aria-label="Navegación principal">
    <div class="top">
      <a class="brand" href="#" aria-label="Nébula" @click.prevent="openView('home')">
        <NLoader :size="38" mode="hover" />
        <span v-if="!collapsed" class="name">Nébula</span>
      </a>
      <NButton
        v-if="!floating"
        :icon="collapsed ? 'expand' : 'collapse'"
        variant="bordered"
        size="sm"
        :label="collapsed ? 'Expandir barra lateral' : 'Contraer barra lateral'"
        v-tooltip="collapsed ? 'Expandir' : 'Contraer'"
        @click="ui.sidebarCollapsed = !ui.sidebarCollapsed"
      />
    </div>

    <div v-if="!collapsed" class="search">
      <NIcon name="search" :size="17" />
      <input v-model="q" type="search" placeholder="Buscar módulo…" aria-label="Buscar módulo" />
    </div>
    <button v-else class="search-mini" aria-label="Buscar módulo" v-tooltip="'Buscar módulo'" @click="ui.sidebarCollapsed = false"
      ><NIcon name="search" :size="19"
    /></button>

    <div class="scroll">
      <section v-for="g in groups" :key="g.label" class="grp">
        <h2 v-if="!collapsed" class="gl">{{ g.label }}</h2>
        <hr v-else />
        <ul>
          <template v-for="it in g.items" :key="it.id">
            <NavNode
              v-if="!collapsed"
              :item="it"
              :depth="0"
              :collapsed="false"
              :open="open"
              :active-id="activeId"
              :force-open="!!q"
              @go="go"
              @toggle="toggle"
            />
            <NavNode
              v-else
              v-tooltip="it.label"
              :item="it"
              :depth="0"
              :collapsed="true"
              :open="open"
              :active-id="activeId"
              :force-open="false"
              @go="go"
              @toggle="toggle"
            />
          </template>
        </ul>
      </section>
      <p v-if="!groups.length" class="none">Ningún módulo coincide con «{{ q }}».</p>
    </div>
  </nav>
</template>

<style scoped>
.side {
  width: 288px;
  height: 100%;
  display: flex;
  flex-direction: column;
  gap: var(--sp-4);
  padding: var(--sp-5) var(--sp-4);
  background: var(--card);
  border-radius: var(--r-card);
  box-shadow: var(--card-shadow);
  transition: width 520ms var(--ease-out);
  overflow: hidden;
}
.side.collapsed {
  width: 88px;
  padding-inline: var(--sp-3);
  align-items: center;
}
.side.floating {
  width: 100%;
  box-shadow: none;
  background: transparent;
}
.top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--sp-2);
  padding: 0 var(--sp-2);
}
.collapsed .top {
  flex-direction: column;
  gap: var(--sp-4);
  padding: 0;
}
.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
  color: var(--text);
  border-radius: var(--r-pill);
}
.name {
  font-family: var(--font-display);
  font-weight: var(--fw-bold);
  font-size: 1.3rem;
  letter-spacing: -0.02em;
}
.search {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 44px;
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
  background: none;
  outline: 0;
  color: var(--text);
  font-size: var(--fs-md);
}
.search input::placeholder {
  color: var(--text-3);
}
.search-mini {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  box-shadow: var(--elev-1);
  color: var(--text-2);
}
.search-mini:hover {
  box-shadow: var(--elev-2);
}
.search-mini:active {
  box-shadow: var(--inset);
}
.scroll {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  display: flex;
  flex-direction: column;
  gap: var(--sp-4);
  padding: 0 2px;
  margin: 0 -2px;
  width: calc(100% + 4px);
}
.gl {
  font-family: var(--font-ui);
  font-size: var(--fs-xs);
  font-weight: var(--fw-bold);
  text-transform: uppercase;
  letter-spacing: 0.09em;
  color: var(--text-3);
  padding: 0 var(--sp-4);
  margin-bottom: var(--sp-2);
}
.grp ul {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
hr {
  border: 0;
  height: 1px;
  background: var(--divider);
  margin: 0 var(--sp-3) var(--sp-3);
}
.collapsed .grp ul {
  align-items: center;
}
.collapsed :deep(.item) {
  width: 48px;
  padding: 0;
  justify-content: center;
  border-radius: 50%;
  height: 48px;
}
.collapsed :deep(.row-wrap) {
  width: 48px;
}
.none {
  padding: var(--sp-4);
  color: var(--text-3);
  font-size: var(--fs-sm);
}
</style>
