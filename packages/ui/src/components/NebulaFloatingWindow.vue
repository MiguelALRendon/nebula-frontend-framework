<script setup lang="ts">
import { watch } from 'vue'
import WindowFrame, { type WindowSize } from './internal/WindowFrame.vue'
import { useWindowDrag } from '../utils/useWindowDrag'

const props = withDefaults(defineProps<{ modelValue: boolean; title: string; size?: WindowSize }>(), { size: 'md' })
const emit = defineEmits<{ 'update:modelValue': [v: boolean] }>()
const { offset, drag, reset } = useWindowDrag()
watch(
  () => props.modelValue,
  (open) => {
    if (open) reset()
  },
)
</script>

<template>
  <WindowFrame :model-value="modelValue" :title="title" :size="size" :offset="offset" floating @grab="drag" @close="emit('update:modelValue', false)">
    <slot />
    <template v-if="$slots.footer" #footer><slot name="footer" /></template>
  </WindowFrame>
</template>
