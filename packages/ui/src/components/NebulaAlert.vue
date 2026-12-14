<script setup lang="ts">
import ToneNotice from './internal/ToneNotice.vue'
import { useI18n } from '../utils/i18n'
import type { NebulaTone } from '../utils/tones'

withDefaults(defineProps<{ tone?: NebulaTone; title?: string; dismissible?: boolean }>(), { tone: 'info' })
const emit = defineEmits<{ dismiss: [] }>()
const i18n = useI18n()
</script>

<template>
  <ToneNotice class="alert" :tone="tone" :dismissible="dismissible" :dismiss-label="i18n.t('nebula.alert.dismiss')" @dismiss="emit('dismiss')">
    <strong v-if="title" class="title">{{ title }}</strong>
    <div v-if="$slots.default" class="text"><slot /></div>
    <template v-if="$slots.action" #action><slot name="action" /></template>
  </ToneNotice>
</template>

<style scoped>
.alert {
  padding: var(--sp-3) var(--sp-4);
  background: var(--tone-bg);
}
.title {
  display: block;
  font-size: var(--fs-md);
}
.text {
  font-size: var(--fs-sm);
}
</style>
