<script setup lang="ts">
import { computed, ref } from 'vue'
import NebulaIcon from '../NebulaIcon.vue'
import FieldLabel from './FieldLabel.vue'
import type { IconName } from '../../icons/index'

const props = withDefaults(
  defineProps<{
    prefix: string
    rootClass?: string
    label?: string
    labelClass?: string
    labelFor?: string
    labelId?: string
    labelTag?: 'label' | 'span'
    required?: boolean
    requiredNote?: string
    count?: string
    disabled?: boolean
    invalid?: boolean
    open?: boolean
    box?: boolean
    messageId?: string
    error?: string
    success?: string
    status?: string
    hint?: string
    small?: boolean
    errorIcon?: IconName
    errorRole?: 'alert' | 'status'
    errorIconFilled?: boolean
    successIcon?: IconName
    noteIconSize?: number
    reserveNote?: boolean
  }>(),
  { rootClass: undefined, box: true, errorIcon: 'error', errorRole: 'alert', successIcon: 'success', noteIconSize: 16 },
)
defineEmits<{ boxClick: [event: MouseEvent] }>()

const field = ref<HTMLElement | null>(null)
defineExpose({ box: field })

const labelProps = computed(() => ({
  tag: props.labelTag ?? (props.labelFor ? ('label' as const) : ('span' as const)),
  id: props.labelId,
  for: props.labelFor,
  class: props.labelClass ?? `${props.prefix}-label`,
  text: props.label,
  required: props.required,
  requiredNote: props.requiredNote,
}))
</script>

<template>
  <div class="n-field" :class="[props.rootClass ?? prefix, { 'is-disabled': disabled, 'is-error': invalid, 'is-open': open }]">
    <div v-if="count !== undefined" class="n-field-head" :class="`${prefix}-head`">
      <FieldLabel v-bind="labelProps" />
      <span class="n-field-count n-num" :class="`${prefix}-count`">{{ count }}</span>
    </div>
    <FieldLabel v-else-if="label" v-bind="labelProps" />
    <div v-if="box" ref="field" class="n-field-box" :class="`${prefix}-field`" @click="$emit('boxClick', $event)">
      <slot />
    </div>
    <slot v-else />
    <slot name="footer">
      <p
        v-if="error"
        :id="messageId"
        class="n-field-note is-error"
        :class="[`${prefix}-note`, `${prefix}-msg`, { 'is-small': small }]"
        :role="errorRole"
        :aria-live="errorRole === 'status' ? 'polite' : undefined"
        ><NebulaIcon :name="errorIcon" :size="noteIconSize" :filled="errorIconFilled" /><span>{{ error }}</span></p
      >
      <p
        v-else-if="success"
        :id="messageId"
        class="n-field-note is-success"
        :class="[`${prefix}-note`, `${prefix}-msg`, `${prefix}-okmsg`, { 'is-small': small }]"
        role="status"
        ><NebulaIcon :name="successIcon" :size="noteIconSize" :class="`${prefix}-ok`" /><span>{{ success }}</span></p
      >
      <p v-else-if="status" :id="messageId" class="n-field-note" :class="[`${prefix}-note`, { 'is-small': small }]" role="status">{{ status }}</p>
      <p v-else-if="hint" :id="messageId" class="n-field-note" :class="[`${prefix}-note`, `${prefix}-hint`, { 'is-small': small }]">{{ hint }}</p>
      <p v-else-if="reserveNote" :id="messageId" class="n-field-note" :class="[`${prefix}-note`, { 'is-small': small }]" />
    </slot>
    <slot name="after" />
  </div>
</template>

<style src="../../styles/field-shell.css"></style>
