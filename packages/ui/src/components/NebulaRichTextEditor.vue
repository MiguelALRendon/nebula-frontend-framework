<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import NebulaButton from './NebulaButton.vue'
import NebulaField from './NebulaField.vue'
import NebulaSkeleton from './NebulaSkeleton.vue'
import NebulaAlert from './NebulaAlert.vue'
import { useI18n } from '../utils/i18n'
import { richTextLoader } from '../utils/lazy/richText'
import { rovingTarget } from '../utils/roving'
import { safeLink, sanitizeRichHtml } from '../utils/richTextHtml'
import { TOOL_DEFINITIONS } from '../utils/richTextTools'
import { RICH_TEXT_TOOLS, type RichTextEditorInstance, type RichTextLibrary, type RichTextErrorReason, type RichTextTool } from '../utils/richTextTypes'

const props = withDefaults(defineProps<{ modelValue?: string; label?: string; placeholder?: string; disabled?: boolean; toolbar?: RichTextTool[] }>(), {
  modelValue: '',
  toolbar: () => [...RICH_TEXT_TOOLS],
})
const emit = defineEmits<{ 'update:modelValue': [html: string]; ready: []; error: [reason: RichTextErrorReason] }>()

const i18n = useI18n()
const host = ref<HTMLElement | null>(null)
const bar = ref<HTMLElement | null>(null)
const linkRow = ref<HTMLElement | null>(null)
const status = ref<'loading' | 'ready' | 'error'>('loading')
const empty = ref(true)
const revision = ref(0)
const rover = ref<RichTextTool>('bold')
const linkOpen = ref(false)
const linkUrl = ref('')
const linkError = ref('')
const announcement = ref('')

let editor: RichTextEditorInstance | undefined
let library: RichTextLibrary | undefined
let alive = true

const heading = computed(() => props.label || i18n.t('nebula.richtexteditor.label'))
const tools = computed(() => RICH_TEXT_TOOLS.filter((tool) => props.toolbar.includes(tool)))
const interactive = computed(() => status.value === 'ready' && !props.disabled)
const states = computed(() => {
  void revision.value
  return tools.value.map((tool) => {
    const definition = TOOL_DEFINITIONS[tool]
    const ready = interactive.value && editor !== undefined
    return {
      id: tool,
      icon: definition.icon,
      pressed: ready && (definition.active?.(editor!) ?? false),
      enabled: ready && (definition.enabled?.(editor!) ?? true),
    }
  })
})
const enabledTools = computed(() => states.value.filter((state) => state.enabled))
const stop = computed(() => (enabledTools.value.some((state) => state.id === rover.value) ? rover.value : (enabledTools.value[0]?.id ?? tools.value[0])))
const linkActive = computed(() => states.value.some((state) => state.id === 'link' && state.pressed))

function html(): string {
  return !editor || editor.isEmpty ? '' : sanitizeRichHtml(editor.getHTML())
}

function refresh(): void {
  revision.value += 1
  empty.value = editor?.isEmpty ?? true
}

function emitHtml(): void {
  refresh()
  emit('update:modelValue', html())
}

function applyDisabled(): void {
  editor?.setEditable(!props.disabled)
  const textbox = host.value?.querySelector('[role="textbox"]')
  if (props.disabled) textbox?.setAttribute('aria-disabled', 'true')
  else textbox?.removeAttribute('aria-disabled')
}

function focusTool(id: RichTextTool): void {
  rover.value = id
  void nextTick(() => bar.value?.querySelector<HTMLElement>(`[data-tool="${id}"]`)?.focus())
}

function onToolbarKeydown(event: KeyboardEvent): void {
  const from = (event.target as HTMLElement).closest<HTMLElement>('[data-tool]')?.dataset.tool
  if (!from) return
  const next = rovingTarget(enabledTools.value, from, event.key, 'horizontal')
  if (!next) return
  event.preventDefault()
  focusTool(next.id)
}

function openLink(): void {
  if (!editor) return
  linkUrl.value = String(editor.getAttributes('link').href ?? '')
  linkError.value = ''
  linkOpen.value = true
  void nextTick(() => linkRow.value?.querySelector<HTMLElement>('input')?.focus())
}

function closeLink(): void {
  linkOpen.value = false
  linkError.value = ''
  focusTool('link')
}

function applyLink(): void {
  if (!editor) return
  const text = linkUrl.value.trim()
  if (text === '') return removeLink()
  const href = safeLink(text)
  if (href === null) {
    linkError.value = i18n.t('nebula.richtexteditor.linkInvalid')
    emit('error', 'invalid-link')
    return
  }
  editor.chain().focus().extendMarkRange('link').setLink({ href }).run()
  announcement.value = i18n.t('nebula.richtexteditor.linkApplied')
  closeLink()
}

function removeLink(): void {
  editor?.chain().focus().extendMarkRange('link').unsetLink().run()
  announcement.value = i18n.t('nebula.richtexteditor.linkRemoved')
  closeLink()
}

function onLinkKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    event.preventDefault()
    closeLink()
  } else if (event.key === 'Enter' && (event.target as HTMLElement).tagName === 'INPUT') {
    event.preventDefault()
    applyLink()
  }
}

function activate(id: RichTextTool): void {
  rover.value = id
  if (!editor) return
  if (id === 'link') return openLink()
  TOOL_DEFINITIONS[id].run?.(editor.chain().focus()).run()
}

async function start(): Promise<void> {
  try {
    library = await richTextLoader.load()
    const { Editor, StarterKit } = library
    if (!alive || !host.value) return
    editor = new Editor({
      element: host.value,
      content: sanitizeRichHtml(props.modelValue),
      editable: !props.disabled,
      extensions: [
        StarterKit.configure({
          heading: { levels: [2, 3] },
          blockquote: false,
          code: false,
          codeBlock: false,
          strike: false,
          horizontalRule: false,
          dropcursor: false,
          trailingNode: false,
          link: {
            openOnClick: false,
            autolink: true,
            linkOnPaste: true,
            defaultProtocol: 'https',
            protocols: ['mailto'],
            isAllowedUri: (url: string) => safeLink(url) !== null,
            HTMLAttributes: { rel: 'noopener noreferrer nofollow', target: null },
          },
        }),
      ],
      editorProps: {
        attributes: { role: 'textbox', 'aria-multiline': 'true', 'aria-label': heading.value },
        transformPastedHTML: sanitizeRichHtml,
      },
    })
    editor.on('update', emitHtml)
    editor.on('transaction', refresh)
    editor.on('selectionUpdate', refresh)
    applyDisabled()
    status.value = 'ready'
    refresh()
    emit('ready')
  } catch {
    if (!alive) return
    status.value = 'error'
    emit('error', 'load-failed')
  }
}

watch(
  () => props.modelValue,
  (value) => {
    if (!editor) return
    const incoming = sanitizeRichHtml(value)
    if (incoming === html()) return
    editor.commands.setContent(incoming, { emitUpdate: false })
    library?.clearHistory(editor)
    refresh()
  },
)
watch(() => props.disabled, applyDisabled)
watch(heading, (value) => host.value?.querySelector('[role="textbox"]')?.setAttribute('aria-label', value))

onMounted(() => void start())
onBeforeUnmount(() => {
  alive = false
  editor?.destroy()
  editor = undefined
  library = undefined
})
</script>

<template>
  <section class="rte" :data-state="status" :data-disabled="disabled || undefined">
    <div
      v-if="tools.length > 0"
      ref="bar"
      class="toolbar"
      role="toolbar"
      aria-orientation="horizontal"
      :aria-label="i18n.t('nebula.richtexteditor.toolbar')"
      @keydown="onToolbarKeydown"
    >
      <NebulaButton
        v-for="state in states"
        :key="state.id"
        class="tool"
        size="sm"
        variant="bordered"
        :icon="state.icon"
        :icon-filled="state.pressed"
        :label="i18n.t(`nebula.richtexteditor.${state.id}`)"
        :disabled="!state.enabled"
        :aria-pressed="state.id === 'undo' || state.id === 'redo' ? undefined : state.pressed"
        :tabindex="stop === state.id ? 0 : -1"
        :data-tool="state.id"
        @click="activate(state.id)"
      />
    </div>
    <div v-if="linkOpen" ref="linkRow" class="link-row" role="group" :aria-label="i18n.t('nebula.richtexteditor.linkGroup')" @keydown="onLinkKeydown">
      <NebulaField v-model="linkUrl" class="link-field" :label="i18n.t('nebula.richtexteditor.linkUrl')" :error="linkError || undefined" />
      <div class="link-actions">
        <NebulaButton size="sm" icon="check" @click="applyLink">{{ i18n.t('nebula.richtexteditor.linkApply') }}</NebulaButton>
        <NebulaButton v-if="linkActive" size="sm" variant="bordered" icon="trash" @click="removeLink">{{
          i18n.t('nebula.richtexteditor.linkRemove')
        }}</NebulaButton>
        <NebulaButton size="sm" variant="bordered" icon="close" @click="closeLink">{{ i18n.t('nebula.richtexteditor.linkCancel') }}</NebulaButton>
      </div>
    </div>
    <div v-if="status === 'loading'" class="state" role="status" :aria-label="i18n.t('nebula.richtexteditor.loading')">
      <NebulaSkeleton h="1.5rem" />
      <NebulaSkeleton h="1.5rem" w="70%" />
    </div>
    <NebulaAlert v-else-if="status === 'error'" tone="error">{{ i18n.t('nebula.richtexteditor.loadError') }}</NebulaAlert>
    <div v-show="status === 'ready'" class="surface">
      <span v-if="empty && placeholder" class="placeholder" aria-hidden="true">{{ placeholder }}</span>
      <div ref="host" class="content"></div>
    </div>
    <div class="sr-only" aria-live="polite">{{ announcement }}</div>
  </section>
</template>

<style scoped>
.rte {
  display: flex;
  flex-direction: column;
  gap: var(--sp-3);
  min-width: 0;
}
.toolbar,
.link-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--sp-2);
}
.tool[aria-pressed='true'] {
  background: var(--primary-tint);
  box-shadow: var(--inset), var(--ring-primary);
}
.link-row {
  display: flex;
  flex-direction: column;
  gap: var(--sp-3);
  padding: var(--sp-4);
  border-radius: var(--r-sm);
  background: var(--card);
  box-shadow: var(--card-shadow);
}
.state {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2);
}
.surface {
  position: relative;
  min-width: 0;
  border-radius: var(--r-sm);
  background: var(--surface);
  box-shadow: var(--inset), var(--ring-primary);
}
.surface:has(:focus-visible) {
  outline: var(--focus-w) solid var(--focus);
  outline-offset: var(--focus-off);
}
.placeholder {
  position: absolute;
  inset: var(--sp-4);
  color: var(--text-2);
  pointer-events: none;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.content :deep(.ProseMirror) {
  min-height: calc(var(--h-control) * 3);
  max-height: 60vh;
  overflow: auto;
  padding: var(--sp-4);
  outline: none;
  color: var(--text);
  font-family: var(--font-ui);
  font-size: var(--fs-md);
  line-height: var(--lh-ui);
  overflow-wrap: anywhere;
}
.content :deep(.ProseMirror > :first-child) {
  margin-top: 0;
}
.content :deep(.ProseMirror > :last-child) {
  margin-bottom: 0;
}
.content :deep(.ProseMirror p) {
  margin: 0 0 var(--sp-3);
}
.content :deep(.ProseMirror h2),
.content :deep(.ProseMirror h3) {
  margin: var(--sp-4) 0 var(--sp-2);
  font-family: var(--font-display);
}
.content :deep(.ProseMirror h2) {
  font-size: var(--fs-xl);
}
.content :deep(.ProseMirror h3) {
  font-size: var(--fs-lg);
}
.content :deep(.ProseMirror ul),
.content :deep(.ProseMirror ol) {
  margin: 0 0 var(--sp-3);
  padding-left: var(--sp-6);
}
.content :deep(.ProseMirror a) {
  color: var(--link-strong);
  text-decoration: underline;
}
.content :deep(.ProseMirror[contenteditable='false']) {
  color: var(--text-2);
  cursor: not-allowed;
}
</style>
