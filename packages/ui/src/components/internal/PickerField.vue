<script setup lang="ts">
import { computed, ref, useId } from 'vue'
import FieldShell from './FieldShell.vue'
import NebulaIcon from '../NebulaIcon.vue'
import type { IconName } from '../../icons/index'
import { usePopoverLayer } from '../../utils/popoverLayer'

const props = withDefaults(
  defineProps<{
    prefix: string
    label: string
    dialogLabel: string
    width: number
    sized?: boolean
    disabled?: boolean
    invalid?: boolean
    icon?: IconName
    value?: string
    placeholder?: string
    custom?: boolean
    inputId?: string
    messageId?: string
    error?: string
  }>(),
  { sized: true, custom: false },
)
const emit = defineEmits<{ keydown: [event: KeyboardEvent]; request: [] }>()

const uid = useId()
const dialogId = useId()
const labelId = `${uid}-label`
const shell = ref<InstanceType<typeof FieldShell> | null>(null)
const button = ref<HTMLElement | null>(null)
const anchor = ref<HTMLElement | null>(null)
const pop = ref<HTMLElement | null>(null)
const layer = usePopoverLayer(anchor, pop, props.width, { field: computed(() => shell.value?.box ?? null) })

function setAnchor(element: unknown): void {
  anchor.value = element as HTMLElement | null
}

async function show(): Promise<boolean> {
  if (props.disabled || layer.open.value) return false
  await layer.show()
  return true
}

function toggle(): void {
  if (layer.open.value) layer.hide()
  else emit('request')
}

defineExpose({ open: layer.open, show, hide: layer.hide, toggle, pop, button })
</script>

<template>
  <FieldShell
    ref="shell"
    :prefix="prefix"
    :label="label"
    :label-for="inputId"
    :label-id="inputId ? undefined : labelId"
    :disabled="disabled"
    :invalid="invalid"
    :open="layer.open.value"
    :box="custom"
    :message-id="messageId"
    :error="error"
    small
  >
    <slot v-if="custom" name="field" :open="layer.open.value" :dialog-id="dialogId" :set-anchor="setAnchor" />
    <button
      v-else
      :id="uid"
      :ref="
        (element) => {
          button = element as HTMLElement | null
          setAnchor(element)
        }
      "
      class="n-picker-field"
      :class="`${prefix}-field`"
      type="button"
      role="combobox"
      aria-haspopup="dialog"
      :aria-expanded="layer.open.value"
      :aria-controls="layer.open.value ? dialogId : undefined"
      :aria-labelledby="`${labelId} ${uid}-value`"
      :disabled="disabled"
      @click="toggle"
      @keydown.down.prevent="emit('request')"
    >
      <NebulaIcon v-if="icon" :name="icon" :size="18" class="n-picker-lead" :class="`${prefix}-lead`" />
      <span :id="`${uid}-value`" class="n-picker-value n-num" :class="[`${prefix}-value`, { 'is-empty': !value }]">{{ value || placeholder }}</span>
    </button>
    <template #after>
      <Teleport to="body">
        <div
          v-if="layer.open.value"
          :id="dialogId"
          ref="pop"
          class="glass n-picker-pop"
          :class="`${prefix}-pop`"
          role="dialog"
          tabindex="-1"
          :aria-label="dialogLabel"
          :style="{
            zIndex: layer.zIndex(1),
            left: `${layer.placement.value.x}px`,
            top: `${layer.placement.value.y}px`,
            width: sized ? `${layer.placement.value.width}px` : undefined,
            maxHeight: `${layer.placement.value.maxHeight}px`,
          }"
          @keydown="emit('keydown', $event)"
        >
          <slot />
        </div>
      </Teleport>
    </template>
  </FieldShell>
</template>
