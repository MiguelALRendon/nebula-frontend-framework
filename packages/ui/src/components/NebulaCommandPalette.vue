<script setup lang="ts">
import { computed, nextTick, ref, toRef, useId, watch, watchEffect } from 'vue'
import NebulaIcon from './NebulaIcon.vue'
import NebulaSearchInput from './NebulaSearchInput.vue'
import NebulaKbd from './NebulaKbd.vue'
import { searchCommands, type CommandAction, type CommandChoice, type CommandResult } from '../utils/commandSearch'
import { registerHotkey } from '../utils/hotkeys'
import { hotkeyKeys, matchesHotkey, parseHotkey } from '../utils/hotkeyMatch'
import { useI18n } from '../utils/i18n'
import { lastPointer, trackPointer } from '../utils/pointer'
import type { NavGroup } from '../utils/shell/nav'
import { useOverlay } from '../utils/useOverlay'

const props = withDefaults(defineProps<{ open: boolean; modules?: NavGroup[]; actions?: CommandAction[]; hotkey?: string; maxResults?: number }>(), {
  modules: () => [],
  actions: () => [],
  hotkey: 'mod+k',
  maxResults: 50,
})
const emit = defineEmits<{ 'update:open': [open: boolean]; select: [choice: CommandChoice] }>()

const i18n = useI18n()
const uid = useId()
trackPointer()
const panel = ref<HTMLElement | null>(null)
const query = ref('')
const active = ref(0)

const listId = `${uid}-list`
const optionId = (index: number): string => `${uid}-option-${index}`
const found = computed(() => searchCommands(query.value, props.modules, props.actions))
const limit = computed(() => (Number.isFinite(props.maxResults) && props.maxResults > 0 ? Math.floor(props.maxResults) : 50))
const shown = computed(() => found.value.slice(0, limit.value))
const activeDescendant = computed(() => (shown.value.length ? optionId(Math.min(active.value, shown.value.length - 1)) : undefined))
const summary = computed(() => {
  if (!found.value.length) return i18n.t('nebula.commandpalette.empty')
  const count = shown.value.length
  return count === 1 ? i18n.t('nebula.commandpalette.resultsOne') : i18n.t('nebula.commandpalette.resultsMany', { count })
})

function close(): void {
  emit('update:open', false)
}

const overlay = useOverlay(toRef(props, 'open'), panel, close)

watch(
  () => props.open,
  (open) => {
    if (open) query.value = ''
  },
)
watch(query, () => (active.value = 0))

function onEnter(element: Element): void {
  const surface = element as HTMLElement
  surface.style.transformOrigin = `${lastPointer.x - surface.offsetLeft}px ${lastPointer.y - surface.offsetTop}px`
}

function choose(result: CommandResult | undefined): void {
  if (!result) return
  try {
    if (result.choice.kind === 'action') result.choice.action.run()
  } finally {
    emit('select', result.choice)
    close()
  }
}

async function move(step: 1 | -1): Promise<void> {
  const count = shown.value.length
  if (!count) return
  active.value = (active.value + step + count) % count
  await nextTick()
  document.getElementById(optionId(active.value))?.scrollIntoView?.({ block: 'nearest' })
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault()
    void move(event.key === 'ArrowDown' ? 1 : -1)
  } else if (event.key === 'Enter' && !event.isComposing) {
    event.preventDefault()
    choose(shown.value[active.value])
  }
}

const isMac = (): boolean => typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform)

watchEffect((onCleanup) => {
  const hotkey = typeof window === 'undefined' ? null : parseHotkey(props.hotkey)
  if (!hotkey) return
  const listener = (event: KeyboardEvent): void => {
    if (event.defaultPrevented || !matchesHotkey(event, hotkey)) return
    event.preventDefault()
    if (!props.open) emit('update:open', true)
  }
  const unregister = registerHotkey({ keys: hotkeyKeys(hotkey, isMac()).join('+'), label: i18n.t('nebula.commandpalette.hotkey') })
  window.addEventListener('keydown', listener)
  onCleanup(() => {
    window.removeEventListener('keydown', listener)
    unregister()
  })
})

const inputAttrs = computed(() => ({
  role: 'combobox' as const,
  spellcheck: false,
  'aria-autocomplete': 'list' as const,
  'aria-expanded': true,
  'aria-controls': listId,
  'aria-activedescendant': activeDescendant.value,
}))
const optionKind = (result: CommandResult): string => i18n.t(`nebula.commandpalette.${result.kind}`)
const resultIcon = (result: CommandResult) => result.icon ?? (result.kind === 'module' ? 'folder' : 'zap')
</script>

<template>
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="open" class="scrim" data-modal-layer :style="{ zIndex: overlay.zIndex(0) }" @click="overlay.onScrimClick" />
    </Transition>
    <div class="layer" data-modal-layer :style="{ zIndex: overlay.zIndex(1) }">
      <Transition name="pop" appear @enter="onEnter">
        <div v-if="open" ref="panel" class="glass palette" role="dialog" aria-modal="true" :aria-label="i18n.t('nebula.commandpalette.label')">
          <div @keydown="onKeydown">
            <NebulaSearchInput
              v-model="query"
              :label="i18n.t('nebula.commandpalette.input')"
              :placeholder="i18n.t('nebula.commandpalette.placeholder')"
              :debounce="0"
              shortcut=""
              :input-attrs="inputAttrs"
            />
          </div>
          <ul :id="listId" class="results" role="listbox" :aria-label="i18n.t('nebula.commandpalette.results')" @mousedown.prevent>
            <li
              v-for="(result, index) in shown"
              :id="optionId(index)"
              :key="index"
              class="option"
              :class="{ current: index === active }"
              role="option"
              :aria-selected="index === active"
              @pointermove="active = index"
              @click="choose(result)"
            >
              <NebulaIcon :name="resultIcon(result)" :size="18" />
              <span class="text">
                <span class="label">{{ result.label }}</span>
                <span v-if="result.path" class="path">{{ result.path }}</span>
              </span>
              <span class="kind">{{ optionKind(result) }}</span>
            </li>
          </ul>
          <p v-if="!found.length" class="empty">{{ i18n.t('nebula.commandpalette.empty') }}</p>
          <p v-else-if="found.length > shown.length" class="empty">{{
            i18n.t('nebula.commandpalette.truncated', { shown: shown.length, total: found.length })
          }}</p>
          <div class="hints" aria-hidden="true">
            <span><NebulaKbd :keys="['up', 'down']" /> {{ i18n.t('nebula.commandpalette.hintMove') }}</span>
            <span><NebulaKbd :keys="['enter']" /> {{ i18n.t('nebula.commandpalette.hintRun') }}</span>
            <span><NebulaKbd :keys="['escape']" /> {{ i18n.t('nebula.commandpalette.hintClose') }}</span>
          </div>
          <div class="sr-only" role="status" aria-live="polite">{{ summary }}</div>
        </div>
      </Transition>
    </div>
  </Teleport>
</template>

<style scoped src="../styles/scrim.css"></style>

<style scoped>
.layer {
  position: fixed;
  inset: 0;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  justify-items: center;
  align-items: start;
  padding: calc(var(--sp-9) + var(--sp-4)) var(--sp-4) var(--sp-4);
  pointer-events: none;
}
.palette {
  display: flex;
  flex-direction: column;
  gap: var(--sp-3);
  width: min(var(--window-w-lg), 100%);
  max-height: calc(100vh - var(--sp-9) * 2);
  padding: var(--sp-4);
  border-radius: var(--r-card);
  background: var(--glass-bg-strong);
  color: var(--text);
  overflow-wrap: anywhere;
  pointer-events: auto;
}
.results {
  display: flex;
  flex-direction: column;
  gap: var(--sp-1);
  margin: 0;
  padding: 0;
  list-style: none;
  overflow-y: auto;
}
.results:empty {
  display: none;
}
.option {
  display: flex;
  flex: none;
  align-items: center;
  gap: var(--sp-3);
  min-height: var(--h-row);
  padding: var(--sp-2) var(--sp-4);
  border-radius: var(--r-md);
  cursor: pointer;
}
.option.current {
  background: var(--selected-bg);
  box-shadow: var(--ring-primary);
}
.text {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
}
.path,
.kind {
  color: var(--text-2);
  font-size: var(--fs-sm);
}
.kind {
  flex: none;
}
.empty {
  margin: 0;
  padding: var(--sp-3) var(--sp-4);
  color: var(--text-2);
}
.hints {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp-2) var(--sp-4);
  color: var(--text-2);
  font-size: var(--fs-sm);
}
@media (max-width: 720px) {
  .hints {
    display: none;
  }
}
</style>
