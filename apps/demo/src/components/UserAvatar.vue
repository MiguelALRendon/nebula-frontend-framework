<script setup lang="ts">
import { computed } from 'vue'
import { NAvatar } from '@nebula/ui'
import { userById } from '@/data/mock'
const props = withDefaults(defineProps<{ id: string; size?: number }>(), { size: 34 })
const u = computed(() => userById(props.id))
</script>
<template><NAvatar :name="u.name" :hue="u.hue" :size="size" /></template>
