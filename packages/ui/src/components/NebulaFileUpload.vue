<script setup lang="ts">
import { computed, ref, useId, watch } from 'vue'
import NebulaIcon from './NebulaIcon.vue'
import NebulaProgress from './NebulaProgress.vue'
import { useI18n } from '../utils/i18n'
import { formatNumber, formatSize } from '../utils/region'
import { partitionFiles, type UploadRejection } from '../utils/fileRules'
import { resolveStatus } from '../utils/status'

export type UploadStatus = 'en-cola' | 'subiendo' | 'completado' | 'fallido'
export interface UploadFile {
  id: string
  name: string
  size: number
  status: UploadStatus
  progress?: number
  error?: string
}
export type { UploadRejection }

const props = withDefaults(
  defineProps<{
    files?: UploadFile[]
    accept?: string[]
    maxSize?: number
    maxFiles?: number
    multiple?: boolean
    dragDrop?: boolean
    showList?: boolean
    showProgress?: boolean
    label?: string
    disabled?: boolean
  }>(),
  { files: () => [], multiple: true, dragDrop: true, showList: true, showProgress: true },
)
const emit = defineEmits<{ select: [files: File[]]; reject: [rejection: UploadRejection]; remove: [id: string]; retry: [id: string]; cancel: [id: string] }>()

const i18n = useI18n()
const id = useId()
const root = ref<HTMLElement | null>(null)
const picker = ref<HTMLInputElement | null>(null)
let pendingFocus: number | null = null
const over = ref(false)
const rejected = ref<{ name: string; reason: UploadRejection['reason'] }[]>([])

const limits = computed(() => {
  const parts = [props.accept?.length ? i18n.t('nebula.fileUpload.types', { types: props.accept.join(', ') }) : i18n.t('nebula.fileUpload.anyType')]
  if (props.maxSize !== undefined) parts.push(i18n.t('nebula.fileUpload.maxSize', { size: formatSize(props.maxSize) }))
  if (props.maxFiles !== undefined) parts.push(i18n.t('nebula.fileUpload.maxFiles', { n: props.maxFiles }))
  return parts
})

function take(list: File[]): void {
  if (props.disabled || list.length === 0) return
  const capacity = Math.min(props.maxFiles ?? Infinity, props.multiple ? Infinity : 1) - props.files.length
  const { accepted, refused } = partitionFiles(list, { accept: props.accept, maxSize: props.maxSize, capacity })
  rejected.value = refused.map(({ file, reason }) => ({ name: file.name, reason }))
  for (const rejection of refused) emit('reject', rejection)
  if (accepted.length > 0) emit('select', accepted)
}

function discard(action: 'remove' | 'cancel', file: UploadFile, index: number): void {
  pendingFocus = index
  if (action === 'remove') emit('remove', file.id)
  else emit('cancel', file.id)
}

watch(
  () => props.files.map((file) => `${file.id}:${file.status}`).join(),
  () => {
    if (pendingFocus === null) return
    const index = pendingFocus
    pendingFocus = null
    if (document.activeElement && document.activeElement !== document.body) return
    const buttons = root.value?.querySelectorAll<HTMLElement>('.fu-remove') ?? []
    const target = buttons[Math.min(index, buttons.length - 1)] ?? root.value?.querySelector<HTMLElement>('.fu-choose')
    target?.focus()
  },
  { flush: 'post' },
)

function pickFiles(): void {
  if (!props.disabled) picker.value?.click()
}

function onChange(event: Event): void {
  const field = event.target as HTMLInputElement
  take([...(field.files ?? [])])
  field.value = ''
}

function onDragOver(event: DragEvent): void {
  event.preventDefault()
  if (!props.disabled) over.value = true
}

function onDragLeave(event: DragEvent): void {
  const zone = event.currentTarget as HTMLElement
  if (!zone.contains(event.relatedTarget as Node | null)) over.value = false
}

function onDrop(event: DragEvent): void {
  event.preventDefault()
  over.value = false
  take([...(event.dataTransfer?.files ?? [])])
}

const percent = (file: UploadFile): number => (Number.isFinite(file.progress) ? Math.min(100, Math.max(0, file.progress!)) : 0)
const statusOf = (file: UploadFile) => resolveStatus(file.status)
</script>

<template>
  <div ref="root" class="fu" :class="{ 'is-disabled': disabled }">
    <span v-if="label" :id="`${id}-label`" class="n-field-label fu-label">{{ label }}</span>
    <div
      v-if="dragDrop"
      class="fu-zone"
      :class="{ 'is-over': over }"
      role="group"
      :aria-label="i18n.t('nebula.fileUpload.zone')"
      :aria-describedby="`${id}-limits`"
      @dragenter="onDragOver"
      @dragover="onDragOver"
      @dragleave="onDragLeave"
      @drop="onDrop"
    >
      <NebulaIcon name="upload" :size="24" class="fu-zone-icon" />
      <span class="fu-drop">{{ over ? i18n.t('nebula.fileUpload.release') : i18n.t('nebula.fileUpload.drop') }}</span>
      <button class="fu-choose" type="button" :disabled="disabled" :aria-describedby="`${id}-limits`" @click="pickFiles"
        ><span class="fu-choose-text">{{ i18n.t('nebula.fileUpload.choose') }}</span></button
      >
    </div>
    <button v-else class="fu-choose fu-choose-solo" type="button" :disabled="disabled" :aria-describedby="`${id}-limits`" @click="pickFiles">
      <NebulaIcon name="upload" :size="18" />
      <span class="fu-choose-text">{{ i18n.t('nebula.fileUpload.choose') }}</span>
    </button>
    <input ref="picker" class="fu-input" type="file" hidden :multiple="multiple" :accept="accept?.join(',')" :disabled="disabled" @change="onChange" />
    <p :id="`${id}-limits`" class="fu-limits">
      <span v-for="(part, index) in limits" :key="index" class="fu-limit n-num">{{ part }}</span>
    </p>
    <div v-if="rejected.length > 0" class="n-field-note fu-rejected is-error" role="alert">
      <NebulaIcon name="warning" :size="16" />
      <ul class="fu-reasons">
        <li v-for="(item, index) in rejected" :key="index">{{ i18n.t(`nebula.fileUpload.reject.${item.reason}`, { name: item.name }) }}</li>
      </ul>
    </div>
    <ul v-if="showList && files.length > 0" class="fu-list" :aria-label="i18n.t('nebula.fileUpload.list')" aria-live="polite">
      <li v-for="(file, index) in files" :key="file.id" class="fu-row" :class="`is-${statusOf(file).tone}`" :data-status="file.status">
        <NebulaIcon name="file" :size="20" class="fu-file" />
        <div class="fu-main">
          <span class="fu-name">{{ file.name }}</span>
          <span class="fu-meta">
            <span class="fu-size n-num">{{ formatSize(file.size) }}</span>
            <span class="fu-status">
              <NebulaIcon :name="statusOf(file).icon" :size="16" />
              <span>{{ i18n.t(statusOf(file).labelKey) }}</span>
            </span>
            <span v-if="file.error && file.status === 'fallido'" class="fu-error">{{ file.error }}</span>
          </span>
          <span v-if="showProgress && file.status === 'subiendo'" class="fu-progress">
            <NebulaProgress class="fu-bar" :value="percent(file)" :label="i18n.t('nebula.fileUpload.progress', { name: file.name })" />
            <span class="fu-percent n-num">{{ formatNumber(percent(file) / 100, { style: 'percent', maximumFractionDigits: 0 }) }}</span>
          </span>
        </div>
        <div class="fu-actions">
          <button
            v-if="file.status === 'en-cola' || file.status === 'subiendo'"
            class="fu-action fu-cancel"
            type="button"
            :aria-label="i18n.t('nebula.fileUpload.cancel', { name: file.name })"
            :disabled="disabled"
            @click="discard('cancel', file, index)"
          >
            <NebulaIcon name="close" :size="16" />
          </button>
          <button
            v-if="file.status === 'fallido'"
            class="fu-action"
            type="button"
            :aria-label="i18n.t('nebula.fileUpload.retry', { name: file.name })"
            :disabled="disabled"
            @click="emit('retry', file.id)"
          >
            <NebulaIcon name="refresh" :size="16" />
          </button>
          <button
            class="fu-action fu-remove"
            type="button"
            :aria-label="i18n.t('nebula.fileUpload.remove', { name: file.name })"
            :disabled="disabled"
            @click="discard('remove', file, index)"
          >
            <NebulaIcon name="trash" :size="16" />
          </button>
        </div>
      </li>
    </ul>
  </div>
</template>

<style src="../styles/field-shell.css"></style>
<style src="../styles/field-listbox.css"></style>

<style scoped>
.fu {
  display: flex;
  flex-direction: column;
  gap: var(--sp-3);
  min-width: 0;
}
.fu-zone {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--sp-2);
  padding: var(--sp-6) var(--sp-4);
  border-radius: var(--r-card);
  background: var(--card-sunken);
  box-shadow: var(--inset), var(--ring-primary);
  text-align: center;
  color: var(--text);
  transition:
    background var(--dur),
    box-shadow var(--dur);
}
.fu-zone.is-over {
  background: var(--selected-bg);
  box-shadow: var(--inset-deep), var(--ring-control);
  color: var(--link-strong);
}
.fu-zone-icon {
  color: var(--link);
}
.fu-drop {
  font-size: var(--fs-md);
  font-weight: var(--fw-medium);
  color: var(--text);
}
.fu-choose {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--sp-2);
  min-width: var(--tap);
  min-height: max(var(--tap), var(--h-control-sm));
  padding: 0 var(--sp-4);
  border-radius: var(--r-pill);
  font-size: var(--fs-sm);
  font-weight: var(--fw-medium);
  color: var(--link-strong);
  background: var(--surface);
  box-shadow: var(--elev-1), var(--ring-primary);
  transition:
    box-shadow var(--dur),
    transform var(--dur-spring) var(--ease-spring);
}
.fu-choose:hover:not(:disabled) {
  box-shadow: var(--elev-2), var(--ring-primary);
}
.fu-choose:active:not(:disabled) {
  box-shadow: var(--inset), var(--ring-primary);
  transform: scale(var(--press-scale));
}
.fu-choose:focus-visible,
.fu-action:focus-visible {
  outline: var(--focus-w) solid var(--focus);
  outline-offset: var(--focus-off);
}
.fu-choose-solo {
  align-self: flex-start;
}
.fu-limits {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp-1) var(--sp-3);
  margin: 0;
  padding-left: var(--sp-4);
  font-size: var(--fs-xs);
  color: var(--text-2);
}
.fu-limit {
  text-align: left;
}
.fu-rejected {
  min-width: 0;
}
.fu-reasons {
  min-width: 0;
  margin: 0;
  padding: 0;
  list-style: none;
  overflow-wrap: anywhere;
}
.fu-list {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2);
  margin: 0;
  padding: 0;
  list-style: none;
}
.fu-row {
  display: flex;
  align-items: center;
  gap: var(--sp-3);
  min-height: var(--h-row);
  padding: var(--sp-2) var(--sp-3) var(--sp-2) var(--sp-4);
  border-radius: var(--r-md);
  background: var(--card);
  box-shadow: var(--card-shadow);
}
.fu-file {
  flex: none;
  color: var(--text-2);
}
.fu-main {
  display: flex;
  flex-direction: column;
  gap: var(--sp-1);
  flex: 1;
  min-width: 0;
}
.fu-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: var(--fs-md);
  font-weight: var(--fw-medium);
  color: var(--text);
}
.fu-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--sp-1) var(--sp-3);
  font-size: var(--fs-xs);
  color: var(--text-2);
}
.fu-size {
  text-align: left;
}
.fu-status {
  display: inline-flex;
  align-items: center;
  gap: var(--sp-1);
  font-weight: var(--fw-medium);
}
.fu-row.is-info .fu-status {
  color: var(--info-fg);
}
.fu-row.is-info .fu-status .n-icon {
  color: var(--info-ic);
}
.fu-row.is-success .fu-status {
  color: var(--success-fg);
}
.fu-row.is-success .fu-status .n-icon {
  color: var(--success-ic);
}
.fu-row.is-error .fu-status,
.fu-error {
  color: var(--error-fg);
}
.fu-error {
  min-width: 0;
  overflow-wrap: anywhere;
}
.fu-row.is-error .fu-status .n-icon {
  color: var(--error-ic);
}
.fu-progress {
  display: flex;
  align-items: center;
  gap: var(--sp-2);
}
.fu-bar {
  flex: 1;
}
.fu-percent {
  min-width: calc(var(--sp-6) * 2);
  font-size: var(--fs-xs);
  color: var(--text);
}
.fu-actions {
  display: flex;
  gap: var(--sp-1);
}
.fu-action {
  display: inline-grid;
  place-items: center;
  min-width: max(var(--tap), var(--h-control-sm));
  min-height: max(var(--tap), var(--h-control-sm));
  border-radius: var(--r-pill);
  color: var(--link-strong);
  background: var(--surface);
  box-shadow: var(--elev-1), var(--ring-primary);
}
.fu-action:active:not(:disabled) {
  box-shadow: var(--inset), var(--ring-primary);
  transform: scale(var(--press-scale));
}
.fu.is-disabled .fu-label {
  color: var(--text-3);
}
.fu.is-disabled .fu-zone-icon,
.fu.is-disabled .fu-choose,
.fu.is-disabled .fu-action {
  opacity: var(--op-disabled);
  cursor: not-allowed;
}
.fu.is-disabled .fu-zone {
  box-shadow: var(--inset);
}
</style>
