<script setup lang="ts">
defineOptions({ name: 'EmptyText' })
</script>

<template>
  <p class="empty-text"><slot /></p>
</template>

<style scoped>
.empty-text {
  margin: 0;
  padding: var(--sp-6) var(--sp-4);
  color: var(--text-2);
  text-align: center;
}
</style>
