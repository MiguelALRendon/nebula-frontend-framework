<script setup lang="ts">
import { computed } from 'vue'
import { NAvatar } from '@nebula/ui'
import { userById } from '@/data/mock'
/* Adaptador de la demo: resuelve un id de usuario ficticio hacia el NAvatar genérico de la librería. */
const props = withDefaults(defineProps<{ id: string; size?: number }>(), { size: 34 })
const u = computed(() => userById(props.id))
</script>
<template><NAvatar :name="u.name" :hue="u.hue" :size="size" /></template>
