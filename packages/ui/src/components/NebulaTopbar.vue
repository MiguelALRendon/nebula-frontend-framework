<script setup lang="ts">
import { computed, ref, useSlots, type InputHTMLAttributes } from 'vue'
import NButton from './NButton.vue'
import NebulaSearchInput from './NebulaSearchInput.vue'
import NIcon from './NIcon.vue'
import { useI18n } from '../utils/i18n'
import { useShell } from '../utils/shell/context'
import { useShellValue } from '../utils/shell/model'
import type { ShellCrumb } from '../utils/shell/nav'

const props = withDefaults(
  defineProps<{
    crumbs?: ShellCrumb[]
    title?: string
    mobile?: boolean
    searchId?: string
    shortcutHint?: string
    search?: string
    searchPlaceholder?: string
  }>(),
  {
    crumbs: undefined,
    title: undefined,
    mobile: undefined,
    searchId: 'nebula-topbar-search',
    shortcutHint: undefined,
    search: undefined,
    searchPlaceholder: undefined,
  },
)
const emit = defineEmits<{
  'update:search': [search: string]
  'menu-click': []
  'search-submit': [query: string]
  'crumb-click': [crumb: ShellCrumb, index: number, event: MouseEvent]
}>()

const i18n = useI18n()
const slots = useSlots()
const shell = useShell()
const crumbs = computed(() => props.crumbs ?? shell?.crumbs.value ?? [])
const title = computed(() => props.title ?? shell?.title.value)
const mobile = computed(() => props.mobile ?? shell?.mobile.value ?? false)
const field = ref<InstanceType<typeof NebulaSearchInput> | null>(null)
const inside = ref(false)
const dismissed = ref(false)

const query = useShellValue(
  () => props.search,
  undefined,
  '',
  (value) => emit('update:search', value),
)
const hasResults = computed(() => !!slots['search-results'])
const open = computed(() => hasResults.value && inside.value && !dismissed.value && query.value.trim() !== '')
const panelId = computed(() => `${props.searchId}-panel`)

const inputAttrs = computed<InputHTMLAttributes>(() => ({
  role: hasResults.value ? 'combobox' : undefined,
  'aria-haspopup': hasResults.value ? 'dialog' : undefined,
  'aria-expanded': hasResults.value ? open.value : undefined,
  'aria-controls': open.value ? panelId.value : undefined,
}))

function type(value: string): void {
  dismissed.value = false
  query.value = value
}

function leave(event: FocusEvent): void {
  if ((event.currentTarget as HTMLElement).contains(event.relatedTarget as Node | null)) return
  inside.value = false
  dismissed.value = false
}

function escape(event: KeyboardEvent): void {
  if (!open.value) return
  event.preventDefault()
  event.stopPropagation()
  dismissed.value = true
  field.value?.focus()
}

function openNavigation(): void {
  emit('menu-click')
  shell?.openMobileNav()
}

function pickCrumb(crumb: ShellCrumb, index: number, event: MouseEvent): void {
  if (!crumb.href) event.preventDefault()
  emit('crumb-click', crumb, index, event)
  if (props.crumbs === undefined) shell?.openCrumb(crumb)
}
</script>

<template>
  <header class="n-topbar" :class="{ mobile }">
    <NButton v-if="mobile" class="tb-menu" icon="menu" variant="bordered" :label="i18n.t('nebula.topbar.openNavigation')" @click="openNavigation" />
    <div class="tb-title">
      <ol v-if="crumbs.length && !mobile" class="tb-crumbs" :aria-label="i18n.t('nebula.topbar.breadcrumb')">
        <li v-for="(crumb, index) in crumbs" :key="index">
          <a class="tb-crumb" :href="crumb.href ?? '#'" @click="pickCrumb(crumb, index, $event)">{{ crumb.label }}</a>
          <NIcon name="right" :size="12" :stroke="3" />
        </li>
      </ol>
      <slot name="title">
        <h1 v-if="title" class="tb-heading">{{ title }}</h1>
      </slot>
    </div>

    <div class="tb-search" @focusin="inside = true" @focusout="leave" @keydown.esc.capture="escape">
      <NebulaSearchInput
        :id="searchId"
        ref="field"
        :model-value="query"
        :label="i18n.t('nebula.topbar.search')"
        :placeholder="searchPlaceholder ?? i18n.t('nebula.topbar.searchPlaceholder')"
        :debounce="0"
        shortcut=""
        :hint="shortcutHint"
        :input-attrs="inputAttrs"
        @update:model-value="type"
        @submit="(value) => emit('search-submit', value)"
      />
      <div v-if="open" :id="panelId" class="glass tb-results" role="dialog" tabindex="-1" :aria-label="i18n.t('nebula.topbar.results')">
        <slot name="search-results" :query="query" />
      </div>
    </div>

    <div v-if="$slots.actions || $slots.user" class="tb-end">
      <slot name="actions" />
      <slot name="user" />
    </div>
  </header>
</template>

<style scoped>
.n-topbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--sp-4);
  min-height: var(--h-control-lg);
  padding-inline: var(--sp-2);
  color: var(--text);
}
.tb-title {
  flex: 1 1 var(--shell-title-min);
  min-width: 0;
}
.tb-crumbs {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp-1);
  font-size: var(--fs-xs);
  font-weight: var(--fw-medium);
  color: var(--text-3);
}
.tb-crumbs li {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: var(--sp-1);
}
.tb-crumb {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: var(--tap);
  min-height: var(--tap);
  border-radius: var(--r-pill);
  overflow-wrap: anywhere;
  color: var(--link-strong);
  text-decoration: none;
}
.tb-crumb:hover {
  text-decoration: underline;
}
.tb-crumb:active {
  box-shadow: var(--inset);
}
.tb-heading {
  overflow: hidden;
  font-size: var(--fs-2xl);
  text-overflow: ellipsis;
  white-space: nowrap;
}
.tb-search {
  position: relative;
  flex: 0 1 var(--shell-search-w);
  min-width: min(100%, var(--shell-search-min));
  transition: flex-basis var(--dur-swing) var(--ease-out);
}
.tb-search:focus-within {
  flex-basis: var(--shell-search-w-focus);
}
.tb-results {
  position: absolute;
  z-index: var(--z-dropdown);
  top: calc(100% + var(--sp-2));
  inset-inline: 0;
  max-height: 60dvh;
  overflow-y: auto;
  padding: var(--sp-2);
  border-radius: var(--r-md);
  background: var(--glass-bg-strong);
  color: var(--text);
  animation: fade-in var(--dur) var(--ease-out);
}
.tb-end {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--sp-3);
}
.mobile {
  gap: var(--sp-3);
  padding-inline: 0;
}
.mobile .tb-title {
  order: 2;
  flex-basis: 100%;
}
.mobile .tb-search {
  order: 3;
  flex: 1 1 100%;
}
.mobile .tb-end {
  order: 1;
  margin-inline-start: auto;
  gap: var(--sp-2);
}
.mobile .tb-heading {
  font-size: var(--fs-xl);
}
</style>
