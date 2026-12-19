<script setup lang="ts">
withDefaults(defineProps<{ w?: string; h?: string; r?: string }>(), { w: '100%', h: 'var(--sp-3)', r: 'var(--r-pill)' })
</script>
<template><span class="sk" :style="{ width: w, height: h, borderRadius: r }" aria-hidden="true" /></template>
<style scoped>
.sk {
  display: block;
  background: linear-gradient(100deg, var(--card-sunken) 30%, color-mix(in srgb, var(--card-sunken) 55%, var(--hl)) 50%, var(--card-sunken) 70%);
  background-size: 200% 100%;
  animation: shimmer var(--dur-pulse) linear infinite;
}
</style>
