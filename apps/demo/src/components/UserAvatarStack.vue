<script setup lang="ts">
import { computed } from 'vue'
import { NAvatarStack } from '@nebula/ui'
import { userById } from '@/data/mock'
const props = withDefaults(defineProps<{ ids: string[]; max?: number; size?: number }>(), { max: 3, size: 30 })
const people = computed(() => props.ids.map((id) => userById(id)))
</script>
<template><NAvatarStack :people="people" :max="max" :size="size" /></template>
