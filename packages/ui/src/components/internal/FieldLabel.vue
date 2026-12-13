<script setup lang="ts">
defineProps<{ tag: 'label' | 'span'; text?: string; required?: boolean; requiredNote?: string }>()
</script>

<template>
  <component :is="tag" class="n-field-label"
    >{{ text }}<span v-if="required" class="req" aria-hidden="true"> *</span
    ><span v-if="required && requiredNote" class="sr-only"> {{ requiredNote }}</span></component
  >
</template>
