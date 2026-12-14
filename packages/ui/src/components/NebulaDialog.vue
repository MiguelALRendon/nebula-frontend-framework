<script setup lang="ts">
import WindowFrame, { type WindowSize } from './internal/WindowFrame.vue'

withDefaults(defineProps<{ modelValue: boolean; title: string; size?: WindowSize; describedby?: string }>(), { size: 'md' })
const emit = defineEmits<{ 'update:modelValue': [v: boolean] }>()
</script>

<template>
  <WindowFrame :model-value="modelValue" :title="title" :size="size" :describedby="describedby" @close="emit('update:modelValue', false)">
    <slot />
    <template v-if="$slots.footer" #footer><slot name="footer" /></template>
  </WindowFrame>
</template>
