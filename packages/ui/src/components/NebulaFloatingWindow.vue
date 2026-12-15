<script setup lang="ts">
import { ref, watch } from 'vue'
import WindowFrame, { type WindowSize } from './internal/WindowFrame.vue'
import { useWindowDrag } from '../utils/useWindowDrag'

const props = withDefaults(defineProps<{ modelValue: boolean; title: string; size?: WindowSize }>(), { size: 'md' })
const emit = defineEmits<{ 'update:modelValue': [v: boolean] }>()
const { offset, drag, reset, place } = useWindowDrag()
const current = ref(props.size)
watch(
  () => props.modelValue,
  (open) => {
    if (!open) return
    reset()
    current.value = props.size
  },
)
watch(
  () => props.size,
  (size) => (current.value = size),
)
</script>

<template>
  <WindowFrame
    :model-value="modelValue"
    :title="title"
    :size="current"
    :offset="offset"
    floating
    @grab="drag"
    @place="place"
    @extent="current = $event"
    @close="emit('update:modelValue', false)"
  >
    <slot />
    <template v-if="$slots.footer" #footer><slot name="footer" /></template>
  </WindowFrame>
</template>
