<script setup lang="ts">
import { computed } from 'vue'
import { NebulaAvatar } from '@miguelalrendon/ui'
import { userById } from '@/data/mock'
const props = withDefaults(defineProps<{ id: string; size?: number }>(), { size: 34 })
const u = computed(() => userById(props.id))
</script>
<template><NebulaAvatar :name="u.name" :hue="u.hue" :size="size" /></template>
